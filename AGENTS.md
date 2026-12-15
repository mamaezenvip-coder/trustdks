# Architecture rules
- Keep installation help on `/instalar` with manifest-only support and click-only browser prompts; render the iPhone Safari guide as source-drawn SVG diagrams with semantic tokens, so labels stay sharp and private reference screenshots never ship.
- Google welcome sends use the verified caller's Google identity, a fixed PDF/template and a user-ID idempotency key; never accept a recipient from the browser or block sign-in on email failure.
- Build the shared welcome PDF with `scripts/create-welcome-guide.py`; keep source-linked educational content without child-data forms, medication doses or rigid sleep schedules.
- Scope acquisition-screen theme overrides to `.healthtech` in global CSS, so presentation changes do not alter the internal app theme.
- Keep the existing guest-trial and authentication logic unchanged when redesigning acquisition screens; presentation must not reset trial eligibility.
- Render the expired guest offer into `document.body` with a portal so sticky ancestors and first-visit dialogs cannot intercept its controls.
- Keep guest onboarding as a dismissible dialog keyed to the existing trial start; never reset eligibility or replace the feature ring.
- Keep first-care educational content in a separate additive component with source links; never calculate or prescribe pediatric medication doses.
- Load optional hospital photos only on demand from the exact Wikipedia reference in the facility data; media failures must never block location search or routes, and satellite imagery must not be labeled live.
- Pix orders: price checks live in the `pix_orders` insert policy and keys are issued only by `admin_approve_pix_order`; never let clients set status or keys, so receipts cannot self-approve.
- Pix checkout validates customer contact before locally generating the static BR Code; generation animation must not imply bank confirmation, and receipt submission preserves manual admin approval.
- Funnel tracking logs only an anonymous random visitor id and device model to `funnel_events` (insert-only for clients, admin-only reads); never store names, phones or location there.
- Admin device list (`admin_devices`) is a visibility alert, not the access control; `/admin` access stays enforced by the admin role and RLS.
- Use BackgroundAudioService's single audio element for local playback and the best-effort YouTube companion; stop the previous owner before switching sources to avoid ghost audio.
- Keep the resolved local queue and ended transitions in PersistentAudioPlayer, outside React; media handlers select real adjacent tracks and playback state follows player events, not keep-alive timers.
- Never describe Media Session, silent audio or screen wake locks as a guarantee of YouTube background playback; native mobile battery and browser restrictions still require real-device checks.
- Publish YouTube metadata and control handlers synchronously on track selection; only player events confirm playing, so a pending iframe does not leave stale controls or fake playback.

- Keep the six YouTube library tracks in the upper music card; do not render the rejected built-in rain/brown-noise card or imply that layout changes convert YouTube into native audio.
