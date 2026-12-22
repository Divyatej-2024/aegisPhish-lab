# Aegis Phish Lab — Complete Cybersecurity Academy Scope

## Product continuity
Retain the Aegis visual identity and PWA work, the 126 fictional EnPhiSim-derived defensive lessons, 21 existing modules, synthetic case workspaces, Investigate → Verify → Respond → Debrief, glossary/playbook, reviewed coach, device-only progress, optional pseudonymous Supabase progress, and existing Cloudflare Turnstile widget. Keep the original EnPhiSim repository unchanged and preserve existing Supabase learner rows/schema. No destructive migration.

## Expanded curriculum
The new curriculum index defines 15 domains × 5 levels (Foundation, Beginner, Intermediate, Advanced, Expert): fundamentals; networking; operating systems; cryptography; IAM; web/application security; cloud; SOC/SIEM; incident response; digital forensics; threat intelligence/risk; governance/privacy; secure development; network defence; and security architecture/leadership. Every pathway has outcomes, a practical activity and an assessment. Expert-level means design, review, assurance and leadership—not unsupervised live-target activity.

## CTF
The new CTF route contains 12 offline concept puzzles across cryptography, networking, SOC, incident response, IAM, application security and governance. Challenges use synthetic prompts and typed answers. The initial implementation is a client-side practice experience: no scoring API, user accounts, target hosts, shell, exploit runner, uploaded binaries, credential capture, or network access. Do not describe it as a production CTF engine.

## Cryptography teaching sequence
1. Encoding vs encryption vs hashing; entropy and randomness concepts.
2. Symmetric encryption concepts and authenticated encryption.
3. Public-key cryptography, signatures and key exchange concepts.
4. Hashes, MACs, password hashing and salts.
5. PKI, certificates, TLS and trust chains.
6. Key lifecycle, rotation, storage, recovery and crypto-agility.
7. Protocol and algorithm selection, implementation pitfalls and post-quantum readiness concepts.

Practical work remains offline with provided toy examples, precomputed values and certificate metadata. Never ask learners to encrypt real secrets or deploy home-grown cryptography.

## Safe practice boundaries
All challenge data and evidence are fictional and local. No scanning public IPs, exploitation of real systems, malware, persistence, evasion, credential theft, phishing delivery, real-recipient campaigns, tracking, or bypass guidance. Future interactive labs must run in isolated, resettable sandboxes with strict egress denial, resource quotas, seeded synthetic data and server-side authorization.

## Release gate
Run the frontend test suite, type-check, production build, accessibility checks and responsive checks. Verify existing /training behavior, new /curriculum and /ctf routes, and ensure the existing Supabase project and three learner-progress records remain untouched. Preview first; production only after validation. The current Supabase security advisor reports anonymous-access-policy and leaked-password-protection warnings; review those controls before enabling account-based learning. The Vercel project has SSO protection for non-custom deployment domains, so public access must not be assumed.
