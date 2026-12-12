/**
 * Security rules specification test cases corresponding to security_spec.md.
 * Run against Firebase Emulator Suite when testing locally with @firebase/rules-unit-testing.
 */
export const DIRTY_DOZEN_CASES = [
  { name: 'Unauthenticated create on /users/u1', auth: null, op: 'create', path: 'users/u1', expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user create /users/u2 by u1', auth: { uid: 'u1' }, op: 'create', path: 'users/u2', expected: 'PERMISSION_DENIED' },
  { name: 'Payload uid mismatch on /users/u1', auth: { uid: 'u1' }, op: 'create', path: 'users/u1', data: { uid: 'u2' }, expected: 'PERMISSION_DENIED' },
  { name: 'Self-assigned admin role on /users/u1', auth: { uid: 'u1' }, op: 'create', path: 'users/u1', data: { role: 'admin' }, expected: 'PERMISSION_DENIED' },
  { name: 'Shadow field injection (isVerified) on /users/u1', auth: { uid: 'u1' }, op: 'create', path: 'users/u1', data: { isVerified: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Forged createdAt timestamp', auth: { uid: 'u1' }, op: 'create', path: 'users/u1', expected: 'PERMISSION_DENIED' },
  { name: 'Mutating immutable role on update', auth: { uid: 'u1' }, op: 'update', path: 'users/u1', data: { role: 'admin' }, expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user PII get /users/u2 by u1', auth: { uid: 'u1' }, op: 'get', path: 'users/u2', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin list on /users', auth: { uid: 'u1' }, op: 'list', path: 'users', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified admin email spoof list /users', auth: { uid: 'spoof', token: { email: 'thejadeknight10@gmail.com', email_verified: false } }, op: 'list', path: 'users', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized displayName (>120 chars)', auth: { uid: 'u1' }, op: 'update', path: 'users/u1', data: { displayName: 'x'.repeat(200) }, expected: 'PERMISSION_DENIED' },
  { name: 'Invalid document ID characters', auth: { uid: 'u1' }, op: 'get', path: 'users/bad$id', expected: 'PERMISSION_DENIED' },
] as const;
