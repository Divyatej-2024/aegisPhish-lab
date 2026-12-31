# Aegis Phish Lab — phased delivery and current blockers

Updated 2026-12-04. Evidence is from repository source inspection, not successful runtime tests.

## Phase 0 — Repository and build baseline (BLOCKED / unverified)
- [x] Repository and core stack identified: Next.js, Go/Gin, PostgreSQL.
- [x] CI file exists with master/production triggers.
- [ ] Verify GitHub Actions run status and resolve any failing jobs.
- [ ] Resolve package manager strategy: CI uses npm ci in frontend/app, while README specifies pnpm workspace. Confirm committed lockfiles and choose a reproducible install.
- [ ] Run frontend build/typecheck and backend tests; no successful execution verified in this work.
Exit: reproducible green builds and tests on PR.

## Phase 1 — First awareness exercise (PROTOTYPE CODE)
- [x] Synthetic phishing decision page at /scenario-studio.
- [x] Immediate explanations, indicator reveal and restart.
- [ ] Add automated UI tests and keyboard/accessibility review.
- [ ] Add authenticated, tenant-scoped learner progress API.
Exit: exercised in CI, persisted per learner, access controls verified.

## Phase 2 — Browser Investigation Room (STATIC PROTOTYPE CODE)
- [x] /browser-investigation route with message, illustrative network and header tabs, one graded question.
- [x] Homepage navigation.
- [ ] Create localhost-only fixture service with known CSP, referrer, MIME and cookie headers.
- [ ] Run Chromium using Playwright against that fixture in CI.
- [ ] Replace illustrative network evidence with explicitly labelled, isolated fixture observations.
- [ ] Add mobile, keyboard and screen-reader checks.
Exit: real local Chromium checks pass in CI without remote URL input.

## Phase 3 — Defensive SOC emulator (NOT STARTED)
- [ ] Synthetic alerts, log timeline, analyst notes and deterministic scoring.
- [ ] Map exercises to defensive skills and incident response concepts.
Exit: complete one reproducible synthetic case.

## Phase 4 — Adaptive coach and skills passport (NOT STARTED)
- [ ] Deterministic competency rubric and learner history.
- [ ] Optional explainable AI grounded in approved lesson material with human review.
Exit: no ungrounded verdicts; privacy and tenant isolation tested.

## Phase 5 — Deployment and release (NOT VERIFIED)
- [ ] Integration tests, RBAC, organisation isolation, data minimisation and retention review.
- [ ] Docker smoke test, production environment configuration and monitoring.
- [ ] Deploy staging, verify workflows and document rollback.
Exit: documented and reproducible end-to-end release.

## Immediate critical path
1. Check CI and package manager/lockfile consistency.
2. Validate both new routes compile and render.
3. Add Playwright Chromium localhost fixture and tests.
4. Connect progress only after tenant isolation and auth tests.
5. Merge PR after successful checks and review.

## Scope boundaries
No external impersonation, credential collection, arbitrary remote browsing, or tracking real browsing histories. Synthetic identities and local fixtures only.
