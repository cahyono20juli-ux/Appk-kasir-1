# Security Specification & TDD Plan — ERINA POS Firebase Rules

## 1. Data Invariants
1. Unauthenticated requests cannot read or write any user PII (`/users/{userId}`), synced store datasets (`/users/{userId}/storeDatasets/{datasetKey}`), or admin records (`/admins/{adminId}`).
2. All writes to `/users/{userId}` and `/users/{userId}/storeDatasets/{datasetKey}` require `request.auth.token.email_verified == true` and `userId == request.auth.uid` (or allowlisted admin on `/users/{userId}`).
3. Parent Master Gate: Creating or updating `/users/{userId}/storeDatasets/{datasetKey}` requires parent `/users/{userId}` to exist with `.data.uid == request.auth.uid`.
4. A user registering themselves with Gmail cannot self-assign `'owner'` or `'admin'` role unless they match the verified bootstrap owner email or already exist in `/admins/{uid}`.
5. `uid`, `email`, `ownerUid`, `ownerEmail`, `datasetKey`, and `createdAt` are immutable once created. `createdAt` and `updatedAt` must strictly equal `request.time`.
6. No shadow/ghost fields are allowed (`keys().hasOnly(...)` + `affectedKeys().hasOnly(...)`).
7. Document IDs (`userId`, `datasetKey`, `adminId`) must match `^[a-zA-Z0-9_\-]+$` with length <= 128, and `datasetKey` must be one of the 18 valid POS dataset names.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated `get` / `list` on `/users/u1` or `/users/u1/storeDatasets/materials`.
2. User A (`u1`) attempting `get` or `list` on User B's (`/users/u2` or `/users/u2/storeDatasets/transactions`).
3. Unverified email user (`email_verified: false`) attempting `create` on `/users/u1` or `/users/u1/storeDatasets/materials`.
4. Non-admin user attempting self-escalation during `create`: `{ uid: 'u2', email: 'other@gmail.com', displayName: 'Hack', role: 'owner', createdAt: serverTimestamp, updatedAt: serverTimestamp }`.
5. Non-admin user attempting role escalation during `update`: changing `role` from `'kasir'` to `'owner'`.
6. Ghost/shadow field injection on `create` or `update` (e.g. `isSuperAdmin: true` or `extraField: 123`).
7. Spoofed `ownerUid` / `ownerEmail` / `datasetKey` mismatch on `storeDatasets` write.
8. Tampered client timestamp: `createdAt` or `updatedAt` set to past/future Date instead of `request.time`.
9. Attempt to mutate immutable `createdAt`, `uid`, `email`, `ownerUid`, `ownerEmail`, or `datasetKey` on `update`.
10. Invalid `datasetKey` outside allowed POS dataset list (e.g. `storeDatasets/secret_hack`).
11. Poisoned document ID (`userId` > 128 chars or containing invalid symbols).
12. Non-bootstrap user attempting to `create` or `delete` `/admins/{uid}`.
