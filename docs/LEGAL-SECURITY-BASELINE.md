# Aegis Phish Lab — legal and security baseline

**Review date:** 22 December 2026  
**Status:** Draft implementation baseline; not legal advice, certification or proof of compliance.

## Public policy routes
- /legal — policy index
- /terms — Terms of Use
- /privacy — Privacy Notice
- /copyright — Copyright & Licensing
- /acceptable-use — Acceptable Use & Safety
- /security — Security & Vulnerability Reporting

## Legal review required before public commercial operation
1. Identify the legal operator/controller, service address and monitored privacy/security contacts.
2. Confirm intended audience and minimum age; implement age-appropriate design and any required parental/institutional controls.
3. Map all data flows: Supabase Auth and database, Vercel hosting/logging, Turnstile, browser storage, analytics, cookies, support channels, backups and subprocessors.
4. Determine UK GDPR / Data Protection Act 2018 lawful bases, privacy information, retention schedule, data-subject request process, processor agreements and international transfer safeguards.
5. Review PECR/ePrivacy requirements for cookies and local storage, marketing and communications where applicable.
6. Complete a DPIA where processing is likely to result in high risk; document security and breach response.
7. Confirm copyright ownership and contribution chain. Root LICENSE currently states MIT and attributes copyright to “Aegis Phish Lab Contributors” (2024). Do not change that attribution without evidence.
8. Keep the MIT licence limited to files covered by it. Maintain third-party notices and per-asset licences. Clarify whether original learning content is separately licensed.
9. Have a UK solicitor review Terms, privacy and liability wording before relying on it.

## Implemented in this change
- Global baseline response headers in Next.js: nosniff, frame denial, Referrer-Policy, Permissions-Policy, COOP, DNS prefetch off, HSTS, powered-by header disabled.
- Legal policy pages and links.
- robots.txt metadata route excludes common private routes from compliant crawlers.
- No database migration or learner-data mutation.

## Not claimed / still required
- No Content-Security-Policy is asserted here; deploy CSP only after auditing scripts, styles, Turnstile, Supabase and PWA requirements.
- No claim of penetration testing, SOC 2, ISO 27001, GDPR certification, full WCAG conformance or legal compliance.
- Verify actual Vercel deployment headers, Supabase RLS and auth configuration, secret scopes, CAPTCHA enforcement, log retention, backups and incident response.
- Enable Supabase leaked-password protection through an authorised administrator if supported; previous security review found it disabled.
- Configure GitHub private vulnerability reporting if the repository supports it.
- Test routes, accessibility, mobile layout, metadata and security headers in Preview before merging.
