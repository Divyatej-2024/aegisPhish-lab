# Aegis Phish Lab — EnPhiSim learning migration

## Source changes incorporated

This branch ports the completed defensive-learning work from EnPhiSim's merged practice-mode and maintained-toolchain changes:

- 126 fictional lessons across 21 learning modules.
- 126 synthetic case workspaces, each with read-only evidence, an independent trusted record, a defensive response and a debrief.
- Investigate → Verify → Respond → Debrief walkthroughs.
- Searchable/filterable case library, security glossary and defensive response playbook.
- Case-aware coaching with reviewed guidance and optional on-device intent classification. Model output is never rendered as security advice.
- Device-only progress and optional pseudonymous Supabase progress.
- Cloudflare Turnstile challenge before anonymous learner registration when configured.
- Curriculum, scenario, local-progress and resume validation tests in CI.

The original EnPhiSim repository remains unchanged. Aegis uses its existing Next.js/React 19 toolchain rather than replacing it with EnPhiSim's Vite toolchain.

## Learner progress continuity

The existing Supabase project is faddmostyncfcbkmxhmq in eu-west-2. Read-only inspection confirmed:

- The public enphisim_training_progress table exists with RLS enabled.
- Three existing progress rows remain present.
- lesson_id accepts values 1 through 126.
- Applied migrations include the initial training-progress migration and the 126-lesson expansion migration.
- The primary key remains (user_id, course_version, lesson_id) and correctness is database-generated.

Aegis deliberately reuses the existing EnPhiSim browser storage keys for local answers and the anonymous Supabase session. This lets the same browser session resume its existing cloud progress instead of creating a new learner identity. Aegis local storage remains device-local; local answers are not uploaded automatically.

No database migration, row update, reset, deletion or project rename is performed by this code branch. Do not apply the old EnPhiSim table-creation migration again. The database already has the expanded schema.

## Environment

Set these values for the Aegis Preview deployment only:

- NEXT_PUBLIC_SUPABASE_URL: the existing project's API URL.
- NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: a publishable key only; never use a service-role or secret key.
- NEXT_PUBLIC_TURNSTILE_SITE_KEY: the public Cloudflare Turnstile site key.

The Turnstile secret must remain in Supabase Auth configuration. Confirm CAPTCHA is enabled in Supabase Auth and that its secret matches the configured Turnstile widget before allowing cloud registration. This branch does not expose or configure the secret.

## Safety boundaries

- All lesson content uses synthetic people, organisations, records and evidence.
- No live email, SMS, voice calls, links, attachments, credential fields, recipient imports or click/open tracking.
- No live ML inference is claimed or called by the learner experience.
- Cloud persistence stores only learner ID, course version, lesson ID, selected answer index and database-generated correctness.
- The original research backend and model artifacts are not connected to the public learner path.

## Validation gate

The pull request must pass:
- pnpm --filter @aegisphish-lab/frontend test
- pnpm --filter @aegisphish-lab/frontend type-check
- pnpm --filter @aegisphish-lab/frontend build
- Existing Go backend tests and Chromium UI checks.

Preview must be tested for local progress, same-browser cloud resume, answer upsert, reset, Turnstile challenge handling and mobile accessibility. Production promotion is not part of this branch.
