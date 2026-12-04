# Aegis Phish Lab — Next-generation defensive training product specification

Status: proposed design; not a claim of implemented functionality.

## Product direction
A privacy-first, multi-tenant cybersecurity learning platform that connects consent-based phishing awareness with hands-on defensive investigation. Originality is in the combined learning journey and measurable skill progression, not a claim that every individual feature is unprecedented.

## Core learning loop
1. Learner receives a synthetic message in a sandbox or an explicitly authorised organisational exercise.
2. Learner identifies suspicious indicators and chooses a safe response.
3. The platform explains the indicators and maps them to defensive controls.
4. Learner opens a local Chromium fixture to inspect benign headers, origins, cookies, and browser protections.
5. Learner investigates a synthetic SOC alert, records evidence, and chooses containment/reporting steps.
6. An adaptive coach recommends the next exercise from demonstrated skills, explaining why.
7. A trainer sees aggregated, privacy-conscious progress and can assign follow-up modules.

## Distinctive modules
- **Scenario Studio:** branching, synthetic email/chat/QR-themed awareness stories with safe dummy destinations; no real credential collection.
- **Browser Defence Emulator:** localhost Chromium/Playwright fixtures for CSP, cookie attributes, same-origin policy, permission prompts, and DevTools.
- **SOC Investigation Room:** synthetic alert timeline, benign log samples, evidence notebook, MITRE ATT&CK learning references, and analyst decision feedback.
- **Explainable AI Coach:** answers grounded in approved lesson content, labels uncertainty, never asserts a sample is definitively safe, and cannot execute arbitrary URLs or code.
- **Skills Passport:** observable competencies, repeatable assessments, progress exports, and trainer review.
- **Organisation Console:** tenant-scoped roles, consent records, exercise approvals, aggregated metrics, audit logs, and retention controls.

## MVP acceptance criteria
- Existing Next.js and Go builds and tests pass in CI on master.
- Login, logout, RBAC, and tenant isolation pass automated integration tests.
- One complete synthetic phishing-awareness scenario can be completed without sending email or accepting passwords.
- One Chromium local-fixture exercise runs in Playwright CI.
- One synthetic SOC case records an investigation and gives deterministic feedback.
- Progress is stored per learner with tenant-scoped access; trainers see only authorised aggregate metrics.
- Accessibility keyboard flows and mobile viewport tests pass.
- Docker local setup and deployment steps are reproducible with documented environment variables.

## Privacy and safety requirements
Only consent-based exercises. No credential harvesting, external impersonation, arbitrary remote browsing, tracking of real browsing histories, or hidden collection of tokens. Prefer synthetic identities and minimal telemetry. Apply explicit retention periods, auditability, and access controls.

## Implementation order
1. Stabilise CI and dependency management; verify actual build results.
2. Create lesson/scenario schema and deterministic training fixture.
3. Build scenario UI and progress API with tenant isolation tests.
4. Add local Chromium/Playwright fixture.
5. Add synthetic SOC emulator.
6. Add explainable coach after deterministic scoring works.
7. Perform security, privacy, accessibility, and deployment reviews.

## Architecture decision
Preserve the existing Next.js frontend, Go/Gin API and PostgreSQL database. Use existing admin/trainer/employee roles until a deliberate migration is tested. Do not introduce a second production frontend without an explicit architecture decision.
