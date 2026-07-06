# Unit 01 — Project Foundation & Monorepo Setup Specification

---

# Goal

Establish the complete development foundation for EchoTask by creating a production-ready monorepo, configuring the frontend and backend applications, setting up development infrastructure, and enforcing project-wide coding standards.

At the end of this unit, the project must run locally with a working Next.js frontend, Django backend, Celery worker, Redis connection, PostgreSQL connection, API documentation, and a health endpoint that verifies system readiness.

---

# Design

## Architectural Principles

This unit establishes the structural foundation of the entire project.

The architecture must follow strict separation of concerns:

- Frontend owns presentation only.
- Backend owns business logic.
- Services own external integrations.
- Workers own asynchronous processing.
- Shared contains cross-project contracts.
- Infrastructure contains development tooling and configuration.

No application features are implemented in this unit.

Only infrastructure and project organization are created.

---

## Monorepo Structure

```
echotask/
│
├── apps/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   ├── styles/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── apps/
│   │   ├── users/
│   │   ├── meetings/
│   │   ├── tasks/
│   │   ├── insights/
│   │   └── notifications/
│   │
│   ├── services/
│   ├── workers/
│   ├── utils/
│   ├── requirements/
│   │   ├── base.txt
│   │   ├── development.txt
│   │   └── production.txt
│   ├── manage.py
│   └── pyproject.toml
│
├── shared/
│   ├── contracts/
│   └── types/
│
├── infra/
│   ├── scripts/
│   ├── nginx/
│   └── deployment/
│
├── .editorconfig
├── .gitignore
├── README.md
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

---

# Implementation

---

## 1. Initialize Monorepo

### Create

- pnpm workspace
- Turborepo configuration
- root package.json
- workspace configuration
- root README
- Git repository

Configure Turborepo pipelines for:

- build
- lint
- test
- typecheck
- dev

---

## 2. Frontend Setup

Create a Next.js 15 application using:

- App Router
- TypeScript
- Tailwind CSS
- ESLint

Configure:

- strict mode
- absolute imports
- src disabled
- app directory enabled

Create initial folders:

```
app/
components/
hooks/
lib/
services/
styles/
types/
```

The frontend should display a minimal placeholder page confirming the application is running.

---

## 3. Backend Setup

Create Django project using:

- Django
- Django REST Framework
- uv package manager

Project structure:

```
config/
apps/
services/
workers/
utils/
requirements/
```

Create empty Django apps:

- users
- meetings
- tasks
- insights
- notifications

Configure:

- environment variables
- PostgreSQL connection
- static files
- media files
- CORS
- timezone
- logging

No authentication implementation is included.

---

## 4. Python Dependency Management

Create:

```
requirements/base.txt
requirements/development.txt
requirements/production.txt
```

Rules:

- base contains shared dependencies
- development extends base
- production extends base
- no duplicated packages

---

## 5. Database Configuration

Configure PostgreSQL connection using environment variables.

No application models are created.

Successful startup must verify:

- database connection
- migration system

---

## 6. Celery Configuration

Configure:

- Celery application
- Redis broker
- task discovery
- worker startup
- logging

No production tasks are implemented.

A simple test task may be created solely to verify worker execution.

---

## 7. Redis Configuration

Configure Redis for:

- Celery broker
- Celery backend
- cache backend

Verify successful connection during development.

---

## 8. Environment Configuration

Create:

```
.env.example
```

Define variables for:

Frontend

- NEXT_PUBLIC_API_URL

Backend

- SECRET_KEY
- DEBUG
- ALLOWED_HOSTS
- DATABASE_URL
- REDIS_URL
- GEMINI_API_KEY (placeholder)
- WHISPER_MODEL (placeholder)
- MEDIA_ROOT
- STATIC_ROOT

No secrets are committed to version control.

---

## 9. API Documentation

Install and configure:

- drf-spectacular

Provide:

- OpenAPI schema
- Swagger UI
- ReDoc

Endpoints:

```
/api/schema/
/api/docs/
/api/redoc/
```

Documentation should be automatically generated from DRF.

---

## 10. Health Endpoint

Create:

```
GET /health
```

Example response:

```json
{
    "status": "ok",
    "database": "connected",
    "redis": "connected",
    "celery": "running",
    "version": "0.1.0"
}
```

The endpoint must verify:

- Django running
- PostgreSQL reachable
- Redis reachable
- Celery worker responding

---

## 11. Code Quality

Frontend

Install:

- ESLint
- Prettier

Configure:

- TypeScript strict mode
- import ordering
- formatting rules

Backend

Install:

- Ruff
- Black
- isort
- mypy
- pre-commit

Configure:

- formatting
- linting
- import sorting
- static type checking

---

## 12. Git Standards

Create:

- .gitignore
- .editorconfig
- pre-commit configuration

Pre-commit must execute:

Python

- Ruff
- Black
- isort
- mypy

Frontend

- ESLint
- Prettier

Commits failing quality checks must be rejected.

---

## 13. Logging

Configure structured logging.

Development logs should include:

- timestamp
- log level
- source module
- message

Separate loggers for:

- Django
- Celery
- application services

---

## 14. Initial Documentation

Create:

- README.md
- development setup guide

Include:

- prerequisites
- installation
- running frontend
- running backend
- running Celery
- running Redis
- running PostgreSQL

---

# Dependencies

## Frontend

- Next.js 15
- React
- TypeScript
- Tailwind CSS
- ESLint
- Prettier

---

## Backend

- Django
- Django REST Framework
- uv
- psycopg
- Celery
- Redis
- django-cors-headers
- python-dotenv
- drf-spectacular

---

## Development

- Turborepo
- pnpm
- Ruff
- Black
- isort
- mypy
- pre-commit

---

## Infrastructure

Development services required:

- PostgreSQL
- Redis

No Docker is used.

---

# Verification Checklist

## Monorepo

- [ ] pnpm workspace configured
- [ ] Turborepo recognizes all workspaces
- [ ] Repository structure matches specification

---

## Frontend

- [ ] Next.js starts successfully
- [ ] Placeholder page loads
- [ ] TypeScript compiles without errors

---

## Backend

- [ ] Django starts successfully
- [ ] PostgreSQL connection verified
- [ ] All Django apps registered

---

## Celery

- [ ] Worker starts successfully
- [ ] Redis broker connected
- [ ] Test task executes

---

## API

- [ ] `/health` returns successful system status
- [ ] `/api/schema/` available
- [ ] Swagger UI loads
- [ ] ReDoc loads

---

## Code Quality

- [ ] ESLint passes
- [ ] Prettier passes
- [ ] Ruff passes
- [ ] Black passes
- [ ] isort passes
- [ ] mypy passes

---

## Documentation

- [ ] README created
- [ ] Environment template created
- [ ] Installation instructions verified

---

## Supported Development Environment

To ensure consistency across all development machines and the university deployment environment, EchoTask must use the following technology versions.

| Component             | Version                                                 | Notes                                             |
| --------------------- | ------------------------------------------------------- | ------------------------------------------------- |
| Node.js               | **22 LTS**                                              | Standard runtime for frontend tooling             |
| pnpm                  | **10.x**                                                | Workspace and package management                  |
| Turborepo             | **2.x**                                                 | Monorepo orchestration                            |
| Python                | **3.13.x**                                              | Backend runtime                                   |
| uv                    | **Latest Stable**                                       | Python package and virtual environment management |
| Django                | **5.2 LTS**                                             | Backend framework                                 |
| Django REST Framework | **Latest compatible with Django 5.2**                   | REST API framework                                |
| PostgreSQL            | **17** *(or university-supported version if different)* | Primary database                                  |
| Redis                 | **8.x**                                                 | Cache and Celery message broker                   |
| Celery                | **5.5.x**                                               | Background task processing                        |
| Next.js               | **15.x**                                                | Frontend framework                                |
| React                 | **19.x**                                                | UI library                                        |
| TypeScript            | **5.8+**                                                | Frontend language                                 |
| Tailwind CSS          | **4.x**                                                 | Utility-first CSS framework                       |
| Radix UI              | **Latest Stable**                                       | Accessible headless UI primitives                 |
| shadcn/ui             | **Latest Stable**                                       | Reusable application components                   |
| Lucide React          | **Latest Stable**                                       | Primary icon library                              |
| ESLint                | **Latest compatible with Next.js 15**                   | JavaScript/TypeScript linting                     |
| Prettier              | **3.x**                                                 | Code formatting                                   |
| Ruff                  | **Latest Stable**                                       | Python linting                                    |
| Black                 | **Latest Stable**                                       | Python formatting                                 |
| isort                 | **Latest Stable**                                       | Python import sorting                             |
| mypy                  | **Latest Stable**                                       | Static type checking                              |
| pre-commit            | **Latest Stable**                                       | Git hook management                               |
| Nginx                 | **Latest stable distribution package**                  | Reverse proxy (production)                        |
| Gunicorn              | **23.x**                                                | WSGI application server                           |

---

## Version Management Policy

The following rules are mandatory throughout the project lifecycle:

1. Use **Long-Term Support (LTS)** releases whenever available.
2. Pin all production dependencies to explicit versions.
3. Do not upgrade major framework versions during feature development unless the upgrade is planned as a dedicated task.
4. Commit all dependency lock files (`pnpm-lock.yaml`, `uv.lock`, etc.) to version control.
5. All team members must use the versions defined in this document unless an approved update is made.
6. Verify compatibility between Django, Django REST Framework, Celery, Redis, and PostgreSQL before upgrading any backend dependency.
7. Verify compatibility between Next.js, React, TypeScript, and Tailwind CSS before upgrading any frontend dependency.
8. Test all dependency updates in the development environment before deploying to the university servers.
9. Any approved version changes must be reflected in:

   * `architecture.md`
   * `code-standards.md`
   * `README.md`
   * deployment documentation
10. The development and production environments should remain as close as possible in dependency versions to minimize environment-specific issues.


# Completion Criteria

Unit 1 is complete only when:

- The monorepo is fully initialized.
- Frontend and backend run independently.
- PostgreSQL, Redis, and Celery are operational.
- API documentation is accessible.
- The health endpoint verifies all core infrastructure.
- Code quality tooling is enforced.
- The repository structure matches the project architecture.

No application features are implemented in this unit.