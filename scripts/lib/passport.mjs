// Product Passport: one page that points at the evidence of one release candidate. It adds no claim of its own.
// It is refused unless the gate report is PASS and was produced from the source tree being packaged.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { intake } from './intake.mjs';

export function buildPassport(file) {
  const def = JSON.parse(fs.readFileSync(file, 'utf8'));
  const dir = path.dirname(file);
  const root = path.resolve(dir, def.target || '.');
  const gatesDef = JSON.parse(fs.readFileSync(path.resolve(dir, def.gates), 'utf8'));
  const tree = intake(root, { exclude: gatesDef.outputs || ['docs/manual'] });
  const reportFile = path.resolve(dir, def.gate_report);
  const reasons = [];
  let rep = null;
  if (!fs.existsSync(reportFile)) reasons.push('no gate report');
  else {
    rep = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
    if (rep.source.tree_digest !== tree.source.tree_digest) reasons.push('the gate report is for another version of the source');
    if (rep.verdict !== 'PASS') reasons.push(`gate verdict is ${rep.verdict}`);
  }
  for (const k of ['name', 'version', 'author', 'license', 'support_contact']) if (!def.product?.[k]) reasons.push(`product.${k} is missing (the owner supplies it; it is never invented)`);
  const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
  const artifacts = (def.artifacts || []).map((a) => { const p = path.resolve(root, a); return fs.existsSync(p) ? { path: a, sha256: sha(p) } : (reasons.push(`artifact missing: ${a}`), { path: a, sha256: null }); });
  const status = reasons.length ? 'NOT_A_RELEASE_CANDIDATE' : 'RELEASE_CANDIDATE';
  const passport = {
    schema: 'vtp_passport@0', status, reasons,
    product: def.product || {}, scope: def.scope || [], limits: def.limits || [],
    source: tree.source,
    gate: rep && { verdict: rep.verdict, by_pillar: rep.by_pillar, count: rep.count, run: rep.run, report: def.gate_report },
    claims: (def.claims || []).map((c) => { const hit = rep?.results.filter((r) => (c.checks || []).includes(r.id)) || []; const ok = hit.length === (c.checks || []).length && hit.length > 0 && hit.every((r) => r.status === 'PASS'); if (!ok) reasons.push(`claim "${c.text}" is not backed by passing checks`); return { ...c, backed: ok }; }),
    artifacts,
    note: 'A passport lists evidence. It is not a certification, and a hash proves only that content did not change.',
  };
  passport.status = reasons.length ? 'NOT_A_RELEASE_CANDIDATE' : 'RELEASE_CANDIDATE';
  return passport;
}

export function run(positional, flag) {
  if (!positional[0]) { console.error('usage: vtp passport <passport.json> [--out DIR]'); return 2; }
  const p = buildPassport(positional[0]);
  const out = flag('out', path.join(path.dirname(positional[0]), '..', '.vtp'));
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'passport.json'), JSON.stringify(p, null, 2) + '\n');
  const L = [`# Product Passport - ${p.product.name || '?'} ${p.product.version || ''}`, '', `**${p.status}**`, ''];
  for (const r of p.reasons) L.push(`- blocked: ${r}`);
  L.push('', `- Author: ${p.product.author || '?'} | License: ${p.product.license || '?'} | Support: ${p.product.support_contact || '?'}`);
  L.push(`- Source tree \`${p.source.tree_digest.slice(0, 16)}\`${p.source.commit ? `, commit \`${p.source.commit.slice(0, 10)}\`` : ''}`);
  if (p.gate) L.push(`- Gates: ${p.gate.verdict} (${p.gate.run.where}, ${p.gate.run.at}) - ${Object.entries(p.gate.by_pillar).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  L.push('', '## Claims', ''); for (const c of p.claims) L.push(`- ${c.backed ? 'backed' : 'NOT BACKED'}: ${c.text} (${(c.checks || []).join(', ')})`);
  L.push('', '## Scope', ''); for (const s of p.scope) L.push(`- ${s}`);
  L.push('', '## Limits', ''); for (const s of p.limits) L.push(`- ${s}`);
  L.push('', '## Artifacts', ''); for (const a of p.artifacts) L.push(`- \`${a.path}\` sha256 \`${a.sha256 || 'missing'}\``);
  L.push('', p.note);
  fs.writeFileSync(path.join(out, 'passport.md'), L.join('\n') + '\n');
  console.log(`${p.status}${p.reasons.length ? `\n  ${p.reasons.join('\n  ')}` : ''}\n-> ${path.join(out, 'passport.md')}`);
  return p.status === 'RELEASE_CANDIDATE' ? 0 : 1;
}
