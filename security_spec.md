# Security Specification & TDD Plan — ERINA POS Firebase Rules

## 1. Data Invariants
1. Unauthenticated requests cannot read or write any user PII (`/users/{userId}`) or admin records (`/admins/{adminId}`).
2. All writes to `/users/{userId}` require `request.auth.token.email_verified == true` and `userId == request.auth.uid` (or bootstrap/allowlisted admin).
3. A user registering themselves with Gmail cannot self-assign `'owner'` or `'admin'` role unless they match the verified bootstrap owner email or already exist in `/admins/{uid}`.
4. `uid`, `email`, and `createdAt` are immutable once created. `createdAt` and `updatedAt` must strictly equal `request.time`.
5. No shadow/ghost fields are allowed (`keys().hasOnly(...)` + `affectedKeys().hasOnly(...)`).
6. Document IDs must match `^[a-zA-Z0-9_\-]+$` with length <= 128.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated `get` / `list` on `/users/u1`.
2. User A (`u1`) attempting `get` or `list` on User B's (`/users/u2`) profile containing email PII.
3. Unverified email user (`email_verified: false`) attempting `create` on `/users/u1`.
4. Non-admin user attempting self-escalation during `create`: `{ uid: 'u2', email: 'other@gmail.com', displayName: 'Hack', role: 'owner', createdAt: serverTimestamp, updatedAt: serverTimestamp }`.
5. Non-admin user attempting role escalation during `update`: changing `role` from `'kasir'` to `'owner'`.
6. Ghost/shadow field injection on `create` or `update`: `{ ..., isSuperAdmin: true }`.
7. Spoofed `uid` or `email` mismatch: `uid: 'u_victim'` or `email: 'cahyono20juli@gmail.com'` when token email differs.
8. Tampered client timestamp: `createdAt` or `updatedAt` set to past/future Date instead of `request.time`.
9. Attempt to mutate immutable `createdAt`, `uid`, or `email` on `update`.
10. Overly long `displayName` (> 100 chars) or `photoUrl` (> 500 chars) poisoning.
11. Poisoned document ID (`userId` > 128 chars or containing invalid symbols).
12. Non-bootstrap user attempting to `create` or `delete` `/admins/{uid}`.
