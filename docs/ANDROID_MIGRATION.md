# Android-first Aegis Phish Lab — migration plan

Status: native Android scaffold and offline training prototype committed; Android build, device testing and signed AAB are NOT verified.

## Product decisions
- Native Kotlin Android application is the learner-facing product.
- Existing Next.js/Go code remains as reference and possible future administration/API infrastructure; no longer assume the web UI is the primary delivery target.
- Android App Bundle (.aab) is the intended release artifact. An AAB is a publishing format, not the directly installed APK.
- Local training uses synthetic content. Do not collect credentials or browse arbitrary remote URLs.
- Chromium Playwright remains an isolated test/fixture environment, not an embedded Chromium engine in Android. Android browser investigations can use bundled evidence first; any later WebView-based fixtures need isolation and security review.

## Verified current progress
- Android Gradle configuration, manifest, and MainActivity Kotlin source have been added.
- Home, fictional phishing scenario, scoring and defensive header lesson are implemented in source.
- No Gradle wrapper, Android build run, device smoke test, backend connection, production signing or release AAB is verified.

## Release phases and gates
1. **Build foundation:** install Android SDK/JDK 17, provide Gradle wrapper, build debug APK and release AAB in CI. Gate: reproducible green builds.
2. **Product UX:** adopt Compose/Material 3, navigation, accessible layouts, theme and multilingual resources. Gate: instrumented accessibility and device tests.
3. **Offline learning:** scenario catalogue, browser evidence exercises, synthetic SOC cases, deterministic scoring, local progress using Room. Gate: full offline journey.
4. **Authenticated sync:** optional Go API, scoped learner records, secure token storage, offline conflict handling. Gate: RBAC and tenant isolation tests.
5. **Real-time:** opt-in lesson updates, trainer-assigned activities and progress synchronisation. Gate: latency, reconnection, privacy and security tests.
6. **Quality and release:** threat modelling, data minimisation, Play policy/privacy review, signing, Play Console internal test, crash monitoring, staged release. Gate: signed AAB, installation verification, release checklist.

## Competitive differentiation hypotheses
- One mobile journey connects awareness decisions to browser-evidence interpretation and synthetic SOC incident handling.
- Offline-first, evidence-based skills passport with explainable scoring and reproducible cases.
- Privacy-first simulation with no credential collection and no unsolicited targeting.
These are hypotheses, not verified worldwide exclusivity claims. Compare feature coverage and conduct trademark/IP review before marketing originality.

## Current blockers
No verified Android build, no signed AAB, no end-to-end tests, no working backend sync and no production real-time services. Do not describe the scaffold as a finished app.
