# Architecture rules
- Scope acquisition-screen theme overrides to `.healthtech` in global CSS, so presentation changes do not alter the internal app theme.
- Keep the existing guest-trial and authentication logic unchanged when redesigning acquisition screens; presentation must not reset trial eligibility.
- Render the expired guest offer into `document.body` with a portal so sticky ancestors and first-visit dialogs cannot intercept its controls.
