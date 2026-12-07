// Compare two gate reports check by check. Two checks agree when their status and the step that
// decided it agree. Used to find order-dependent checks (run once with --order reverse) and to compare
// two implementations against the same gate file. It does not judge which report is right.
//
// Freshness: a report describes one version of the source. Before comparing, each report's source tree
// digest is recomputed. A report whose source changed, or whose source cannot be located, is refused
// (exit 2) unless the operator passes --allow-stale yes.
import fs from 'node:fs';
import path from 'node:path';
import { intake } from './intake.mjs';

const view = (r) => (r ? { status: r.status, failed_step: r.failed_step ?? null } : null);

export function compareReports(a, b) {
  const ids = [...new Set([...a.results.map((r) => r.id), ...b.results.map((r) => r.id)])];
  const rows = ids.map((id) => {
    const ra = view(a.results.find((r) => r.id === id));
    const rb = view(b.results.find((r) => r.id === id));
    const same = !!ra && !!rb && ra.status === rb.status && ra.failed_step === rb.failed_step;
    return { id, same, a: ra, b: rb };
  });
  return {
    schema: 'vtp_gate_compare@0',
    same: rows.every((r) => r.same),
    same_source: a.source?.tree_digest === b.source?.tree_digest,
    a: { gate: a.gate, order: a.run?.order || 'declared', where: a.run?.where, tree: a.source?.tree_digest?.slice(0, 16) },
    b: { gate: b.gate, order: b.run?.order || 'declared', where: b.run?.where, tree: b.source?.tree_digest?.slice(0, 16) },
    rows,
  };
}

// The report records only the source folder's name. By convention it lives in <source>/.vtp/;
// the folder is accepted only when its name matches the one in the report.
function locateSource(reportFile, report, given) {
  if (given) return path.resolve(given);
  const dir = path.dirname(path.resolve(reportFile));
  if (path.basename(dir) !== '.vtp') return null;
  const root = path.dirname(dir);
  return path.basename(root) === report.source?.root ? root : null;
}

export function freshness(reportFile, report, given) {
  const root = locateSource(reportFile, report, given);
  if (!root || !fs.existsSync(root)) return { state: 'unknown', why: 'source folder not found; pass --source-a / --source-b' };
  const now = intake(root, { exclude: report.source?.exclude || ['docs/manual'] }).source.tree_digest;
  return now === report.source?.tree_digest
    ? { state: 'fresh' }
    : { state: 'stale', why: `source changed since the run (report ${report.source?.tree_digest?.slice(0, 12)}, now ${now.slice(0, 12)})` };
}

const show = (v) => (v ? `${v.status}${v.failed_step ? `@${v.failed_step}` : ''}` : 'missing');

export function run(positional, flag) {
  const [fa, fb] = positional;
  if (!fa || !fb) { console.error('usage: vtp compare <a.report.json> <b.report.json> [--source-a DIR] [--source-b DIR] [--allow-stale yes]'); return 2; }
  const a = JSON.parse(fs.readFileSync(fa, 'utf8'));
  const b = JSON.parse(fs.readFileSync(fb, 'utf8'));
  const fresh = [['a', fa, a, flag('source-a')], ['b', fb, b, flag('source-b')]].map(([k, f, r, s]) => ({ k, ...freshness(f, r, s) }));
  for (const f of fresh) if (f.state !== 'fresh') console.log(`report ${f.k}: ${f.state.toUpperCase()}: ${f.why}`);
  if (fresh.some((f) => f.state !== 'fresh') && flag('allow-stale') !== 'yes') {
    console.log('result: refused (rerun the gate, or pass --allow-stale yes and say so wherever the comparison is used)');
    return 2;
  }
  const c = compareReports(a, b);
  for (const r of c.rows) console.log(`${r.same ? 'same' : 'DIFF'}  ${r.id.padEnd(12)} ${show(r.a).padEnd(12)} ${show(r.b)}`);
  console.log(`\na: ${c.a.order} ${c.a.where} tree ${c.a.tree}   b: ${c.b.order} ${c.b.where} tree ${c.b.tree}`);
  if (!c.same_source) console.log('note: the two reports come from different source trees');
  console.log(c.same ? 'result: same' : `result: ${c.rows.filter((r) => !r.same).length} check(s) differ`);
  return c.same ? 0 : 1;
}
