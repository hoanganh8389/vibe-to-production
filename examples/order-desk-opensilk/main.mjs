// Order Desk on the released OpenSilk core (route: recompose).
//  - public/ is the same screen as order-desk-preserve (sign-in and sign-out added 2026-12-07). It calls the legacy paths (/api/login, /api/logout, /api/orders...).
//  - legacy-adapter.mjs translates those calls into module actions. No business rule lives in the adapter.
//  - Deep imports of @bizcity/platform below are the gaps recorded in docs/research/OPENSILK-GAPS.md (G-2).
import { createServer } from '@bizcity/server';
import { fileURLToPath } from 'node:url';
import { AUTH_ACTIONS } from '@bizcity/platform/core/auth-actions';
import { modules, migrations } from './modules.mjs';
import { registerAccess } from './access.mjs';
import { mountLegacyUi } from './legacy-adapter.mjs';

registerAccess();
const root = fileURLToPath(new URL('.', import.meta.url));
const server = await createServer({ modules, migrations, actions: [...AUTH_ACTIONS], root, service: 'order-desk', extend: (app) => mountLegacyUi(app, root) });
await server.start({ port: Number(process.env.PORT ?? 4320), host: '127.0.0.1' });
console.log(`READY ${server.status().state}`);
const stop = async () => { await server.close(); process.exit(0); };
process.on('SIGTERM', stop); process.on('SIGINT', stop);
