# Architecture rules
- Scope acquisition-screen theme overrides to `.healthtech` in global CSS, so presentation changes do not alter the internal app theme.
- Keep the existing guest-trial and authentication logic unchanged when redesigning acquisition screens; presentation must not reset trial eligibility.
- Render the expired guest offer into `document.body` with a portal so sticky ancestors and first-visit dialogs cannot intercept its controls.
- Keep guest onboarding as a dismissible dialog keyed to the existing trial start; never reset eligibility or replace the feature ring.
- Keep first-care educational content in a separate additive component with source links; never calculate or prescribe pediatric medication doses.
- Load optional hospital photos only on demand from the exact Wikipedia reference in the facility data; media failures must never block location search or routes, and satellite imagery must not be labeled live.
- Pix orders: price checks live in the `pix_orders` insert policy and keys are issued only by `admin_approve_pix_order`; never let clients set status or keys, so receipts cannot self-approve.
- Pix checkout validates customer contact before locally generating the static BR Code; generation animation must not imply bank confirmation, and receipt submission preserves manual admin approval.
