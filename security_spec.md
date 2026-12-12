# Security Specification — Vellum Member Accounts

## 1. Data Invariants
1. Every document in `/users/{userId}` MUST have `userId` matching `request.auth.uid` on creation and matching `data.uid`.
2. Users may ONLY assign themselves `role: 'member'` during registration; privilege escalation to `'admin'` is forbidden.
3. PII (`email`, `displayName`) in `/users/{userId}` is strictly isolated: only the document owner (`request.auth.uid == userId`) or a verified admin (`request.auth.token.email == 'thejadeknight10@gmail.com' && request.auth.token.email_verified == true`) may `get` it, and only a verified admin may `list` `/users`.
4. `createdAt` and `uid` and `role` are immutable after creation; `createdAt` and `updatedAt` MUST equal `request.time` at write time.
5. All string fields enforce strict length bounds (`uid <= 128`, `displayName <= 120`, `email <= 254`, `siteUrl <= 500`) and strict allowlisted keys (`hasAll` + `hasOnly`).

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Create**: Anonymous caller tries to create `/users/user123`. Expected: `PERMISSION_DENIED`.
2. **UID Spoofing**: Authenticated user `uidA` tries to create `/users/uidB`. Expected: `PERMISSION_DENIED`.
3. **Payload UID Mismatch**: Authenticated user `uidA` creates `/users/uidA` with `data.uid = "uidB"`. Expected: `PERMISSION_DENIED`.
4. **Role Escalation**: Authenticated user `uidA` creates `/users/uidA` with `role: "admin"`. Expected: `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: Authenticated user `uidA` creates `/users/uidA` with extra field `isVerified: true`. Expected: `PERMISSION_DENIED`.
6. **Timestamp Forgery on Create**: Authenticated user `uidA` sets `createdAt` to a past timestamp instead of `request.time`. Expected: `PERMISSION_DENIED`.
7. **Immutable Field Mutation**: Authenticated user `uidA` updates `createdAt` or `role` on `/users/uidA`. Expected: `PERMISSION_DENIED`.
8. **Cross-User PII Read**: Authenticated user `uidA` reads `/users/uidB`. Expected: `PERMISSION_DENIED`.
9. **Unauthorized Collection Scraping**: Non-admin user `uidA` runs `list` on `/users`. Expected: `PERMISSION_DENIED`.
10. **Email Spoofing Admin Bypass**: Unverified user with `email: 'thejadeknight10@gmail.com'` and `email_verified: false` tries to `list` `/users`. Expected: `PERMISSION_DENIED`.
11. **Value Poisoning (Oversized String)**: Authenticated user `uidA` writes a 10KB `displayName` or `siteUrl`. Expected: `PERMISSION_DENIED`.
12. **ID Poisoning**: Caller attempts `get` on `/users/bad$id!with*chars`. Expected: `PERMISSION_DENIED`.
