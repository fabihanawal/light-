# Security Specification — আলো-অন্ধকার: জ্ঞানকোষ

## 1. Data Invariants
1. **PII Isolation**: User emails, phone numbers, and ages reside strictly inside `/users/{userId}` where `get` is limited to `owner || admin` and `list` is limited to `admin`. Public rankings use `/leaderboard/{userId}` without email, phone, or age.
2. **Entry Credit Integrity**: Users cannot self-increment `paidCredits`, decrement `freeEntriesUsed`, or clear `disqualified`. Only admins can modify `paidCredits` or `disqualified`.
3. **Payment Integrity**: Users can only create `/payments/{paymentId}` with `status: 'pending'` and `userId == request.auth.uid`. Only admins can transition `status` to `'approved'` or `'rejected'`.
4. **Verified Identity**: All authenticated writes and admin privileges require `request.auth.token.email_verified == true`.
5. **Immutable Audit Timestamps**: `createdAt` and `updatedAt` are strictly validated against `request.time`.
6. **Strict Schema Enforcement**: Every write passes a standalone `isValid[Entity]()` helper with exact `hasAll`/`hasOnly` keys and `.size()` caps on every string and array.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Self-Approve Payment**: Regular user updates `/payments/p1` with `{ "status": "approved" }`.
2. **Credit Forgery**: Regular user updates `/users/u1` with `{ "paidCredits": 999 }`.
3. **Free Entry Reset**: Regular user updates `/users/u1` with `{ "freeEntriesUsed": 0 }`.
4. **Undisqualify Self**: Disqualified user updates `/users/u1` or `/leaderboard/u1` with `{ "disqualified": false }`.
5. **Shadow Field Injection**: User creates `/payments/p2` with extra field `{ "isAdmin": true }`.
6. **Other User PII Read**: User A reads `/users/userB` or lists `/users`.
7. **Unverified Admin Spoof**: Token with `email: "tayebkjl@gmail.com"` and `email_verified: false` writes to `/questions/q1`.
8. **Fake User Payment**: User A creates `/payments/p3` with `{ "userId": "userB" }`.
9. **Payment Amount Poisoning**: User creates `/payments/p4` with `{ "amount": -500 }`.
10. **Oversized ID Poisoning**: Client writes to `/notices/<200-char-invalid-id>`.
11. **Public Session Scraping**: Non-admin calls `list` on `/sessions` without `where('userId', '==', auth.uid)`.
12. **Client Timestamp Forgery**: User creates `/sessions/s1` with `createdAt` set to a past date instead of `serverTimestamp()`.
