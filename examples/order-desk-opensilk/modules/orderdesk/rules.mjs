// Business rules carried over from the legacy app. Pure functions: the same numbers, on any runtime.
// BR-1 - kept from legacy server.js computeTotal (ADAPT: same formula, validation added by the approved TO-BE).
export function computeTotal(lines, discountPct) {
  const gross = lines.reduce((s, l) => s + l.qty * l.unit_price, 0);
  return Math.round(gross * (100 - discountPct) / 100);
}
export const DISCOUNT_NEEDS_MANAGER_ABOVE = 10; // BR-2
