# FamousVibe social creation and discovery updates

## User-facing changes
- Add a sound detail page for each Vibe with its creator and a Use Audio action that opens creation with the sound selected.
- Enforce case-insensitive unique usernames in the database, show availability while signing up or editing a profile, and reject conflicts when saving.
- Add separate video and profile search results.
- Extend video creation with preview, trim markers, optional cover image and selected sound details, while keeping uploads at their original stored quality.
- Improve AI scoring so strong, safe videos reliably receive 4–5 stars, and place the creator’s AI quality summary beside their profile identity.
- Retain the existing branded download path; disclose browser re-encoding limits because a rendered end card cannot be appended while preserving the source bit-for-bit.

## Implementation approach
- Use additive database changes for reel trim, cover and sound-source metadata; use a unique index and an availability function for username checks.
- Add a public sound-detail route and authenticated creation-flow support for sound reuse.
- Add a server-side profile search function and client category tabs.
- Refine the AI verdict rubric and deterministic star mapping; add tests for the 4–5 star rule.
- Update types, upload/profile/reel/search screens, and verify core flows in the running preview.

## Technical details
- Keep server-only calls in TanStack server functions and user-owned writes scoped through authenticated RLS.
- Grant table/function privileges only as required; never expose private credentials.
- Preserve source video dimensions and original file fallback; adding a video end card necessarily requires re-encoding.
