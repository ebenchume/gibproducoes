# Security Specification — GIB Cashew Platform (Massinga)

## 1. Data Invariants
1. **Default-Deny Safety Net**: Every path not explicitly matched under `/databases/{database}/documents` is denied for all reads and writes.
2. **Admin Identity Integrity**: Admin privileges require `request.auth != null && request.auth.token.email_verified == true` AND either `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` or the bootstrapped owner email (`ebenchume@gmail.com`). Users can never self-assign admin roles.
3. **PII Isolation**: Customer names, emails, and phone numbers inside `orders`, `quotes`, and `contact_messages` are never publicly readable. List and single-document reads on those collections are restricted to `isAdmin()` or the authenticated `ownerId == request.auth.uid`.
4. **Financial Confidentiality**: All documents in `financial_records` are strictly readable and writable only by `isAdmin()`.
5. **Temporal & Immutable Integrity**: Every creation validates `createdAt == request.time` and `updatedAt == request.time`. Updates verify `createdAt == existing().createdAt` and `ownerId == existing().ownerId`.
6. **Terminal State Locking**: Orders with `status == 'completed'` or `status == 'cancelled'` and Quotes with `status == 'accepted'` or `status == 'rejected'` cannot be modified by non-admins.
7. **Strict Key & Size Bounds**: Every document enforces exact `keys().hasAll(...)` and `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, and `.size()` limits on every string field to block shadow fields and payload exhaustion.

## 2. Dirty Dozen Adversarial Payloads
1. **Shadow Field Injection on Order Create**: Payload includes all valid Order fields plus `isAdminApproved: true`. Expect `PERMISSION_DENIED`.
2. **Unverified Email Spoofing as Admin**: Authenticated user with `email: "ebenchume@gmail.com"` and `email_verified: false` tries to list `financial_records`. Expect `PERMISSION_DENIED`.
3. **Owner Spoofing on Order Create**: Authenticated user (`uid: "userA"`) submits an order with `ownerId: "userB"`. Expect `PERMISSION_DENIED`.
4. **Blanket List Scraping on Orders**: Non-admin user runs `list` on `/orders` without filtering to `ownerId == uid`. Expect `PERMISSION_DENIED`.
5. **Blanket List Scraping on Contact Messages**: Unauthenticated or non-admin user attempts `get` or `list` on `/contact_messages`. Expect `PERMISSION_DENIED`.
6. **Self-Assigned Admin Escalation**: Non-admin authenticated user attempts `setDoc` on `/admins/{uid}` with `role: "admin"`. Expect `PERMISSION_DENIED`.
7. **ID Poisoning**: Write attempt to `/products/{1500_char_id}` or `/products/bad$id`. Expect `PERMISSION_DENIED`.
8. **Payload Size Exhaustion**: `Order.notes` containing 10,000 characters (> 600 char limit). Expect `PERMISSION_DENIED`.
9. **Client Timestamp Tampering**: `create` on `/orders` with backdated `createdAt` not equal to `request.time`. Expect `PERMISSION_DENIED`.
10. **Status Shortcutting on Order Create**: Non-admin creates an order with `status: "confirmed"` instead of `"pending"`. Expect `PERMISSION_DENIED`.
11. **Terminal State Mutation**: Non-admin attempts to update an order whose `status == "completed"`. Expect `PERMISSION_DENIED`.
12. **Public Financial Ledger Read**: Non-admin attempts `get` or `list` on `/financial_records`. Expect `PERMISSION_DENIED`.
