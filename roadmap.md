- [x] Add the FamousVibe logo across app branding and installable app icons.
- [x] Add persistent 24-hour Stories with upload, top story tray, and full-screen viewer.
- [x] Refine Reels playback and controls: native sharing, bookmark placement, menu actions, and live interactions.
- [x] Update original-quality download with audio plus a 3-second FamousVibe creator end card.
- [x] Verify the main signed-in and signed-out flows on desktop and mobile.

- [x] Rebuild Home as Instagram-style in-feed cards; tapping video opens that exact Reel.
- [x] Expand bottom navigation to Home, Explore, Vibe, Upload, and Profile.
- [x] Match requested Reels overlay positions, native-only sharing and full-ID links.
- [x] Refine unmuted playback and animated creator/logo download end card.
- [x] Verify exact copied link, shared-reel navigation, signed-in like persistence, native share invocation, and source-dimension/audio end-card export.
- [ ] Connect www.famousvibe.com before external shared links can work (blocked: domain connection/ownership confirmation).
- [ ] Confirm actual installed-app share sheet and reel sound on a physical phone (blocked: real-device browser testing).
- [x] Fix failed native sharing with copy-link fallback; refresh curved share icon, navigation, action spacing and menu corners (five automated tests and desktop/mobile UI checks passed).

- [x] Remove Copy link from the 3-dots sheet and add Edit (caption) plus Delete with confirmation, only on the creator's own posts.
- [x] Share only the clean https://www.famousvibe.com/vibe/{postId} URL with no caption text (native payload, app links and share sheet).
- [x] Add the AI video quality check: upload scanning, flagged-video restriction, 1-5 star score and the profile AI Video Quality widget.
- [x] Make ratings AI-only: removed manual star input from reels and feed; overlays and posts now show the AI score, and the AI prompt targets 4-5 stars for good uploads.
- [x] Add tags to the upload flow (comma separated, appended as #hashtags to the caption).
- [ ] Confirm the AI flag and star score end-to-end with a real upload on a physical phone (blocked: real-device browser testing).

- [x] Make AI quality grades deterministic: good = 4 stars, excellent = 5, and unsafe = 1; inspect three upload frames.
- [x] Move the AI quality summary beside the profile picture and add separate video/profile search tabs.
- [x] Add an original-sound detail screen and preload its selected sound in the upload screen.
- [x] Add title, description, tags, and original-sound selection to the upload screen.
- [ ] Apply case-insensitive database username uniqueness and save upload cover, trim, and sound-source metadata (blocked: Lovable Cloud is paused).
- [ ] Add persisted trim-window and cover-image controls to upload (blocked: Lovable Cloud must be resumed first).
- [x] Redirect the legacy /index address to Home and verify local and published pages return 200; no 1016 was reproduced.
- [ ] Resolve any recurring Error 1016 if it returns (blocked: current preview responds 401 and the hosted backend is paused; need the exact failing URL).
