// Pure context matching shared by the auth provider and the mock adapter.
// JWT claims are authoritative: an unmatched building or unit must never be
// replaced with an arbitrary first context from the account list.

function idOrNull(value) {
  return value === undefined || value === null || value === '' ? null : value;
}

export function contextMatchesClaims(context, claims = {}) {
  if (!context) return false;
  const has = (key) => Object.prototype.hasOwnProperty.call(claims, key);
  // Null is a real scope value, not an omitted claim. In particular, a
  // resident token without a unit must not match a context with another unit.
  if (has('role') && claims.role !== null && claims.role !== undefined && context.role !== claims.role) return false;
  if (has('apartment_id') && idOrNull(context.apartment_id) !== idOrNull(claims.apartment_id)) return false;
  if (has('unit_id') && idOrNull(context.unit_id) !== idOrNull(claims.unit_id)) return false;
  return true;
}

export function matchContext(contexts = [], claims = {}, preferred = null) {
  const list = Array.isArray(contexts) ? contexts : [];
  const hasClaims = ['role', 'apartment_id', 'unit_id'].some((key) => Object.prototype.hasOwnProperty.call(claims, key));

  if (preferred) {
    const exact = list.find((context) => context.role === preferred.role
      && idOrNull(context.apartment_id) === idOrNull(preferred.apartment_id)
      && idOrNull(context.unit_id) === idOrNull(preferred.unit_id));
    if (exact && contextMatchesClaims(exact, claims)) return exact;
  }

  let best = null;
  let bestScore = -1;
  for (const context of list) {
    if (!contextMatchesClaims(context, claims)) continue;
    let score = claims.role && context.role === claims.role ? 8 : 0;
    if (claims.apartment_id) score += 4;
    if (claims.unit_id) score += 4;
    else if (!context.unit_id) score += 2;
    if (score > bestScore) {
      bestScore = score;
      best = context;
    }
  }
  if (best) return best;

  // With no claims there is no scope to preserve; retain the old account-list
  // fallback. With claims, returning another building/unit would be unsafe.
  return !hasClaims ? (list[0] || null) : null;
}

export function contextFromClaims(claims = {}) {
  if (!claims.role && !claims.apartment_id && !claims.unit_id) return null;
  return {
    role: claims.role || null,
    apartment_id: idOrNull(claims.apartment_id),
    unit_id: idOrNull(claims.unit_id),
    title: claims.unit_id ? 'واحد من' : claims.apartment_id ? 'ساختمان فعال' : null,
    unit_title: claims.unit_id ? 'واحد من' : '',
    is_platform_admin: claims.role === 'super_admin',
  };
}
