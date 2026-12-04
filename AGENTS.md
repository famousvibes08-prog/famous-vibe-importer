<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Centralize reel URL generation and use native device sharing with clipboard fallback, because simulated app pickers cannot enumerate installed apps.
- Keep shared Reels icon geometry in a reusable browser-safe icon module, because feed and player share buttons should stay visually consistent.
- Use a full-ID public reel route alongside legacy short links, because shared URLs must identify the exact reel without prefix collisions.
- Keep browser video exports at source dimensions with explicit re-encoding disclosure and original-file fallback, because appending an end card requires encoding and browser support varies.
- Store ephemeral social content with an explicit expiry timestamp and filter it in both access rules and reads, because Stories must disappear after 24 hours.
- Run upload AI quality checks through `src/lib/quality.server.ts` with the shared gateway helpers in `lovable-ai.server.ts`, importing the module only inside server-function handlers, because gateway code and the API key must stay out of the client bundle.
- Capture upload preview frames in the browser (`src/lib/quality.ts`) and send them as base64 image data URLs, because server-side video decoding is unavailable.
- Keep reused-sound screens public and pass the source reel into authenticated creation, because remix attribution must stay connected to its original creator.
- Keep AI quality-band-to-star conversion in a pure tested helper, because good and excellent model verdicts must map consistently to four or five stars.
- Keep profile discovery and username availability in auth-optional server functions, because public discovery must respect the existing row access rules.
