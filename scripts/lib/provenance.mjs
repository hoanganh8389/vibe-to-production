// Checks the provenance sidecar of an AS-IS / TO-BE business document.
// A claim without a resolvable source, or approved by nobody, is not allowed to look like a fact.
import fs from 'node:fs';
import path from 'node:path';
import { intake } from './intake.mjs';
import { resolveRef } from './extract.mjs';

const STATUSES = ['observed', 'inferred', 'human-approved', 'unknown'];

export function checkProvenance(file) {
  const side = JSON.parse(fs.readFileSync(file, 'utf8'));
  const dir = path.dirname(file);
  const root = path.resolve(dir, side.target || '.');
  const tree = intake(root);
  const doc = fs.readFileSync(path.resolve(dir, side.business_doc), 'utf8');
  const errors = [];
  const warnings = [];
  const ids = [...doc.matchAll(/^- ((?:BR|AT)-\d+):/gm)].map((m) => m[1]);
  const byId = new Map(side.claims.map((c) => [c.id, c]));
  for (const id of ids) if (!byId.has(id)) errors.push(`${id}: in the business document but has no provenance entry`);
  for (const c of side.claims) {
    if (!STATUSES.includes(c.status)) { errors.push(`${c.id}: status "${c.status}" is not one of ${STATUSES.join(', ')}`); continue; }
    if (/^(BR|AT)-/.test(c.id) && !ids.includes(c.id)) errors.push(`${c.id}: not found in the business document`);
    if (c.status === 'human-approved' && !c.approved_by) errors.push(`${c.id}: human-approved needs approved_by`);
    if (c.status !== 'unknown' && !(c.refs || []).length) errors.push(`${c.id}: ${c.status} needs at least one source ref`);
    for (const ref of c.refs || []) { const r = resolveRef(tree, ref); if (!r.ok) errors.push(`${c.id}: ref ${ref} does not resolve (${r.why})`); }
    if (c.status === 'inferred') warnings.push(`${c.id}: inferred - must be confirmed by a person or a passing gate before it is treated as a rule`);
  }
  const count = Object.fromEntries(STATUSES.map((s) => [s, side.claims.filter((c) => c.status === s).length]));
  return { ok: errors.length === 0, errors, warnings, count, unknown: side.unknown || [], tree_digest: tree.source.tree_digest };
}

export function run(positional) {
  if (!positional[0]) { console.error('usage: vtp provenance <traceability.json>'); return 2; }
  const r = checkProvenance(positional[0]);
  console.log(`claims: ${Object.entries(r.count).map(([k, v]) => `${v} ${k}`).join(', ')}; ${r.unknown.length} open question(s)`);
  for (const w of r.warnings) console.log(`  warn  ${w}`);
  for (const e of r.errors) console.log(`  ERROR ${e}`);
  console.log(r.ok ? 'provenance OK' : 'provenance FAILED');
  return r.ok ? 0 : 1;
}
