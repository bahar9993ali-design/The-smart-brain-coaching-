# Security Specification — The Smart Brain Coaching Academy

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified Firestore path denies all reads and writes.
2. **PII Isolation (`applications`)**: Student names, father names, WhatsApp numbers, and addresses are readable (`get`, `list`), updatable, and deletable **only** by a verified academy administrator (`email_verified == true` and authorized email `bahar9993ali@gmail.com`, or listed in `/admins/{uid}`). Students can only `create` new applications with `status == 'Pending'`.
3. **Catalog Integrity (`teachers`, `subjects`)**: Public visitors may read the faculty and subject catalog. Only verified administrators may create, update, or delete teachers or subjects.
4. **URL Safety**: Teacher `photoUrl` and `videoUrl` fields only accept an empty string or `https://` URLs — rejecting `javascript:`, `data:`, and `http:` schemes.
5. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on creation and cannot be changed on update. `updatedAt` must equal `request.time` on creation and update.
6. **Strict Schema Enforcement**: Every write rejects unexpected shadow fields via `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Student attempts `list` on `/applications` -> `PERMISSION_DENIED`.
2. Student attempts `get` on `/applications/{id}` -> `PERMISSION_DENIED`.
3. Unauthenticated submission sets `status: "Admitted"` on create -> `PERMISSION_DENIED`.
4. Submission injects shadow field `isVerified: true` -> `PERMISSION_DENIED`.
5. Submission uses client timestamp `createdAt: "2020-01-01"` -> `PERMISSION_DENIED`.
6. Submission sends `subjects: []` (empty list) -> `PERMISSION_DENIED`.
7. Submission sends `subjects` with 20 elements (> 15 cap) -> `PERMISSION_DENIED`.
8. Unauthenticated user attempts `create` on `/teachers/{id}` -> `PERMISSION_DENIED`.
9. Admin account with `email_verified: false` attempts `list` on `/applications` -> `PERMISSION_DENIED`.
10. Attacker writes `photoUrl: "javascript:alert(1)"` on `/teachers/{id}` -> `PERMISSION_DENIED`.
11. Attacker writes to `/admins/{theirUid}` to self-promote -> `PERMISSION_DENIED`.
12. Attacker passes 300-character document ID on `/applications/{badId}` -> `PERMISSION_DENIED`.
