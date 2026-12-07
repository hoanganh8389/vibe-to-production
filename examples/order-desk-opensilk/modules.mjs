import { fileURLToPath } from 'node:url';
import orderdesk from './modules/orderdesk/module.mjs';

export const modules = [orderdesk];
export const migrations = [{ name: 'order-desk', dir: fileURLToPath(new URL('./migrations', import.meta.url)) }];
