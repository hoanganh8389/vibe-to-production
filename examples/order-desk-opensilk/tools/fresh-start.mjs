// Test harness entry: a brand-new database every run, then the normal deploy steps, then start.
//   empty database -> migrate (core + app) -> install modules -> import the legacy seed file -> start
// Needs ORDER_DESK_PG_ADMIN_URL (a PostgreSQL URL allowed to create databases). Never point it at production.
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.resolve(here, '..');
const admin = process.env.ORDER_DESK_PG_ADMIN_URL;
if (!admin) { console.error('ORDER_DESK_PG_ADMIN_URL is not set'); process.exit(2); }
const name = `orderdesk_t_${process.env.PORT || '0'}`;
const url = new URL(admin); url.pathname = `/${name}`;
const env = { ...process.env, DATABASE_URL: url.href, JWT_SECRET: crypto.randomBytes(32).toString('hex'), NODE_ENV: process.env.NODE_ENV || 'development', OTEL_SDK_DISABLED: 'true' };
const step = (label, args, extraEnv = {}) => {
  const r = spawnSync(process.execPath, args, { cwd: app, env: { ...env, ...extraEnv }, encoding: 'utf8' });
  if (r.status !== 0) { console.error(`${label} failed:\n${(r.stdout + r.stderr).split('\n').filter((l) => !/^\s+at /.test(l)).slice(-8).join('\n')}`); process.exit(1); }
};
step('create database', ['tools/recreate-db.mjs', name], { DATABASE_URL: admin });
step('migrate', ['ops.mjs', 'migrate']);
step('install modules', ['ops.mjs', 'install']);
const legacy = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'orderdesk-')), 'legacy.sqlite');
const old = new DatabaseSync(legacy);
for (const f of ['schema.sql', 'seed.sql']) old.exec(fs.readFileSync(path.join(app, 'test-data', 'legacy-seed', f), 'utf8'));
old.close();
step('import legacy data', ['tools/import-legacy.mjs', legacy]);
Object.assign(process.env, env);
await import('../main.mjs');
