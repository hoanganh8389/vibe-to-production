// Adoption Plan checker. The plan is the owner's decision record: for every asset, what happens to it and why.
// Decisions, cheapest first: KEEP, ADAPT, CONNECT, REPLACE, EXTEND.
import fs from 'node:fs';
import path from 'node:path';
import { intake } from './intake.mjs';
import { extract } from './extract.mjs';

export const DECISIONS = ['KEEP', 'ADAPT', 'CONNECT', 'REPLACE', 'EXTEND'];
export const ROUTES = ['preserve', 'connect', 'refactor', 'recompose'];

export function checkPlan(file) {
  const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
  const dir = path.dirname(file);
  const root = path.resolve(dir, plan.source?.target || '.');
  const tree = intake(root);
  const risks = extract(root, tree).items.filter((i) => i.kind.startsWith('risk:'));
  const gateIds = plan.gates ? JSON.parse(fs.readFileSync(path.resolve(dir, plan.gates), 'utf8')).checks.map((c) => c.id) : [];
  const errors = [];
  const warnings = [];
  if (!ROUTES.includes(plan.route)) errors.push(`route "${plan.route}" is not one of ${ROUTES.join(', ')}`);
  if (!plan.route_reason) errors.push('route_reason is empty: say why this route beats the alternatives');
  if (!(plan.alternatives || []).length) errors.push('alternatives is empty: at least one other route must be weighed (keeping the stack is a valid outcome)');
  if (plan.source?.tree_digest !== tree.source.tree_digest) errors.push('the plan was written for another version of the source (tree digest differs): review it again');
  const paths = new Set(tree.files.map((f) => f.path));
  for (const a of plan.assets || []) {
    const where = `asset ${a.id}`;
    if (!DECISIONS.includes(a.decision)) { errors.push(`${where}: decision "${a.decision}" is not one of ${DECISIONS.join(', ')}`); continue; }
    if (!a.reason) errors.push(`${where}: no reason`);
    for (const p of a.paths || []) if (!paths.has(p)) errors.push(`${where}: ${p} is not in the source tree`);
    for (const t of a.tests || []) if (!gateIds.includes(t)) errors.push(`${where}: test ${t} is not a check in ${plan.gates}`);
    if (a.decision !== 'KEEP' && !(a.tests || []).length) errors.push(`${where}: ${a.decision} needs at least one test that proves the behaviour survived`);
    if (a.decision === 'REPLACE' && !a.rollback) errors.push(`${where}: REPLACE needs a rollback`);
    if (a.decision === 'CONNECT' && !a.contract) errors.push(`${where}: CONNECT needs a contract (identity, idempotency, timeout and retry, reconciliation)`);
    if (a.decision === 'EXTEND') {
      if (!a.cll_ref) errors.push(`${where}: EXTEND needs cll_ref (a Capability Learning observation); the plan cannot grant a core change`);
      if (a.status === 'done') errors.push(`${where}: EXTEND cannot be marked done from a plan; the core owner decides`);
    }
    if (a.decision === 'KEEP') {
      const open = risks.filter((r) => (a.paths || []).includes(r.ref.split(':')[0]));
      if (open.length && !a.accepted_risk) errors.push(`${where}: KEEP on a file with open risk signals (${[...new Set(open.map((r) => r.kind))].join(', ')}); fix them, choose another decision, or record accepted_risk with an owner`);
    }
    if (a.license === 'unknown') warnings.push(`${where}: license unknown - reuse rights must be confirmed before distribution`);
  }
  const covered = new Set((plan.assets || []).flatMap((a) => a.paths || []));
  const uncovered = tree.files.filter((f) => ['code', 'ui', 'schema'].includes(f.kind) && !covered.has(f.path) && !f.path.startsWith('vtp/')).map((f) => f.path);
  if (uncovered.length) errors.push(`no decision for: ${uncovered.join(', ')}`);
  const approved = !!plan.approved_by;
  if (!approved) warnings.push('not approved: a plan without approved_by authorises no change');
  const count = Object.fromEntries(DECISIONS.map((d) => [d, (plan.assets || []).filter((a) => a.decision === d).length]));
  return { ok: errors.length === 0, approved, errors, warnings, count, route: plan.route };
}

export function run(positional, flag) {
  if (!positional[0]) { console.error('usage: vtp plan <adoption-plan.json>'); return 2; }
  if (flag('stamp') === 'yes') {
    const plan = JSON.parse(fs.readFileSync(positional[0], 'utf8'));
    plan.source.tree_digest = intake(path.resolve(path.dirname(positional[0]), plan.source.target || '.')).source.tree_digest;
    delete plan.approved_by; // a re-stamped plan must be approved again
    fs.writeFileSync(positional[0], `${JSON.stringify(plan, null, 2)}\n`);
    console.log('stamped with the current source; approval cleared');
  }
  const r = checkPlan(positional[0]);
  console.log(`route ${r.route}: ${Object.entries(r.count).map(([k, v]) => `${v} ${k}`).join(', ')}`);
  for (const w of r.warnings) console.log(`  warn  ${w}`);
  for (const e of r.errors) console.log(`  ERROR ${e}`);
  console.log(r.ok ? (r.approved ? 'plan OK, approved' : 'plan OK, NOT approved') : 'plan FAILED');
  return r.ok && r.approved ? 0 : 1;
}
