# EchoTask

AI-powered meeting management platform.

## Prerequisites

- Node.js 22 LTS
- pnpm 10.x
- Python 3.13.x
- uv (latest stable)
- PostgreSQL 17
- Redis 8.x

## Installation

### 1. Clone and install frontend dependencies

```bash
pnpm install
```

### 2. Set up backend

```bash
cd apps/backend
uv sync
```

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your local configuration.

### 4. Set up the database

```bash
cd apps/backend
.venv/bin/python manage.py migrate
```

### 5. Run the application

**Frontend:**

```bash
pnpm --filter frontend dev
```

**Backend:**

```bash
cd apps/backend
.venv/bin/python manage.py runserver
```

**Celery worker:**

```bash
cd apps/backend
.venv/bin/python -m celery -A config worker -l info
```

**Redis** and **PostgreSQL** must be running locally.

## Project Structure

```
echotask/
  apps/
    frontend/    — Next.js 15 application
    backend/     — Django 5.2 + DRF application
  shared/        — Cross-project contracts and types
  infra/         — Development tooling and deployment
```

## API Documentation

- Swagger UI: http://localhost:8000/api/docs/
- ReDoc: http://localhost:8000/api/redoc/
- OpenAPI Schema: http://localhost:8000/api/schema/
- Health Check: http://localhost:8000/health
