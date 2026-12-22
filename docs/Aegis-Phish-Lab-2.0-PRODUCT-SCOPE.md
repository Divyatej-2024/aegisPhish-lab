# Aegis Phish Lab 2.0 — Product and Safety Boundary

## Product proposition

A public cybersecurity learning platform built around interactive, fictional investigations. It should teach people to recognise suspicious signals, interpret evidence, choose defensive actions and explain their reasoning. The architecture may later support a commercial awareness product, but the first release is an individual learning experience.

## First-release capabilities

- Public curriculum and glossary.
- Fictional, scenario-based investigations.
- Defensive decision points with explanations and remediation.
- Short knowledge checks and assessment feedback.
- Optional learner account for synchronised progress.
- Learner-owned progress history and account deletion path.
- Accessible, mobile-friendly interface.
- Content versioning and editorial review.

## Explicit exclusions

- Sending phishing emails, SMS messages or voice calls.
- Importing real recipient lists or contacts.
- Tracking real email opens, clicks, location, IP, device or browsing behaviour.
- Collecting passwords, session tokens, MFA codes or other real credentials.
- Hosting malicious payloads, credential-harvesting pages or live attack infrastructure.
- Testing external systems or real organisations.
- Employee performance scoring or covert monitoring in the initial release.

## Scenario content contract

Each lesson should contain:
1. Learning objectives.
2. Fictional context and synthetic artefacts.
3. Observable clues and evidence.
4. A sequence of safe learner decisions.
5. Explanation of why each decision is safe or unsafe.
6. Defensive response and reporting guidance.
7. Debrief and further learning.
8. Content version, author/reviewer and last-reviewed date.

## Data minimisation

- Public content should not require an account.
- Store only a random/authenticated user identifier, lesson/version identifier, progress state and assessment result where required.
- Do not collect free-text answers by default; if introduced, explain purpose and retention first.
- Do not store raw IP addresses, device fingerprints, real message bodies or third-party personal data for learning analytics.
- Define retention and account deletion before enabling persistent learner accounts.
- Keep analytics aggregate and privacy-preserving.

## Future commercial capability

Commercial features are not part of the first release. Any later organisation/tenant functionality must receive a separate design review covering tenant isolation, roles, contractual basis, controller/processor responsibilities, retention, export/deletion, audit logging, security testing and abuse prevention.
