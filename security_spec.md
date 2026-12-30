# Security Specification — Ghorar Dimer Varsity

## 1. Data Invariants
1. **Billboard Submissions**: A billboard created by a non-admin MUST start with `status: "pending"`, zeroed reaction counters (`likesCount: 0, laughCount: 0, fireCount: 0`), `ownerId == request.auth.uid`, and server timestamps (`request.time`). Only verified admins can change `status` to `"approved"` or `"rejected"`.
2. **Billboard Reactions**: A user can create at most one reaction document at `/billboards/{billboardId}/reactions/{request.auth.uid}` for an approved billboard, atomically updating the matching counter by `+1`.
3. **Confessions**: Every confession submitted by a non-admin MUST start with `status: "pending"` and `likesCount: 0`. Public list queries only return `status == "approved"`.
4. **Roast Comments & Reactions**: Comments and reactions must belong to an existing roast document (`exists(/roasts/{roastId})`) and atomically increment the parent counter by `+1`.
5. **Department War Votes**: One vote per user per question via deterministic ID `${questionId}_${uid}`. Updating `/warTallies/{questionId}` requires the corresponding `/warVotes/${questionId}_${uid}` to be created atomically in the same transaction (`existsAfter`).
6. **PII Isolation**: User emails and Google profile details live strictly inside `/users/{uid}/private/profile`, readable only by `uid` or admin. Public confessions never store email or display name.
7. **Admin Privilege**: Bootstrapped admin email `shadow.spinner07@gmail.com` MUST require `request.auth.token.email_verified == true` or an existing `/admins/{uid}` document.

## 2. The "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. Non-admin creates billboard with `status: "approved"` (State Shortcutting).
2. Non-admin creates billboard with `ownerId: "victim-uid"` (Identity Spoofing).
3. Non-admin creates billboard with extra shadow field `isFeatured: true` (Shadow Update).
4. Non-admin updates billboard with `likesCount: 99999` without atomic reaction doc (Counter Tampering).
5. Unverified token with `email: "shadow.spinner07@gmail.com"` and `email_verified: false` approves billboard (Email Spoofing).
6. User reads another user's `/users/{otherUid}/private/profile` (PII Leak).
7. User injects 200KB string into `billboards/{id}` document ID or `nickname` field (Resource Poisoning).
8. Non-admin updates `confessions/{id}` from `pending` to `approved` (Moderation Bypass).
9. Non-admin posts confession with client-spoofed `createdAt` timestamp (Temporal Forgery).
10. User increments `/warTallies/laziest.CSE` by `+50` without creating `/warVotes/laziest_${uid}` (Vote Inflation).
11. Non-admin modifies `/campusConfig/site` hero image (Config Hijack).
12. Unauthenticated client attempts to list `status == "pending"` billboards or confessions (Unapproved Data Scraping).
