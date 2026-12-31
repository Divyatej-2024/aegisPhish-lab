# Aegis Phish Lab

**Human Attack Surface Training Platform**

Aegis Phish Lab is an educational cybersecurity awareness portfolio project for fictional scenarios and local development. It is not a production-ready campaign or participant tracking system.

## Monorepo Structure

```text
aegis-phish-lab/
├── frontend/
│   └── app/                 # Next.js frontend package
├── backend/                 # Go Gin backend service
├── infra/                   # Docker, NGINX, and Kubernetes manifests
├── docs/                    # Architecture and deployment documentation
├── .github/                 # CI/CD workflows
├── docker-compose.yml       # Local development stack definition
├── docker-compose.prod.yml  # Production container stack definition
└── README.md                # Project overview and setup
```

## Tech Stack

### Frontend
- Next.js 15 with App Router, React 19 and TypeScript
- One stylesheet, `frontend/app/src/styles/aegis.css`, with the PipeSentinel palette
- Three.js for the 3D home page. It loads on that page only
- Progress is saved in the browser. If Supabase is set up, learners can sign in with an emailed code and carry on from any device

### Backend
- Go 1.23
- Gin framework
- GORM ORM
- PostgreSQL
- JWT authentication
- Redis-ready cache architecture
- Clean architecture layers

### Database
- PostgreSQL
- Supabase compatible
- Models for users, organizations, departments, campaigns, and tracking events

### Deployment
- Docker Compose local deployment
- Frontend deployable to Vercel
- Backend deployable to Render / Railway
- Kubernetes manifests in `infra/k8s`
- GitHub Actions CI/CD

## What learners can do

- Check a practice inbox: eight newly generated messages each time, with a level that adapts and more of whatever they miss
- Work through 126 made-up cases: inspect a report, compare it with a trusted record, decide, then review the result
- See every case by topic, and retry the ones that went wrong
- Write up a decision and copy it as a case report
- Face eight simulated attacks, three steps each, where every choice has a consequence
- Take 97 short lessons across 16 areas, including 20 kinds of phishing. Each has a question, and 90 come with made-up evidence to read
- Solve 24 CTF challenges, six of them with evidence to decode on the page
- Paste a suspicious message into the checker and see its warning signs explained, without it leaving the browser
- See progress in every part, on one page and as towers in the 3D home page

## Backend features (development scaffolding)

The front end does not use these.

- Authentication: register, login, logout
- JWT tokens with bcrypt password hashing
- Protected API routes and RBAC roles
- Organization and department management
- Fictional awareness exercises and dashboard previews
- Real campaign and tracking HTTP endpoints are deliberately disabled; no participant IP, user-agent or device data should be collected.
- Admin dashboards and campaign statistics
- Secure CORS and headers
- Rate limiting and input validation

## Local Development

### Prerequisites

- Node.js 20+
- pnpm 10+
- Go 1.23+
- Docker

### Install dependencies

```bash
pnpm install
```

### Configure environment

```bash
cp backend/.env.example backend/.env
cp frontend/app/.env.example frontend/app/.env.local
```

### Run the front end on its own

```bash
pnpm --filter @aegisphish-lab/frontend dev
```

### Turn on accounts

Accounts are optional. Without these steps the site works the same, and progress stays in the browser.

1. Create a project at supabase.com. In the SQL editor, run the files in `supabase/migrations` in order.
2. Set up your own SMTP provider in Supabase. Its built-in email only reaches members of your own Supabase team.
3. Under Authentication, open the email templates. In both "Confirm signup" and "Magic Link", show the code by adding `{{ .Token }}`. New free projects can only edit these after step 2.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in your host's settings, then deploy again. Never use the secret or service role key here.
5. Optional: turn on Turnstile CAPTCHA in Supabase, and set `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.

Before opening sign-up to the public, finish the unfilled parts of the privacy notice.

### Start local stack

```bash
docker-compose up -d
```

### Access services

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080/api`

## Backend API Endpoints

Campaign and tracking paths below are legacy interfaces deliberately blocked with HTTP 403 in the educational lab. Do not connect real recipients or production participant data. Other backend features are development scaffolding and require independent security review before external exposure.

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/users`
- `GET /api/users/:id`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`
- `GET /api/organizations`
- `POST /api/organizations`
- `GET /api/organizations/:id`
- `GET /api/organizations/:id/departments`
- `POST /api/organizations/:id/departments`
- `GET /api/campaigns`
- `POST /api/campaigns`
- `GET /api/campaigns/:id`
- `PUT /api/campaigns/:id`
- `DELETE /api/campaigns/:id`
- `GET /api/campaigns/:id/stats`
- `POST /api/tracking`
- `GET /api/dashboard/overview`

## Deployment

- Local: `docker-compose up -d`
- Developer Docker stack: `infra/docker/docker-compose.dev.yml`
- Kubernetes: manifests under `infra/k8s`
- CI: `.github/workflows/ci.yml`
- Deploy: `.github/workflows/deploy.yml`

## Documentation

- `docs/ARCHITECTURE.md`
- `docs/DEPLOYMENT.md`

## Notes

Use only synthetic data in an isolated development environment. The legacy backend is not approved for production or real campaigns; automatic external deployments are disabled. CI validates the build and the HTTP campaign/tracking policy.
