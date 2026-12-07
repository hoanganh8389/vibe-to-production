// Test once, publish many: one walkthrough run drives the real UI, asserts what the reader will see,
// and writes the manual with the screenshots it just took.
//  - a step that no longer matches the app fails the build (documentation drift), nothing is written as final;
//  - every request that leaves the app's own origin is aborted (no real e-mail, webhook or analytics);
//  - the manual is stamped with the source tree it was generated from; it is DRAFT unless a gate report
//    for the same tree says business and technical PASS.
import fs from 'node:fs';
import path from 'node:path';
import { intake } from './intake.mjs';
import { startService, stopService } from './gate.mjs';

async function loadPlaywright() {
  try { return (await import('playwright-core')).chromium; }
  catch { throw new Error('playwright-core is not installed (optional peer). Run: npm i -D playwright-core && npx playwright-core install chromium'); }
}

function acceptedFor(gateReportFile, treeDigest) {
  if (!gateReportFile || !fs.existsSync(gateReportFile)) return { accepted: false, why: 'no gate report supplied' };
  const rep = JSON.parse(fs.readFileSync(gateReportFile, 'utf8'));
  if (rep.source.tree_digest !== treeDigest) return { accepted: false, why: 'gate report is for a different source tree (stale evidence)' };
  const bad = ['business', 'technical'].filter((p) => rep.by_pillar[p] !== 'PASS');
  return bad.length ? { accepted: false, why: `gate ${bad.join(' and ')} is not PASS` } : { accepted: true, at: rep.run.at, where: rep.run.where };
}

export async function buildDocs(file, opts = {}) {
  const def = JSON.parse(fs.readFileSync(file, 'utf8'));
  const cwd = path.resolve(path.dirname(file), def.target || '.');
  const outDir = path.resolve(cwd, opts.out || def.out || 'docs/manual');
  const shotsDir = path.join(outDir, 'img');
  // The manual is an output, not a source: it is left out of the identity it is stamped with.
  const outRel = path.relative(cwd, outDir).split(path.sep).join('/');
  const src = intake(cwd, { exclude: [outRel] }).source;
  const gates = JSON.parse(fs.readFileSync(path.resolve(path.dirname(file), def.gates || 'gates.json'), 'utf8'));
  const service = { ...gates.service, env: { ...gates.service.env, ...(def.service_env || {}) } };
  if (def.port) { service.env.PORT = String(def.port); service.base_url = service.base_url.replace(/:\d+$/, `:${def.port}`); }
  const chromium = await loadPlaywright();
  const { child, ready } = await startService(service, cwd);
  const problems = [];
  const flows = [];
  let browser;
  try {
    if (!ready) throw new Error('the app did not start');
    browser = await chromium.launch({ headless: true });
    const origin = new URL(service.base_url).origin;
    for (const flow of def.flows) {
      const context = await browser.newContext({ viewport: def.viewport || { width: 1180, height: 760 }, locale: def.locale || 'vi-VN' });
      let blocked = 0;
      await context.route('**/*', (route) => (new URL(route.request().url()).origin === origin ? route.continue() : (blocked++, route.abort())));
      const page = await context.newPage();
      page.setDefaultTimeout(def.step_timeout_ms || 5000);
      const steps = [];
      let failed = false;
      for (const [i, s] of flow.steps.entries()) {
        try {
          if (s.do === 'goto') await page.goto(service.base_url + s.path);
          else if (s.do === 'fill') await page.fill(s.selector, String(s.value));
          else if (s.do === 'select') await page.selectOption(s.selector, s.option);
          else if (s.do === 'click') await page.click(s.selector);
          else if (s.do === 'expect') await page.locator(s.selector).filter({ hasText: s.text }).first().waitFor({ state: 'visible' });
          else if (s.do === 'expect-absent') { await page.waitForTimeout(300); if (await page.locator(s.selector).filter({ hasText: s.text }).count()) throw new Error(`"${s.text}" is present`); }
          else if (s.do === 'shot') {
            fs.mkdirSync(shotsDir, { recursive: true });
            const name = `${flow.id}-${s.name}.png`;
            await (s.selector ? page.locator(s.selector).first() : page).screenshot({ path: path.join(shotsDir, name) });
            steps.push({ image: `img/${name}`, caption: s.caption });
            continue;
          } else throw new Error(`unknown step "${s.do}"`);
          if (s.say) steps.push({ say: s.say });
        } catch (err) {
          failed = true;
          problems.push(`${flow.id} step ${i + 1} (${s.do} ${s.selector || s.path || ''}): ${String(err.message).split('\n')[0]}`);
          break;
        }
      }
      flows.push({ ...flow, rendered: steps, failed, blocked_external_requests: blocked });
      await context.close();
    }
  } finally {
    if (browser) await browser.close();
    stopService(child);
  }
  const acc = acceptedFor(opts.gateReport, src.tree_digest);
  const ok = problems.length === 0;
  if (ok) {
    const L = [];
    L.push(`# ${def.title}`, '');
    L.push(acc.accepted
      ? `> Generated from an accepted run. Version ${def.version || 'unversioned'} - tree \`${src.tree_digest.slice(0, 16)}\` - gates PASS (${acc.where}, ${acc.at}).`
      : `> **DRAFT - not release documentation.** Version ${def.version || 'unversioned'} - tree \`${src.tree_digest.slice(0, 16)}\` - ${acc.why}.`, '');
    if (def.intro) L.push(def.intro, '');
    for (const f of flows) {
      L.push(`## ${f.title}`, '', `*Role: ${f.role}${f.traces?.length ? ` - verified by ${f.traces.join(', ')}` : ''}*`, '');
      let n = 0;
      for (const st of f.rendered) {
        if (st.say) L.push(`${++n}. ${st.say}`);
        else L.push('', `   ![${st.caption}](${st.image})`, `   *${st.caption}*`, '');
      }
      L.push('');
    }
    if (def.limits?.length) { L.push('## Known limits', ''); for (const l of def.limits) L.push(`- ${l}`); L.push(''); }
    L.push('---', `Screenshots were taken from the running application with synthetic data. Requests to other origins were blocked during the run (${flows.reduce((s, f) => s + f.blocked_external_requests, 0)} blocked).`);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'manual.md'), L.join('\n') + '\n');
  }
  return { ok, accepted: acc.accepted, why: acc.why, problems, out: path.join(outDir, 'manual.md'), tree_digest: src.tree_digest, flows: flows.map((f) => ({ id: f.id, failed: f.failed, shots: f.rendered.filter((s) => s.image).length })) };
}

export async function run(positional, flag) {
  const file = positional[0];
  if (!file) { console.error('usage: vtp docs <walkthrough.json> [--gate-report FILE] [--out DIR]'); return 2; }
  const r = await buildDocs(file, { gateReport: flag('gate-report'), out: flag('out') });
  for (const f of r.flows) console.log(`${f.failed ? 'DRIFT' : 'OK   '} ${f.id}  ${f.shots} screenshot(s)`);
  for (const p of r.problems) console.log(`  drift: ${p}`);
  console.log(r.ok ? `manual ${r.accepted ? 'FINAL' : `DRAFT (${r.why})`} -> ${r.out}` : 'manual NOT written: the walkthrough no longer matches the app');
  return r.ok ? 0 : 1;
}
