# Curve Studio Admin Panel — Security Specification

## 1. Data Invariants
1. **Owner-Only Mutations**: Only the verified studio owner (`pravinpoco@gmail.com` with `email_verified == true`) can create, update, or delete any document in `/products/{productId}` or `/siteConfig/global`.
2. **Draft Privacy**: Public visitors can read only products with `status` in `['published', 'coming_soon']`. Draft and archived products are visible strictly to the verified owner.
3. **Single Global Config**: `/siteConfig/{docId}` accepts writes and reads exclusively for `docId == 'global'`. Listing `/siteConfig` is denied.
4. **Immutable Ownership & Timestamps**: `ownerEmail` must equal `'pravinpoco@gmail.com'` on create and remain unchanged on update. `createdAt` and `updatedAt` must match `request.time`.
5. **No Unsafe URLs or Shadow Fields**: All image and external link URLs must start with `https://`, `http://`, `/src/assets/`, or `/assets/` (never `javascript:` or arbitrary HTML/data payloads). Unknown extra keys are rejected on both create and update.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated `create` on `/products/test-1`.
2. Authenticated non-owner (`other@gmail.com`, verified) `create` on `/products/test-2`.
3. Spoofed owner (`pravinpoco@gmail.com`, `email_verified: false`) `update` on `/siteConfig/global`.
4. Unauthenticated `get` on a `draft` product `/products/secret-draft`.
5. Unauthenticated `list` on `/products` without filtering to `['published', 'coming_soon']`.
6. Owner `create` on `/products/bad` with injected shadow key `isAdmin: true`.
7. Owner `create` on `/products/bad-url` with `image_url: "javascript:alert(1)"`.
8. Owner `create` on `/products/huge-id` with a 200-char document ID or invalid characters (`../bad`).
9. Owner `create` on `/products/fake-time` passing a client-forged `createdAt` instead of `request.time`.
10. Owner `update` on `/products/p1` trying to mutate `ownerEmail` or `createdAt`.
11. Owner `create` on `/siteConfig/other-doc` (only `global` is allowed).
12. Any user `read` or `write` on an unlisted path `/admins/hack` or `/users/u1`.
