// Gate runner. Black-box: it talks to a running app over HTTP and runs operator-supplied commands.
// Fail-closed rules:
//  - a check with no approved expected result is UNKNOWN, never PASS;
//  - a check that could not run (app down, command missing) is BLOCKED, never PASS;
//  - NOT_APPLICABLE needs a written reason;
//  - one FAIL of severity critical fails the gate; no averaging, no score.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { intake } from './intake.mjs';
import { extract } from './extract.mjs';

export const STATUSES = ['PASS', 'FAIL', 'BLOCKED', 'NOT_APPLICABLE', 'UNKNOWN'];
const PILLARS = ['business', 'technical', 'documentation', 'commercial'];

function get(obj, dotted) {
  return dotted.split('.').reduce((o, k) => (o == null ? undefined : o[/^\d+$/.test(k) ? Number(k) : k]), obj);
}

function matchExpect(expect, res) {
  const problems = [];
  if (expect.status !== undefined) {
    const allowed = [].concat(expect.status);
    if (!allowed.includes(res.status)) problems.push(`status ${res.status}, expected ${allowed.join(' or ')}`);
  }
  for (const [k, want] of Object.entries(expect.json || {})) {
    const got = get(res.json, k);
    if (JSON.stringify(got) !== JSON.stringify(want)) problems.push(`${k} = ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
  }
  for (const [k, n] of Object.entries(expect.length || {})) {
    const got = k === '$' ? res.json : get(res.json, k);
    const len = Array.isArray(got) ? got.length : undefined;
    if (len !== n) problems.push(`length(${k}) = ${len}, expected ${n}`);
  }
  for (const re of [].concat(expect.body_not_match || [])) {
    if (new RegExp(re, 'i').test(res.text)) problems.push(`body matches forbidden pattern /${re}/`);
  }
  for (const re of [].concat(expect.body_match || [])) {
    if (!new RegExp(re, 'i').test(res.text)) problems.push(`body does not match /${re}/`);
  }
  // headers: { name: "regex" } must match; { name: { not_match: "regex" } } must not. A missing header matches nothing.
  for (const [name, rule] of Object.entries(expect.headers || {})) {
    const got = res.headers?.[name.toLowerCase()];
    const mustMatch = typeof rule === 'string' ? rule : rule.match;
    if (mustMatch !== undefined && !(got !== undefined && new RegExp(mustMatch, 'i').test(got))) problems.push(`header ${name} = ${JSON.stringify(got ?? null)}, expected /${mustMatch}/`);
    if (rule.not_match !== undefined && got !== undefined && new RegExp(rule.not_match, 'i').test(got)) problems.push(`header ${name} = ${JSON.stringify(got)} matches forbidden /${rule.not_match}/`);
  }
  return problems;
}

class Actor {
  constructor(base) { this.base = base; this.cookies = new Map(); this.headers = {}; }
  async call(step, vars) {
    const fill = (v) => JSON.parse(JSON.stringify(v ?? null).replace(/\{\{(\w+)\}\}/g, (_, k) => String(vars[k] ?? '')));
    const url = this.base + String(step.path).replace(/\{\{(\w+)\}\}/g, (_, k) => encodeURIComponent(String(vars[k] ?? '')));
    const headers = fill({ ...this.headers, ...(step.headers || {}) });
    // step.cookies overrides the jar for this request only: replaying a cookie the server has since cleared is how a logout is tested.
    const jar = new Map([...this.cookies, ...Object.entries(fill(step.cookies || {}))]);
    if (jar.size) headers.cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
    let body;
    if (step.body !== undefined) { headers['content-type'] = 'application/json'; body = JSON.stringify(fill(step.body)); }
    else if (step.form !== undefined) { headers['content-type'] = 'application/x-www-form-urlencoded'; body = new URLSearchParams(fill(step.form)).toString(); }
    const res = await fetch(url, { method: step.method || 'GET', headers, body, redirect: 'manual', signal: AbortSignal.timeout(step.timeout_ms || 10000) });
    for (const c of res.headers.getSetCookie?.() || []) { const [kv] = c.split(';'); const i = kv.indexOf('='); this.cookies.set(kv.slice(0, i), kv.slice(i + 1)); }
    const text = await res.text();
    let json; try { json = JSON.parse(text); } catch { json = undefined; }
    return { status: res.status, text, json, headers: Object.fromEntries(res.headers) };
  }
}

// Fills {{var}} in every string of a value, string by string, so a saved value with quotes cannot break the structure.
const fillDeep = (v, vars) => typeof v === 'string' ? v.replace(/\{\{(\w+)\}\}/g, (_, k) => String(vars[k] ?? ''))
  : Array.isArray(v) ? v.map((x) => fillDeep(x, vars))
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fillDeep(x, vars)])) : v;

async function runHttp(check, ctx) {
  const actors = {};
  // run_id keeps data created by one run (usernames, emails) apart from the next run's.
  const vars = { run_id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` };
  const trail = [];
  for (const [i, step] of check.steps.entries()) {
    const name = step.as || 'anonymous';
    if (!actors[name]) {
      actors[name] = new Actor(ctx.baseUrl);
      const def = ctx.actors[name];
      if (name !== 'anonymous') {
        if (!def) return { status: 'BLOCKED', detail: `actor "${name}" is not defined` };
        Object.assign(actors[name].headers, def.headers || {});
        if (def.login) {
          const r = await actors[name].call(def.login, vars);
          // Many form apps answer a failed login with 200. When the login states what success looks like, hold it to that.
          const bad = def.login.expect ? matchExpect(def.login.expect, r) : (r.status >= 400 ? [`status ${r.status}`] : []);
          if (bad.length) return { status: 'BLOCKED', detail: `actor "${name}" could not sign in (${bad.join('; ')})` };
        }
      }
    }
    const res = await actors[name].call(step, vars);
    // "cookie:<name>" saves a cookie from the actor's jar; anything else is a path in the JSON body.
    for (const [k, p] of Object.entries(step.save || {})) vars[k] = String(p).startsWith('cookie:') ? actors[name].cookies.get(String(p).slice(7)) : get(res.json, p);
    // Expectations may compare with a value saved earlier in the check ("the same message as before").
    const problems = step.expect ? matchExpect(fillDeep(step.expect, vars), res) : [];
    trail.push({ step: i + 1, as: name, request: `${step.method || 'GET'} ${step.path}`, status: res.status, note: step.note, problems });
    // A control step proves the setup (sign-in, seed data). When it fails, the app has not been tested yet.
    if (problems.length && step.control) return { status: 'BLOCKED', failed_step: i + 1, detail: `control step ${i + 1} (${step.note || step.path}) failed, so the setup is in question, not the app: ${problems.join('; ')}`, trail };
    if (problems.length) return { status: 'FAIL', failed_step: i + 1, detail: `step ${i + 1} (${step.note || step.path}): ${problems.join('; ')}`, trail };
  }
  return { status: 'PASS', trail };
}

function runCommand(check, ctx) {
  if (!ctx.allowRun) return { status: 'BLOCKED', detail: 'commands need --allow-run' };
  const r = spawnSync(check.command, { shell: true, cwd: ctx.cwd, encoding: 'utf8', timeout: (check.timeout_s || 300) * 1000 });
  if (r.error) return { status: 'BLOCKED', detail: `command did not run: ${r.error.message}`, command: check.command };
  const want = check.expect_exit ?? 0;
  const out = (r.stdout || '') + (r.stderr || '');
  const tail = out.trim().split(/\r?\n/).slice(-6).join('\n');
  const base = { command: check.command, exit_code: r.status, output_tail: tail };
  if (r.status !== want) return { status: 'FAIL', detail: `exit ${r.status}, expected ${want}`, ...base };
  // expect_output: the exit code alone cannot tell "refused for the right reason" from "crashed for another one".
  if (check.expect_output && !new RegExp(check.expect_output).test(out)) return { status: 'FAIL', detail: `output does not match /${check.expect_output}/`, ...base };
  return { status: 'PASS', ...base };
}

function runIntake(check, ctx) {
  const found = ctx.intake.findings.filter((f) => f.kind === check.finding_kind && (!check.finding_severity || f.severity === check.finding_severity));
  return found.length ? { status: 'FAIL', detail: `${found.length} ${check.finding_kind} finding(s): ${found.map((f) => f.ref).join(', ')}` } : { status: 'PASS' };
}

function runStaticRisk(check, ctx) {
  ctx.evidence ||= extract(ctx.cwd, ctx.intake);
  const hits = ctx.evidence.items.filter((i) => i.kind === check.risk_kind);
  return hits.length ? { status: 'FAIL', detail: `static signal ${check.risk_kind} at ${hits.map((h) => h.ref).join(', ')}` } : { status: 'PASS' };
}

function runEvidenceFile(check, ctx) {
  const file = path.resolve(ctx.cwd, check.file);
  if (!fs.existsSync(file)) return { status: 'BLOCKED', detail: `required evidence is missing: ${check.file}` };
  const text = fs.readFileSync(file, 'utf8');
  // Evidence generated from another version of the source is stale, however good it looks.
  if (check.must_carry_tree_digest && !text.includes(ctx.intake.source.tree_digest.slice(0, 16))) return { status: 'FAIL', detail: `${check.file} was not generated from this source tree (stale evidence)` };
  if (check.must_carry_tree_digest && text.slice(0, 400).includes('DRAFT')) return { status: 'FAIL', detail: `${check.file} is a draft: it was not generated from an accepted run` };
  for (const re of [].concat(check.must_match || [])) if (!new RegExp(re, 'im').test(text)) return { status: 'FAIL', detail: `${check.file} lacks /${re}/` };
  return { status: 'PASS' };
}

export function stopService(child) {
  if (!child) return;
  try { process.platform === 'win32' ? spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F']) : child.kill('SIGTERM'); } catch { /* already gone */ }
}

export async function startService(service, cwd) {
  const child = spawn(service.command, { shell: true, cwd, env: { ...process.env, ...(service.env || {}) }, stdio: 'ignore' });
  const ready = await waitFor(service.base_url + (service.ready_path || '/'), (service.ready_timeout_s || 20) * 1000);
  return { child, ready };
}

export async function waitFor(url, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { const r = await fetch(url, { signal: AbortSignal.timeout(1500) }); if (r.status < 500) return true; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

export function verdictOf(results) {
  if (results.some((r) => r.status === 'FAIL' && r.severity === 'critical')) return 'FAIL';
  if (results.some((r) => ['BLOCKED', 'UNKNOWN'].includes(r.status) && r.required !== false)) return 'BLOCKED';
  if (results.some((r) => r.status === 'FAIL')) return 'FAIL';
  return 'PASS';
}

export async function runGate(file, opts = {}) {
  const def = JSON.parse(fs.readFileSync(file, 'utf8'));
  const cwd = path.resolve(path.dirname(file), def.target || '.');
  const exclude = def.outputs || ['docs/manual'];
  const ctx = { cwd, allowRun: !!opts.allowRun, actors: def.actors || {}, baseUrl: opts.baseUrl || def.base_url, intake: intake(cwd, { exclude }) };
  ctx.intake.source.exclude = exclude; // recorded so that `vtp compare` can recompute the same digest
  let child;
  let serviceNote;
  if (def.service && !opts.baseUrl) {
    if (!ctx.allowRun) serviceNote = 'service not started: needs --allow-run';
    else {
      child = spawn(def.service.command, { shell: true, cwd, env: { ...process.env, ...(def.service.env || {}) }, stdio: 'ignore' });
      ctx.baseUrl = def.service.base_url;
      if (!(await waitFor(def.service.base_url + (def.service.ready_path || '/'), (def.service.ready_timeout_s || 20) * 1000))) serviceNote = 'service did not become ready';
    }
  }
  const results = [];
  // --order reverse runs the checks backwards; a check whose result changes depends on another check's data.
  const order = opts.order === 'reverse' ? 'reverse' : 'declared';
  const queue = order === 'reverse' ? [...def.checks].reverse() : def.checks;
  // reset: a command run before each check that touches the running app, so every check starts from the same data.
  // Asynchronous on purpose: a synchronous child would block this process, and with it any server running in it.
  const reset = async (check) => {
    if (!def.reset || !['http', 'command'].includes(check.type)) return null;
    if (!ctx.allowRun) return { status: 'BLOCKED', detail: 'reset before the check needs --allow-run' };
    const code = await new Promise((resolve) => {
      const p = spawn(def.reset.command, { shell: true, cwd, stdio: 'ignore' });
      const t = setTimeout(() => { stopService(p); resolve('timeout'); }, (def.reset.timeout_s || 120) * 1000);
      p.on('exit', (c) => { clearTimeout(t); resolve(c); });
      p.on('error', (e) => { clearTimeout(t); resolve(e.message); });
    });
    return code === 0 ? null : { status: 'BLOCKED', detail: `reset failed (exit ${code}): the check would not start from known data` };
  };
  try {
    for (const check of queue) {
      const base = { id: check.id, pillar: check.pillar, severity: check.severity || 'major', title: check.title, traces: check.traces || [], required: check.required !== false };
      if (!PILLARS.includes(check.pillar)) { results.push({ ...base, status: 'UNKNOWN', detail: `unknown pillar "${check.pillar}"` }); continue; }
      const app = check.applicability;
      if (app && app.status === 'not_applicable') {
        results.push(app.reason ? { ...base, status: 'NOT_APPLICABLE', detail: app.reason, required: false } : { ...base, status: 'UNKNOWN', detail: 'not_applicable without a reason' });
        continue;
      }
      if (check.type === 'http' && !(check.expected_approved_by || def.expected_approved_by)) {
        results.push({ ...base, status: 'UNKNOWN', detail: 'expected result has no approver: an expectation copied from the implementation proves nothing' });
        continue;
      }
      let r = await reset(check);
      if (r) { results.push({ ...base, ...r }); continue; }
      try {
        if (check.type === 'http') r = serviceNote || !ctx.baseUrl ? { status: 'BLOCKED', detail: serviceNote || 'no base URL' } : await runHttp(check, ctx);
        else if (check.type === 'command') r = runCommand(check, ctx);
        else if (check.type === 'intake') r = runIntake(check, ctx);
        else if (check.type === 'static-risk') r = runStaticRisk(check, ctx);
        else if (check.type === 'evidence-file') r = runEvidenceFile(check, ctx);
        else r = { status: 'UNKNOWN', detail: `unknown check type "${check.type}"` };
      } catch (err) {
        r = { status: 'BLOCKED', detail: `could not run: ${err.cause?.code || err.message}` };
      }
      // A check may assert that a defect is still present (negative fixture). It is still reported under its real outcome.
      results.push({ ...base, ...r });
    }
  } finally {
    if (child) { try { process.platform === 'win32' ? spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F']) : child.kill('SIGTERM'); } catch { /* already gone */ } }
  }
  // Report in declared order whatever the run order, so two reports compare line by line.
  const pos = new Map(def.checks.map((c, i) => [c.id, i]));
  results.sort((a, b) => pos.get(a.id) - pos.get(b.id));
  const count = Object.fromEntries(STATUSES.map((s) => [s, results.filter((r) => r.status === s).length]));
  const byPillar = {};
  for (const p of PILLARS) { const rs = results.filter((r) => r.pillar === p); if (rs.length) byPillar[p] = verdictOf(rs); }
  return {
    schema: 'vtp_gate_report@0',
    gate: def.name, profile: def.profile,
    run: { at: new Date().toISOString(), where: process.env.CI ? 'CI' : 'LOCAL', node: process.version, platform: `${os.platform()} ${os.release()}`, base_url: ctx.baseUrl || null, allow_run: ctx.allowRun, order, reset: def.reset ? def.reset.command : null },
    source: ctx.intake.source,
    verdict: verdictOf(results), by_pillar: byPillar, count, results,
  };
}

export function toMarkdown(rep) {
  const L = [];
  L.push(`# Gate report - ${rep.gate}`, '');
  L.push(`**Verdict: ${rep.verdict}** (${Object.entries(rep.count).filter(([, n]) => n).map(([s, n]) => `${n} ${s}`).join(', ')})`, '');
  L.push(`- Run: ${rep.run.where}, ${rep.run.at}, Node ${rep.run.node}, ${rep.run.platform}`);
  L.push(`- Source: \`${rep.source.root}\` tree \`${rep.source.tree_digest.slice(0, 16)}\`${rep.source.commit ? ` commit \`${rep.source.commit.slice(0, 10)}\`${rep.source.dirty ? ' (dirty)' : ''}` : ' (not a commit)'}`);
  L.push(`- Per pillar: ${Object.entries(rep.by_pillar).map(([p, v]) => `${p} ${v}`).join(' | ')}`, '');
  L.push('| Check | Pillar | Severity | Result | Traces | Detail |', '|---|---|---|---|---|---|');
  for (const r of rep.results) L.push(`| ${r.id} ${r.title || ''} | ${r.pillar} | ${r.severity} | **${r.status}** | ${r.traces.join(', ')} | ${(r.detail || '').replace(/\|/g, '\\|').replace(/\n/g, ' ')} |`);
  L.push('', 'A PASS here covers only the checks listed, on this source tree. It is not a certification.');
  return L.join('\n') + '\n';
}

export async function run(positional, flag) {
  const file = positional[0];
  if (!file) { console.error('usage: vtp gate <gate.json> [--base-url URL] [--allow-run yes] [--order reverse] [--out DIR]'); return 2; }
  const rep = await runGate(file, { baseUrl: flag('base-url'), allowRun: flag('allow-run') === 'yes', order: flag('order') });
  // Default next to the audited app (<target>/.vtp), where `vtp docs` and `vtp passport` read the report.
  const target = JSON.parse(fs.readFileSync(file, 'utf8')).target || '.';
  const out = flag('out', path.join(path.resolve(path.dirname(file), target), '.vtp'));
  fs.mkdirSync(out, { recursive: true });
  const stem = path.basename(file, '.json');
  fs.writeFileSync(path.join(out, `${stem}.report.json`), JSON.stringify(rep, null, 2) + '\n');
  fs.writeFileSync(path.join(out, `${stem}.report.md`), toMarkdown(rep));
  for (const r of rep.results) console.log(`${r.status.padEnd(14)} ${r.id}  ${r.title || ''}${r.detail ? `  -- ${r.detail.split('\n')[0]}` : ''}`);
  console.log(`\nverdict ${rep.verdict}  (${rep.run.where})  -> ${path.join(out, `${stem}.report.md`)}`);
  return rep.verdict === 'PASS' ? 0 : 1;
}

