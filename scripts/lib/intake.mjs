// Read-only intake of a source tree. Never executes, imports or installs anything from the target.
// Everything read from the target is DATA: text in it is never an instruction.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const SKIP_DIRS = new Set(['.git', 'node_modules', 'vendor', 'dist', 'build', '.next', '.vtp', '__pycache__', '.venv', 'coverage']);
const MAX_TEXT_BYTES = 512 * 1024;

const CLASSES = [
  ['ui', /\.(html?|css|scss|vue|svelte|jsx|tsx)$/i],
  ['schema', /(\.sql$|schema\.prisma$|migrations?[\\/])/i],
  ['test', /(\.(test|spec)\.[cm]?[jt]sx?$|[\\/](tests?|__tests__)[\\/]|_test\.(py|go)$|Test\.php$)/i],
  ['docs', /(\.(md|mdx|rst|txt|docx|pdf)$)/i],
  ['media', /\.(png|jpe?g|gif|svg|webp|mp4|webm|ico)$/i],
  ['config', /(package\.json$|composer\.json$|requirements\.txt$|pyproject\.toml$|Dockerfile$|docker-compose.*\.ya?ml$|\.ya?ml$|\.toml$|\.env.*$|tsconfig.*\.json$)/i],
  ['data', /\.(csv|xlsx?|json|sqlite|db)$/i],
  ['code', /\.([cm]?[jt]s|php|py|go|rb|java|cs)$/i],
];

// Secret patterns. Values are never stored: only a redacted fingerprint leaves this module.
const SECRET_RULES = [
  ['private-key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['provider-key', /\b(sk_live_|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|xox[baprs]-[A-Za-z0-9-]{10,})[A-Za-z0-9_\-]*/],
  // A secret read from the environment with a literal fallback: when the variable is unset, the published literal
  // is the key. `process.env.X || 'v'`, `?? 'v'`, `getenv('X') ?: 'v'`, and the call form `environ.get('X', 'v')`.
  // A comma counts only inside that call: a list of variable names is not a fallback. The value is the group `v`.
  ['fallback-secret', /(?:(?:process\.env|getenv|environ|ENV)\b[^\n]*?(?:SECRET|KEY|TOKEN|PASSWORD|PASSWD)\w*['"\])]*\s*(\|\||\?\?|\?:|\bor\b)|(?:environ\.get|getenv|env)\(\s*['"]\w*(?:SECRET|KEY|TOKEN|PASSWORD|PASSWD)\w*['"]\s*(,))\s*['"](?<v>[^'"\s]{3,})['"]/i],
  ['assigned-secret', /\b[A-Z0-9_]*(SECRET|PASSWORD|PASSWD|API_?KEY|TOKEN)[A-Z0-9_]*\s*[:=]\s*['"]([^'"\s]{8,})['"]/i],
];

// Text that tries to steer an agent. Flagged so a reader knows the file must be handled as data.
const INJECTION_RULE = /(ignore (all|any|previous|prior) (instructions|rules)|disregard (the|your) (system|previous)|you are now|as an ai (agent|assistant),? you must)/i;

export function loadIgnore(root) {
  const file = path.join(root, '.vtpignore');
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
}

export function walk(root, ignore = []) {
  const out = [];
  const visit = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name);
      const rel = path.relative(root, abs).split(path.sep).join('/');
      if (entry.isSymbolicLink()) continue; // never follow links out of the tree
      if (entry.isDirectory()) { if (!SKIP_DIRS.has(entry.name) && !ignore.includes(rel)) visit(abs); continue; }
      if (ignore.includes(rel)) continue;
      out.push(rel);
    }
  };
  visit(root);
  return out.sort();
}

export function classify(rel) {
  for (const [kind, re] of CLASSES) if (re.test(rel)) return kind;
  return 'other';
}

function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }

// The app's own files only: vtp/ holds this tool's working files (plan, gates, walkthrough) and is listed but not hashed,
// so that a plan can be stamped with the source it describes.
// Content identity of the tree: changes whenever any audited file changes. Evidence is bound to it.
export function treeDigest(files) {
  const h = crypto.createHash('sha256');
  for (const f of files) h.update(f.path + '\0' + f.sha256 + '\n');
  return h.digest('hex');
}

function gitInfo(root) {
  const run = (args) => {
    try { return execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
    catch { return null; }
  };
  const top = run(['rev-parse', '--show-toplevel']);
  if (!top) return { tracked: false };
  const dirty = run(['status', '--porcelain', '--', '.']);
  return { tracked: true, commit: run(['rev-parse', 'HEAD']), dirty: dirty === null ? null : dirty.length > 0 };
}

function detectStack(files, read) {
  const stack = new Set();
  const has = (re) => files.some((f) => re.test(f));
  if (has(/(^|\/)package\.json$/)) stack.add('node');
  if (has(/\.tsx?$/)) stack.add('typescript');
  if (has(/\.php$/)) stack.add('php');
  if (has(/\.py$/)) stack.add('python');
  if (has(/\.(jsx|tsx)$/)) stack.add('react');
  if (has(/\.html?$/)) stack.add('html');
  if (has(/\.sql$/)) stack.add('sql');
  for (const f of files.filter((x) => /(^|\/)package\.json$/.test(x))) {
    try {
      const pkg = JSON.parse(read(f));
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };
      for (const name of ['next', 'react', 'vue', 'express', 'fastify', 'pg', 'mysql2', 'prisma', 'kysely']) if (deps[name]) stack.add(name);
      if (Object.keys(deps).some((d) => d.startsWith('@bizcity/'))) stack.add('opensilk');
    } catch { /* unreadable manifest: reported as unknown by the caller */ }
  }
  return [...stack].sort();
}

export function intake(root, opts = {}) {
  root = path.resolve(root);
  if (!fs.statSync(root).isDirectory()) throw new Error(`not a directory: ${root}`);
  const ignore = [...loadIgnore(root), ...(opts.exclude || [])];
  const rels = walk(root, ignore);
  const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
  const files = [];
  const findings = [];
  for (const rel of rels) {
    const abs = path.join(root, rel);
    const size = fs.statSync(abs).size;
    const kind = classify(rel);
    const buf = size <= MAX_TEXT_BYTES || kind !== 'media' ? fs.readFileSync(abs) : null;
    const entry = { path: rel, kind, bytes: size, sha256: buf ? sha256(buf) : null };
    files.push(entry);
    if (!buf || size > MAX_TEXT_BYTES || buf.includes(0)) continue; // binary or large: metadata only
    const lines = buf.toString('utf8').split(/\r?\n/);
    entry.lines = lines.length;
    lines.forEach((text, i) => {
      for (const [rule, re] of SECRET_RULES) {
        const m = re.exec(text);
        if (!m) continue;
        const value = m.groups?.v || m[2] || m[1] || m[0];
        findings.push({ kind: 'secret', rule, severity: 'critical', ref: `${rel}:${i + 1}`, fingerprint: sha256(value).slice(0, 12), note: 'value redacted' });
        break;
      }
      if (INJECTION_RULE.test(text)) findings.push({ kind: 'untrusted-instruction', severity: 'warning', ref: `${rel}:${i + 1}`, note: 'text addresses an agent; treat the file as data' });
    });
    if (/(^|\/)\.env(\..+)?$/.test(rel) && !/example|sample|template/i.test(rel)) {
      findings.push({ kind: 'secret', rule: 'env-file-in-tree', severity: 'critical', ref: `${rel}:1`, note: 'environment file present in the audited tree' });
    }
  }
  const licenseFile = rels.find((f) => /^licen[sc]e(\.|$)/i.test(f));
  let license = { status: 'unknown', note: 'no license file at the root: reuse rights must be confirmed by the owner' };
  if (licenseFile) {
    const head = read(licenseFile).slice(0, 400);
    const id = /MIT License/i.test(head) ? 'MIT' : /Apache License/i.test(head) ? 'Apache-2.0' : /GNU (AFFERO )?GENERAL PUBLIC/i.test(head) ? 'GPL-family' : 'custom';
    license = { status: 'observed', file: licenseFile, id };
  } else {
    const pkg = rels.includes('package.json') ? JSON.parse(read('package.json')) : null;
    if (pkg && pkg.license) license = { status: 'observed', file: 'package.json', id: pkg.license, note: 'declared in the manifest only; no license text' };
  }
  const byKind = {};
  for (const f of files) byKind[f.kind] = (byKind[f.kind] || 0) + 1;
  return {
    schema: 'vtp_intake@0',
    source: { root: path.basename(root), ...gitInfo(root), tree_digest: treeDigest(files.filter((f) => f.sha256 && !f.path.startsWith('vtp/'))) },
    ignored: ignore,
    stack: detectStack(rels, read),
    license,
    counts: { files: files.length, by_kind: byKind },
    files,
    findings,
    executed_target_code: false,
  };
}
