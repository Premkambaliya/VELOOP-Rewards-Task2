/**
 * Privacy masking helpers so winner lists never expose PII.
 */
export function maskUserId(userId = '') {
  const clean = String(userId).trim();
  if (clean.length <= 4) {
    return `${clean.slice(0, 1)}***`;
  }
  const prefix = clean.slice(0, 2);
  const suffix = clean.slice(-2);
  return `${prefix}****${suffix}`;
}
