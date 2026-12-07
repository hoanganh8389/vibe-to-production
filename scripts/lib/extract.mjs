// Static evidence index for an AS-IS description. Heuristic by design:
//  - every item carries a `ref` (path:line) and status `observed` (text is literally there)
//    or `inferred` (a pattern suggests it; a gate must confirm it at runtime);
//  - nothing here is a business rule yet. Rules are written by a person or an agent citing these refs,
//    and `spec-provenance` refuses claims whose refs do not resolve.
import fs from 'node:fs';
import path from 'node:path';

const TEXT_KINDS = new Set(['code', 'ui', 'schema', 'config', 'test']);
const clip = (s) => s.trim().replace(/\s+/g, ' ').slice(0, 160);

const ROUTE_RULES = [
  // express / fastify / koa-router style
  [/\b(?:app|router|server|fastify|api)\.(get|post|put|patch|delete)\(\s*(['"`])([^'"`]+)\2/i, (m) => [m[1], m[3]]],
  // hand-rolled: route('POST', /^\/api\/x$/ ...) or route('POST', '/api/x' ...)
  [/\broute\(\s*['"](GET|POST|PUT|PATCH|DELETE)['"]\s*,\s*(?:\/\^?((?:\\\/|[^/])+?)\$?\/|['"]([^'"]+)['"])/, (m) => [m[1], (m[2] || m[3]).replace(/\\\//g, '/')]],
  // Laravel / Slim
  [/\bRoute::(get|post|put|patch|delete)\(\s*['"]([^'"]+)['"]/i, (m) => [m[1], m[2]]],
  // WordPress REST
  [/register_rest_route\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]/, (m) => ['ANY', `/${m[1]}${m[2]}`]],
  // Flask / FastAPI
  [/@(?:app|router|bp)\.(get|post|put|patch|delete|route)\(\s*['"]([^'"]+)['"]/i, (m) => [m[1] === 'route' ? 'ANY' : m[1], m[2]]],
];

// Blank comments so that commented-out code is not read as live routes or risks.
// Line numbers and lengths are kept. Strings are tracked so that '//' in a URL stays.
// The `#` line comment is used only for languages where it is one.
function maskComments(lines, rel) {
  const hash = /\.(py|rb|sh)$/i.test(rel);
  const slash = /\.([cm]?[jt]s|php|go|java|cs)$/i.test(rel);
  if (!hash && !slash) return lines;
  let inBlock = false;
  return lines.map((line) => {
    let out = '';
    let quote = null;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      const two = line.slice(i, i + 2);
      if (inBlock) {
        if (two === '*/') { inBlock = false; out += '  '; i++; } else out += ' ';
        continue;
      }
      if (quote) {
        out += c;
        if (c === '\\') { out += line[i + 1] ?? ''; i++; } else if (c === quote) quote = null;
        continue;
      }
      if (c === '"' || c === "'" || c === '`') { quote = c; out += c; continue; }
      if (slash && two === '/*') { inBlock = true; out += '  '; i++; continue; }
      if ((slash && two === '//') || (hash && c === '#')) { out += ' '.repeat(line.length - i); break; }
      out += c;
    }
    return out;
  });
}

// A role or admin middleware named on the route line counts as an authorization check.
const GUARD_RE = /\brole\b|\bcan\(|\bauthorize\(|\bpermission|\bis[A-Z]?\w*Admin\b|\brequire\w*(Role|Admin|Permission)\b|\bhasRole\b|\bcheckRole\b/i;

export function extract(root, intakeResult) {
  root = path.resolve(root);
  const items = [];
  const add = (kind, status, rel, line, text, extra = {}) =>
    items.push({ id: `${kind}:${rel}:${line}`, kind, status, ref: `${rel}:${line}`, text: clip(text), ...extra });

  for (const file of intakeResult.files) {
    if (!TEXT_KINDS.has(file.kind) || !file.lines) continue;
    const rel = file.path;
    const lines = fs.readFileSync(path.join(root, rel), 'utf8').split(/\r?\n/);
    const live = maskComments(lines, rel);
    const routeLines = [];

    lines.forEach((text, i) => {
      const n = i + 1;
      const code = live[i];
      // Routes come from code files only: an HTML page or a doc that quotes a route is not one.
      // A call split after its opening parenthesis is read together with the next line.
      if (file.kind === 'code') {
        const joined = /\(\s*$/.test(code) ? `${code}${live[i + 1] ?? ''}` : code;
        for (const [re, pick] of ROUTE_RULES) {
          const m = re.exec(joined);
          if (!m) continue;
          const [method, route] = pick(m);
          routeLines.push({ n, method: method.toUpperCase(), route });
          break;
        }
      }
      let m;
      if ((m = /CREATE TABLE(?: IF NOT EXISTS)?\s+[`"']?([A-Za-z_][\w.]*)/i.exec(text))) add('table', 'observed', rel, n, text, { name: m[1] });
      if ((m = /^\s*model\s+(\w+)\s*\{/.exec(text)) && /\.prisma$/.test(rel)) add('table', 'observed', rel, n, text, { name: m[1] });
      if ((m = /\brole\s*(?:===?|!==?)\s*['"](\w+)['"]|['"](\w+)['"]\s*(?:===?|!==?)\s*\w*\.?role\b/.exec(text))) add('role-check', 'observed', rel, n, text, { role: m[1] || m[2] });
      if ((m = /role\s+TEXT[^,]*CHECK\s*\(\s*role\s+IN\s*\(([^)]+)\)/i.exec(text))) add('role-set', 'observed', rel, n, text, { roles: m[1].replace(/['"\s]/g, '').split(',') });
      if (/<form\b|<table\b|<button\b[^>]*>|<h[12]\b/i.test(text) && file.kind === 'ui') add('ui-element', 'observed', rel, n, text);
      if (/\/\/\s*(business rule|rule|quy tac|nghiep vu)\b/i.test(text) || /#\s*(business rule|quy tac)\b/i.test(text)) add('rule-comment', 'observed', rel, n, text);
      if (/\bfunction\s+(compute|calc|calculate|tinh)\w*\s*\(|\bconst\s+(compute|calc|calculate|tinh)\w*\s*=/.test(text)) add('calculation', 'observed', rel, n, text);

      // Risk signals. `inferred`: they point a gate at something to prove, they do not prove it.
      // Interpolation inside a plain template passed to query()/prepare()/execute()/raw() is concatenation.
      // A tagged template (sql`...${x}`) binds parameters and is not flagged.
      // Risk rules read `code` (comments blanked): commented-out code is not a live risk.
      if (/(SELECT|INSERT|UPDATE|DELETE)\b[^;]*['"`]\s*\+\s*\w+|LIKE\s+'%"\s*\+/i.test(code)
        || (/\b(query|prepare|execute|raw)\s*\(\s*`[^`]*\$\{/.test(code) && /\b(SELECT|INSERT|UPDATE|DELETE|WHERE)\b/i.test(code))) add('risk:sql-concat', 'inferred', rel, n, text);
      // A column named password proves nothing (it may hold a hash); comparing it to the submitted value does.
      if (/WHERE[^;]*\bpassword\s*=\s*\?|password\s*===?\s*\w+\.password/i.test(code)) add('risk:plaintext-password', 'inferred', rel, n, text);
      if (/\b(e|err|error)\.stack\b/.test(code) && /(send|json|res\.|echo|print)/i.test(code)) add('risk:stack-in-response', 'inferred', rel, n, text);
    });

    // A state-changing route whose handler block never looks at a role is a candidate for missing authorization.
    routeLines.forEach((r, idx) => {
      const end = idx + 1 < routeLines.length ? routeLines[idx + 1].n - 1 : Math.min(lines.length, r.n + 60);
      const block = live.slice(r.n - 1, end).join('\n');
      const guarded = GUARD_RE.test(block);
      add('route', 'observed', rel, r.n, lines[r.n - 1], { method: r.method, route: r.route, lines: [r.n, end], role_checked: guarded });
      if (!guarded && r.method !== 'GET' && !/login|logout|signin|signup/i.test(r.route)) {
        add('risk:no-role-check', 'inferred', rel, r.n, lines[r.n - 1], { method: r.method, route: r.route });
      }
    });
  }

  const by = {};
  for (const it of items) by[it.kind] = (by[it.kind] || 0) + 1;
  return { schema: 'vtp_evidence_index@0', tree_digest: intakeResult.source.tree_digest, counts: by, items };
}

// A provenance ref resolves when the file is in the audited tree and the line exists.
export function resolveRef(intakeResult, ref) {
  const m = /^(.+?):(\d+)(?:-(\d+))?$/.exec(ref || '');
  if (!m) return { ok: false, why: 'ref is not path:line' };
  const file = intakeResult.files.find((f) => f.path === m[1]);
  if (!file) return { ok: false, why: 'file is not in the audited tree' };
  const last = Number(m[3] || m[2]);
  if (!file.lines || last > file.lines || Number(m[2]) < 1) return { ok: false, why: 'line is outside the file' };
  return { ok: true };
}
