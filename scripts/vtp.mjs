#!/usr/bin/env node
// vibe-to-production command line. Deterministic glue only: no network, no LLM, never runs target code
// except in `gate`, where the operator supplies the commands and the base URL explicitly.
import fs from 'node:fs';
import path from 'node:path';

const [cmd, ...rest] = process.argv.slice(2);
const flag = (name, dflt) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] : dflt; };
const positional = rest.filter((a, i) => !a.startsWith('--') && !(rest[i - 1] || '').startsWith('--'));
const writeJson = (file, data) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n'); };

const commands = {
  async audit() {
    const { intake } = await import('./lib/intake.mjs');
    const { extract } = await import('./lib/extract.mjs');
    const root = positional[0] || '.';
    const out = flag('out', path.join(root, '.vtp'));
    const i = intake(root);
    const e = extract(root, i);
    writeJson(path.join(out, 'intake.json'), i);
    writeJson(path.join(out, 'evidence-index.json'), e);
    const crit = i.findings.filter((f) => f.severity === 'critical').length;
    console.log(`audit ${i.source.root}: ${i.counts.files} files, stack [${i.stack.join(', ')}], license ${i.license.id || i.license.status}`);
    console.log(`  tree ${i.source.tree_digest.slice(0, 12)} commit ${i.source.commit ? i.source.commit.slice(0, 10) : 'none'} dirty=${i.source.dirty ?? 'n/a'}`);
    console.log(`  evidence: ${Object.entries(e.counts).map(([k, v]) => `${k}=${v}`).join(' ')}`);
    console.log(`  findings: ${i.findings.length} (${crit} critical) -> ${path.join(out, 'intake.json')}`);
    console.log('  target code executed: no');
  },
  async provenance() { const m = await import('./lib/provenance.mjs'); process.exitCode = m.run(positional, flag); },
  async plan() { const m = await import('./lib/plan.mjs'); process.exitCode = m.run(positional, flag); },
  async gate() { const m = await import('./lib/gate.mjs'); process.exitCode = await m.run(positional, flag); },
  async compare() { const m = await import('./lib/compare.mjs'); process.exitCode = m.run(positional, flag); },
  async docs() { const m = await import('./lib/docs.mjs'); process.exitCode = await m.run(positional, flag); },
  async passport() { const m = await import('./lib/passport.mjs'); process.exitCode = m.run(positional, flag); },
};

if (!commands[cmd]) {
  console.log('usage: vtp <audit|provenance|plan|gate|compare|docs|passport> [args]\n  see README.md for each command');
  process.exitCode = cmd ? 2 : 0;
} else {
  commands[cmd]().catch((err) => { console.error(`vtp ${cmd}: ${err.message}`); process.exitCode = 2; });
}
