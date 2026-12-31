# Changelog

All notable changes to Aegis Phish Lab will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.0.0] - 2026-12-31

Brings back the parts of the first version that 2.0 left out, now running entirely in the browser, and gives the whole site a 3D design.

### Added
- Simulations: eight attacks told in three steps, from the original simulations and labs. Each choice has a consequence.
- Checker: paste a message to see its warning signs explained. It replaces the old server analyser, and nothing leaves the browser.
- Six CTF challenges with evidence to decode, and a decoder on the page.
- The 20 kinds of phishing from the original menu, as short lessons.
- A progress page covering every part of the lab, with a summary to copy.
- A 3D deck on the home page. Towers light up with progress, and messages reach the shield or break on it. It can be paused, stays still for people who prefer less motion, and falls back to plain links without WebGL.
- Seventy new lessons. With the cryptography course, the 15 original curriculum areas now have real lessons from foundation to expert, each with a question that marks itself.
- Made-up evidence to read in every new lesson, such as logs, access lists and firewall rules.
- Finished lessons are saved in the browser, or in the account when signed in. This includes the cryptography course, which did not save before.

### Changed
- Panels, buttons and the case board have visible depth. Headings use Oxanium.
- The curriculum page shows progress for each area and searches the lesson text.

### Removed
- The 75 study outlines, which repeated the same wording for every area.

### Database
- Nothing to run. Finished lessons and simulations are kept in the same list as CTF flags.

## [2.1.0] - 2026-12-24

### Added
- Practice inbox: eight generated messages arrive each round, some genuine and some tricks. The level adapts, and clues a learner misses come up more often.
- Accounts: sign in with an emailed code to keep cases, inbox level and CTF flags across devices. Learners can clear their progress or delete their account.
- Movement when messages arrive, answers are marked and progress changes. It is off for people who ask their device for less motion.

### Changed
- Anonymous online saving is replaced by email sign-in. Anyone already using it keeps their progress, and it is now opened automatically.
- Progress in the browser moves into the account at sign-in, so it is not left for the next person on a shared computer.
- Clearing progress asks on the page instead of in a browser pop-up.

### Database
- Run `supabase/migrations/202612240001_aegis_accounts.sql` before turning accounts on.

## [2.0.0] - 2026-12-23

Front end only. The backends are unchanged.

### Added
- Progress board showing all 126 cases by topic, with a retry button for risky answers.
- Side-by-side view of the report and the trusted record in every case.
- Case reports to copy, with the learner's own reasoning.
- A playable case on the home page, links to individual cases, and dark mode.
- Browser tests for layout, text contrast on every page, and the main journeys.

### Fixed
- The home page headline was dark text on a dark background.
- A wrong CTF or cryptography answer showed the solution straight away.
- Correct answers with a full stop or hyphen were marked wrong in the cryptography course.
- The question for each case was never shown on the decision step.
- Two files whose names differed only by a capital letter, which could break the build on Windows.
- The test for damaged saved data checked the wrong storage key, so it proved nothing.

### Changed
- New design shared with PipeSentinel. One stylesheet replaces six, plus Tailwind.
- The curriculum page now says plainly that its entries are outlines, not lessons.

### Removed
- Sign-in, registration and the placeholder dashboard. They asked for a password, but nothing in the app used the account. The old addresses lead to the cases page.
- Unused packages: Tailwind, Framer Motion, Recharts, Axios, Zustand and React Query.

Saved case answers and CTF progress carry over.

## [1.0.0] - 2024-05-20

### Added
- ✨ Initial production release
- 🔐 JWT-based authentication system
- 📧 Campaign management (create, edit, delete, schedule)
- 📊 Real-time analytics and dashboard
- 📈 Interactive charts with Recharts
- 👥 User management with RBAC
- 🎯 Email template builder
- 📱 Responsive mobile design
- 🌙 Dark mode by default
- 🔒 Password hashing with bcrypt
- 🛡️ CORS protection
- ⚡ Rate limiting
- 🐳 Docker & Docker Compose support
- 🚀 CI/CD with GitHub Actions and CircleCI
- 📚 Comprehensive documentation
- 🧪 Unit tests for backend
- 🎨 Glassmorphism UI components
- 🎬 Framer Motion animations

### Backend Features
- Golang with Gin framework
- PostgreSQL database with GORM ORM
- RESTful API endpoints
- JWT middleware for authentication
- Role-based access control
- Campaign tracking and analytics
- Email integration ready

### Frontend Features
- Next.js 15 with App Router
- TypeScript for type safety
- TailwindCSS for styling
- React Query for data fetching
- Zustand for state management
- Recharts for data visualization
- Responsive design
- Dark mode support
- Loading skeletons and animations

### Deployment
- Vercel ready for frontend
- Render/Railway ready for backend
- Supabase PostgreSQL compatible
- Docker multi-stage builds
- Production-ready configurations

## [0.9.0] - 2024-05-01

### Added (Pre-release)
- Initial project structure
- Basic authentication
- Campaign model and database schema
- API endpoint scaffolding
- Frontend component library
- Development environment setup

## Unreleased

### Planned
- Mobile app (React Native)
- Advanced ML detection
- Webhook integrations
- GraphQL API layer
- Kubernetes manifests
- SOC 2 compliance
- Custom branding
- Multi-language support
- API rate limiting UI
- Advanced reporting

---

[1.0.0]: https://github.com/aegisphish/lab/releases/tag/v1.0.0
[0.9.0]: https://github.com/aegisphish/lab/releases/tag/v0.9.0
