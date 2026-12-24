// Structure tests: manifest, skills, agents, hooks, evals, OKF and a privacy scan.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseFrontmatter } from './lib/frontmatter.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_DESC = 300;
const MAX_SKILL_DESC = 200;

const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');
const dirs = (rel: string) =>
  fs
    .readdirSync(path.join(root, rel), { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => d.name);

function walk(rel: string): string[] {
  const out: string[] = [];
  for (const d of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
    const child = rel ? `${rel}/${d.name}` : d.name;
    if (d.isDirectory()) {
      if (['node_modules', '.git', 'results'].includes(d.name)) continue;
      out.push(...walk(child));
    } else out.push(child);
  }
  return out;
}

test('plugin.json has the required fields', () => {
  const m = JSON.parse(read('.claude-plugin/plugin.json'));
  assert.equal(m.name, 'ak-web-research');
  assert.match(m.version, /^\d+\.\d+\.\d+$/);
  assert.equal(m.license, 'MIT');
  assert.equal(m.author?.name, 'chirag127');
  assert.equal(m.repository, 'https://github.com/chirag127/web-research-agent-plugin');
  assert.ok(typeof m.description === 'string' && m.description.length > 0);
  assert.ok(Array.isArray(m.keywords) && m.keywords.length > 0);
  for (const dep of m.dependencies ?? []) {
    const name = typeof dep === 'string' ? dep : dep.name;
    const market = typeof dep === 'string' ? dep.split('@')[1] : dep.marketplace;
    assert.ok(!market || market === 'agent-plugins', `dependency ${name} must be in the same marketplace`);
  }
});

test('plugin.json version matches package.json and CHANGELOG', () => {
  const m = JSON.parse(read('.claude-plugin/plugin.json'));
  const p = JSON.parse(read('package.json'));
  assert.equal(p.version, m.version);
  assert.match(read('CHANGELOG.md'), new RegExp(`## ${m.version.replace(/\./g, '\\.')}`));
});

const skills = dirs('skills');

test('expected skills exist', () => {
  assert.deepEqual(skills.sort(), ['look-up-library-docs', 'research-with-citations']);
});

for (const skill of skills) {
  test(`skill ${skill}: frontmatter, description and references`, () => {
    const rel = `skills/${skill}/SKILL.md`;
    const p = parseFrontmatter(read(rel));
    assert.ok(p, `${rel} needs frontmatter`);
    assert.equal(p.data.name, skill, 'name matches the folder');
    const d = p.data.description ?? '';
    assert.ok(d.length > 0, 'description is set');
    assert.ok(d.length < MAX_SKILL_DESC, `description is ${d.length} chars; keep it under ${MAX_SKILL_DESC}`);
    assert.ok(!d.includes('\n'), 'description is one line');
    for (const m of p.body.matchAll(/`(references\/[\w./-]+\.md)`/g)) {
      assert.ok(fs.existsSync(path.join(root, 'skills', skill, m[1])), `${rel} links missing ${m[1]}`);
    }
    const refDir = path.join(root, 'skills', skill, 'references');
    if (fs.existsSync(refDir)) {
      for (const f of fs.readdirSync(refDir)) {
        assert.ok(p.body.includes(`references/${f}`) || p.body.includes(f), `${rel} never mentions ${f}`);
      }
    }
  });
}

const agents = fs.readdirSync(path.join(root, 'agents')).filter(f => f.endsWith('.md'));
const PLUGIN_AGENT_FIELDS = new Set([
  'name',
  'description',
  'model',
  'effort',
  'maxTurns',
  'autoCompactWindow',
  'tools',
  'disallowedTools',
  'skills',
  'memory',
  'background',
  'omitClaudeMd',
  'isolation',
  'color',
  'experimental',
]);
const MODEL_ALIASES = new Set(['inherit', 'default', 'opus', 'sonnet', 'haiku']);

test('expected agents exist', () => {
  assert.deepEqual(agents.sort(), ['researcher.md', 'spec-miner.md']);
});

for (const file of agents) {
  test(`agent ${file}: frontmatter and allowed fields`, () => {
    const p = parseFrontmatter(read(`agents/${file}`));
    assert.ok(p, 'needs frontmatter');
    assert.equal(p.data.name, file.replace(/\.md$/, ''));
    assert.ok(!p.data.name.includes(':'), 'name has no colon');
    const d = p.data.description ?? '';
    assert.ok(d.length > 0, 'description is set');
    assert.ok(d.length < MAX_DESC, `description is ${d.length} chars; keep it under ${MAX_DESC}`);
    for (const key of Object.keys(p.data)) {
      assert.ok(PLUGIN_AGENT_FIELDS.has(key), `field ${key} is not supported in plugin agents`);
    }
    if (p.data.model) assert.ok(MODEL_ALIASES.has(p.data.model), `model ${p.data.model} must be an alias`);
    assert.ok(p.body.trim().length > 200, 'has a real system prompt');
  });
}

test('researcher runs in the background and cannot write', () => {
  const p = parseFrontmatter(read('agents/researcher.md'));
  assert.ok(p);
  assert.equal(p.data.background, 'true');
  const denied = (p.data.disallowedTools ?? '').split(',').map(s => s.trim());
  const mustDeny = [
    'Write',
    'Edit',
    'NotebookEdit',
    'Bash',
    'PowerShell',
    // Background subagents keep these; Monitor runs shell commands.
    'Monitor',
    'EnterWorktree',
    'ExitWorktree',
    'REPL',
  ];
  for (const t of mustDeny) {
    assert.ok(denied.includes(t), `researcher must deny ${t}`);
  }
  assert.equal(p.data.tools, undefined, 'tools stays open so any search or docs MCP server is inherited');
});

test('spec-miner limits Write to openspec specs', () => {
  const body = read('agents/spec-miner.md');
  assert.match(body, /`Write` may only create or update `openspec\/specs\/<capability>\/spec\.md`/);
  assert.match(body, /Bash is read-only/);
});

test('hooks.json, when present, has a hooks wrapper and only async entries', () => {
  const rel = 'hooks/hooks.json';
  if (!fs.existsSync(path.join(root, rel))) return;
  const cfg = JSON.parse(read(rel));
  assert.ok(cfg.hooks && typeof cfg.hooks === 'object', 'top-level hooks wrapper');
  for (const [event, groups] of Object.entries(cfg.hooks as Record<string, Array<{ hooks: unknown[] }>>)) {
    for (const g of groups) {
      for (const h of g.hooks as Array<{ async?: boolean }>) {
        assert.equal(h.async, true, `${event} hook must be async: true`);
      }
    }
  }
});

test('no bin/ folder and no settings.json or CLAUDE.md at the root', () => {
  for (const f of ['bin', 'settings.json', 'CLAUDE.md']) {
    assert.ok(!fs.existsSync(path.join(root, f)), `${f} must not exist`);
  }
});

const cases = dirs('evals').filter(c => c !== 'results');

test('at least two eval cases', () => {
  assert.ok(cases.length >= 2);
});

for (const c of cases) {
  test(`eval ${c}: prompt and graders`, () => {
    const prompt = parseFrontmatter(read(`evals/${c}/prompt.md`));
    assert.ok(prompt, 'prompt.md has frontmatter');
    assert.ok(prompt.body.trim().length > 20, 'prompt body is a real request');
    const gdir = path.join(root, 'evals', c, 'graders');
    const graders = fs.readdirSync(gdir).filter(f => f.endsWith('.md'));
    assert.ok(graders.length > 0, 'at least one grader');
    const types = new Set(['regex', 'tool_used', 'tool_order', 'file_exists', 'llm', 'baseline']);
    for (const g of graders) {
      const gp = parseFrontmatter(fs.readFileSync(path.join(gdir, g), 'utf8'));
      assert.ok(gp, `${g} has frontmatter`);
      assert.ok(types.has(gp.data.type), `${g} type ${gp.data.type} is a known grader type`);
      if (gp.data.type === 'llm') assert.match(gp.body, /PASS/);
      if (gp.data.type === 'regex') assert.doesNotThrow(() => new RegExp(gp.data.pattern));
    }
  });
}

test('okf/index.md has OKF v0.3 frontmatter', () => {
  const p = parseFrontmatter(read('okf/index.md'));
  assert.ok(p);
  assert.equal(p.data.okf_version, '0.3');
  for (const k of ['title', 'description']) assert.ok(p.data[k], `okf/index.md needs ${k}`);
  assert.equal(p.data.license, 'MIT');
});

test('required docs exist', () => {
  for (const f of ['README.md', 'LICENSE', 'CHANGELOG.md', 'AGENTS.md', '.gitignore']) {
    assert.ok(fs.existsSync(path.join(root, f)), `${f} exists`);
  }
  assert.match(read('LICENSE'), /MIT License/);
  assert.match(read('README.md'), /\/plugin marketplace add chirag127\/agent-plugins/);
  assert.match(read('README.md'), /\/plugin install ak-web-research@agent-plugins/);
});

// Privacy scan. Only generic patterns live in this public file.
// Private terms load from an external denylist that is never committed.
// Set PRIVACY_DENYLIST_FILE, or put a gitignored .privacy-denylist.json in the repo root.
const PUBLIC_PATTERNS: Array<[string, RegExp]> = [
  ['loopback URL with port', /(?:127\.0\.0\.1|localhost):\d{2,5}/i],
  ['Windows user path', /\b[A-Z]:[\\/]+Users\b/i],
  ['secret-like token', /\b(?:sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|xox[bp]-[A-Za-z0-9-]{10,})/],
];
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const ALLOWED_EMAIL = '76880977+chirag127@users.noreply.github.com';
const DEFAULT_DENYLIST = '.privacy-denylist.json';

// Reads a JSON array of { label, pattern, flags? }. Returns undefined when the file is absent.
function loadDenylist(file: string): Array<[string, RegExp]> | undefined {
  if (!fs.existsSync(file)) return undefined;
  const raw: unknown = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.ok(Array.isArray(raw), `${file}: denylist must be a JSON array`);
  return raw.map((entry: unknown, i): [string, RegExp] => {
    assert.ok(entry && typeof entry === 'object', `${file}[${i}]: entry must be an object`);
    const { label, pattern, flags } = entry as Record<string, unknown>;
    assert.ok(typeof label === 'string' && label, `${file}[${i}]: label must be a non-empty string`);
    assert.ok(typeof pattern === 'string' && pattern, `${file}[${i}]: pattern must be a non-empty string`);
    assert.ok(flags === undefined || typeof flags === 'string', `${file}[${i}]: flags must be a string`);
    // Drop stateful flags so repeated tests stay correct.
    return [label, new RegExp(pattern, (flags ?? '').replace(/[gy]/g, ''))];
  });
}

const envDenylist = process.env.PRIVACY_DENYLIST_FILE;
const denylistPath = envDenylist ? path.resolve(envDenylist) : path.join(root, DEFAULT_DENYLIST);
if (envDenylist) assert.ok(fs.existsSync(denylistPath), `PRIVACY_DENYLIST_FILE not found: ${denylistPath}`);
const privatePatterns = loadDenylist(denylistPath);

function scannedFiles(): string[] {
  const files = walk('').filter(
    f =>
      /\.(md|ts|json|js|mjs|ya?ml|txt)$|^LICENSE$|^\.gitignore$/.test(f) &&
      f !== 'package-lock.json' &&
      path.join(root, f) !== denylistPath,
  );
  assert.ok(files.length > 10);
  return files;
}

test('denylist is gitignored', () => {
  assert.match(read('.gitignore'), /^\.privacy-denylist\.json$/m);
});

test('loadDenylist parses entries and returns undefined for a missing file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ak-web-research-deny-'));
  try {
    const file = path.join(dir, 'deny.json');
    assert.equal(loadDenylist(file), undefined);
    fs.writeFileSync(file, JSON.stringify([{ label: 'demo', pattern: 'secret-word', flags: 'gi' }]));
    const list = loadDenylist(file);
    assert.ok(list);
    assert.equal(list.length, 1);
    const [label, re] = list[0];
    assert.equal(label, 'demo');
    assert.equal(re.flags, 'i');
    assert.ok(re.test('A SECRET-WORD here'));
    assert.ok(re.test('A SECRET-WORD here'), 'no lastIndex state');
    fs.writeFileSync(file, JSON.stringify([{ label: 'bad' }]));
    assert.throws(() => loadDenylist(file), /pattern must be a non-empty string/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('no generic private details or foreign emails in any text file', () => {
  for (const f of scannedFiles()) {
    const text = read(f);
    for (const [label, re] of PUBLIC_PATTERNS) assert.doesNotMatch(text, re, `${f}: ${label}`);
    for (const m of text.matchAll(EMAIL)) {
      const addr = m[0];
      if (/\.(?:ts|js|md|json)$/.test(addr)) continue;
      assert.equal(addr, ALLOWED_EMAIL, `${f}: unexpected email ${addr}`);
    }
  }
});

test('no terms from the private denylist in any text file', {
  skip: privatePatterns ? false : `no denylist at ${DEFAULT_DENYLIST} and PRIVACY_DENYLIST_FILE unset`,
}, () => {
  assert.ok(privatePatterns && privatePatterns.length > 0, 'denylist has entries');
  for (const f of scannedFiles()) {
    const text = read(f);
    for (const [label, re] of privatePatterns) assert.doesNotMatch(text, re, `${f}: ${label}`);
  }
});
