# Aegis Phish Lab 2.0 — Clean Migration Plan

**Status:** Planning baseline; no production data changed.
**Target branch:** `aegis-v2/learning-first-ui`
**Base:** current `master` commit `38b4da8a7f7d55b370602c73f3a444bc775c3e05`

## Decision record

- Product direction: combined public learning platform now, with a possible commercial awareness product later.
- Learner data: retain the existing EnPhiSim Supabase database and its learner progress records; rename the Supabase project display name to `Aegis Phish Lab` only. Do not create a replacement database as part of this change.
- Existing EnPhiSim repository and Vercel project remain unchanged archive/recovery sources. The Supabase project reference and database host must remain unchanged.
- Existing Aegis repository and Vercel project are the target codebase and preview host.
- No destructive reset, production deployment, database migration, or secret rotation is authorised by this plan.

## Existing infrastructure observed

- GitHub target: `Divyatej-2024/aegisPhish-lab`, default branch `master`.
- Target baseline commit: `7878c00fca2ea551c3a49127e3e7c92288114b27`.
- Vercel target project: `aegis-phish-lab-kc5r`; current recorded production deployment is READY at commit `7878c00fca2ea551c3a49127e3e7c92288114b27`.
- EnPhiSim archive repository: `Divyatej-2024/EnPhiSim`.
- Supabase project currently named `EnPhiSim`: `faddmostyncfcbkmxhmq`, currently ACTIVE_HEALTHY; this is the approved database to retain and rename at the display-name level only.
- The existing Aegis repo is a pnpm monorepo containing Next.js and Go packages. Its README explicitly says the legacy campaign/tracking interfaces are disabled and the backend is not approved for production.

## Migration rules

1. Preserve EnPhiSim repository history, production hosting, Supabase project reference, database schema and all learner records. A name-only Supabase project rename to `Aegis Phish Lab` is approved; do not reset, migrate, archive or delete the database.
2. Keep all new work on feature branches and require pull-request review before merging to `master`.
3. Reuse the existing Supabase project `faddmostyncfcbkmxhmq`; change only its display name after using an authorized Supabase project-management action or the Supabase Dashboard. Verify the project reference, API URL, database host and existing rows remain unchanged.
4. Keep new database schema minimal: learner identity/profile reference, course/module/lesson catalogue references, progress state, assessment attempts and timestamps. Avoid collecting IP addresses, device fingerprints, real message content, contacts, or organisation employee data.
5. Use Supabase Auth and row-level ownership checks. Never expose service-role credentials to the browser.
6. Use fictional organisations, domains, identities, messages and telemetry in all learning scenarios.
7. No real campaign sending, recipient imports, tracking pixels, click/open telemetry, credential capture, malware payloads, or external target interaction.
8. Keep public learning content readable without an account where practical; require sign-in only for synchronised progress and saved assessment results.
9. Commercial organisation/tenant features are a later phase requiring a separate privacy, security, legal and abuse-risk review.
10. Do not place secrets or live environment values in Git commits, documentation, issues or chat.

## Phased execution and acceptance gates

### Phase 0 — Preserve (completed as read-only inventory)
- Record Git baseline, existing deployment and database identity.
- Create an isolated migration branch.
- Keep original services untouched.

### Phase 1 — Architecture and security assessment
- Inventory actual frontend routes, backend handlers, database models, CI workflows and deployment root.
- Compare repository documentation with implementation.
- Review authentication, authorization, CORS, rate limiting, logging, secret handling and blocked campaign/tracking routes.
- Confirm the target build from a clean checkout.

**Gate:** architecture inventory and threat model reviewed; no unresolved critical/high issue in the public learning path.

### Phase 2 — Clean learning foundation
- Make the learning experience the default product surface.
- Separate curriculum content from UI components and persistence.
- Use typed, versioned fictional scenario content.
- Provide defensive explanations, observable clues, safe decisions, feedback and remediation.
- Add clear educational-use and simulation notices.

**Gate:** no live sending/tracking or credential collection; content review passes.

### Phase 3 — Existing database continuity and hardening
- Rename the Supabase project display name to `Aegis Phish Lab` only; preserve project reference `faddmostyncfcbkmxhmq` and region `eu-west-2`.
- Confirm the existing `enphisim_training_progress` table and its learner records remain intact.
- Review and correct the anonymous-role RLS policy warning; test that authenticated user A cannot read or modify user B's records.
- Enable leaked-password protection after confirming the intended Auth configuration.
- Introduce new Aegis schema only through reviewed, additive migrations; do not drop or repurpose legacy progress columns.

**Gate:** project identity and learner rows verified after rename; RLS isolation tests pass; no destructive schema changes.

### Phase 4 — Preview and validation
- Configure only the minimum environment variables on Vercel Preview.
- Build and test frontend and backend separately.
- Test anonymous content access, account creation, session expiry, progress save/load, account deletion workflow, error handling, accessibility and mobile layouts.
- Review deployment logs and security headers.

**Gate:** all checks pass on Preview and product owner approves the experience.

### Phase 5 — Public release
- Merge the reviewed PR.
- Promote a known-good deployment.
- Verify custom domains, privacy notice, support contact, backups, monitoring and rollback.
- Keep the EnPhiSim archive intact.

**Gate:** production checklist signed off.

### Phase 6 — Commercial readiness (later)
- Tenant isolation, organisation roles, consent/contract model, retention controls, auditability, support processes, abuse prevention, security testing and legal review.
- Do not enable employee simulations or real campaign delivery as a default extension.

## Rollback

- Code: revert the Aegis release commit or promote the last known-good Aegis deployment.
- Database: use the existing project's backup/PITR capabilities before any schema change; retain the current project reference as the recovery anchor.
- Data: use additive, versioned migrations; avoid destructive schema changes until tested on a disposable environment.
- The EnPhiSim Git repository and Vercel project remain intact; the Supabase display name may be reverted without changing its project reference.

## Outstanding decisions

- Complete the name-only Supabase rename through an authorized project-management route; the currently connected Supabase actions do not expose a rename operation.
- Confirm the first-release audience and privacy notice owner.
- Confirm whether the public site will allow anonymous learning without account creation.
