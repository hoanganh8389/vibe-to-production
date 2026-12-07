// Drops and creates one throw-away test database. Refuses any name that is not a test name.
import { pool } from '@bizcity/platform/db/client';
const name = process.argv[2];
if (!/^orderdesk_t_\d+$/.test(name || '')) { console.error('refusing: not a test database name'); process.exit(2); }
await pool.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
await pool.query(`CREATE DATABASE ${name}`);
await pool.end();
