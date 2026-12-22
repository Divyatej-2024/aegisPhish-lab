# Aegis independent interface and mobile release

## Product direction
Aegis Phish Lab is a separate product identity. The interface uses a warm paper canvas, graphite typography, violet primary actions and amber evidence accents. It does not reuse EnPhiSim layouts or theme tokens. Shared learning concepts and the defensive lesson catalogue remain portable; product styling and navigation remain Aegis-owned.

## Supported experiences
- Desktop: full learner academy, administration surfaces and reporting layouts.
- Tablet: adaptive two-column layouts and collapsible course navigation.
- Mobile: single-column, touch-sized controls, wrapped navigation and compact lesson grids.
- Installable web app: web app manifest, standalone display mode, app icon and service worker shell caching.

## Offline and privacy boundaries
The service worker caches only same-origin navigation shell pages and static Next.js assets. It does not cache API, authentication, Supabase REST or learner progress responses. Offline mode is a best-effort shell experience; cloud sync still requires connectivity. Learner answers remain in their selected storage mode.

## Release checks still required
1. Run the frontend production build, type check and Vitest suite.
2. Verify install prompts and standalone behavior on Android Chrome and iOS Safari.
3. Verify responsive layouts at narrow mobile, tablet and desktop widths.
4. Review the anonymous learner-session model. The inspected policies target the authenticated role and constrain reads, updates and deletes with auth.uid() = user_id; the Supabase advisor warning is raised because anonymous sign-in is enabled, not because the inspected policies grant the anon database role unrestricted access. Decide whether anonymous learner creation is acceptable for this release.
5. Enable leaked-password protection if password-based accounts are enabled.
6. Confirm the Vercel SSO protection configuration before calling the public production URL publicly accessible.

## Safety scope
Aegis is a defensive educational environment using synthetic scenarios. Do not enable real-recipient campaigns, credential collection, tracking pixels, click tracking or participant profiling.
