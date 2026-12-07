// Roles and permissions of the app. The legacy app had two roles hard-coded in route handlers;
// here they are data the core enforces before a handler runs.
import { registerRoles } from '@bizcity/platform/core/roles';
import { registerModulePermissions } from '@bizcity/platform/core/auth';

export const TENANT_CODE = 'orderdesk';
export const emailOf = (username) => `${username}@order-desk.local`;
export const usernameOf = (email) => String(email).split('@')[0];

export function registerAccess() {
  registerModulePermissions('orderdesk', [
    { key: 'orderdesk:order-read', label: 'Xem don hang', roles: ['staff', 'manager'] },
    { key: 'orderdesk:order-write', label: 'Tao, xac nhan, huy don nhap', roles: ['staff', 'manager'] },
    { key: 'orderdesk:order-cancel-confirmed', label: 'Huy don da xac nhan', roles: ['manager'], risk: 'high' },
    { key: 'orderdesk:discount-above-limit', label: 'Giam gia tren 10%', roles: ['manager'] },
  ]);
  registerRoles('order-desk', [
    { key: 'staff', label: 'Nhan vien', permissions: ['orderdesk:order-read', 'orderdesk:order-write'] },
    { key: 'manager', label: 'Quan ly', permissions: ['orderdesk:order-read', 'orderdesk:order-write', 'orderdesk:order-cancel-confirmed', 'orderdesk:discount-above-limit'] },
  ]);
}
