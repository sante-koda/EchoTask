
# Development Architecture — EchoTask

## 1. Purpose

This document defines the **development environment architecture** for EchoTask. It explains how the system behaves during local development before deployment to university servers.

This ensures that development behavior mirrors production as closely as possible while remaining lightweight and easy to run locally.

---

## 2. Overview

In development, EchoTask uses the same core architecture as production:

- Django backend
- Next.js 14 frontend
- Celery background workers
- Redis queue
- PostgreSQL database

However, infrastructure components such as file storage and server deployment are simplified for local execution.

---

## 3. Development File Storage Model

During development, all file storage is handled locally using Django’s built-in media system.

### Storage Location

```

/backend/media/

```

### Structure

```

media/
meetings/
audio/
meeting_<id>.wav
exports/
summary_<id>.pdf

````

---

### Django Configuration

```python id="devmedia"
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"
````

---

### Behavior

* All uploaded audio files are saved locally
* File paths are stored in PostgreSQL
* Celery workers read files directly from local disk
* No external storage services are used
* File structure mirrors production filesystem exactly

---

## 4. Comparison: Development vs Production

| Component    | Development Setup      | Production Setup (University Server) |
| ------------ | ---------------------- | ------------------------------------ |
| File Storage | Local `/media/` folder | Server filesystem storage            |
| Backend      | Django runserver       | Gunicorn + Nginx                     |
| Queue System | Redis (local)          | Redis (server)                       |
| Workers      | Celery local workers   | Celery on server                     |
| Database     | Local PostgreSQL       | Server PostgreSQL                    |
| Frontend     | Next.js dev server     | Built static + served via Nginx      |

---

## 5. Development Workflow

### Step-by-step pipeline

```
Next.js Upload
    ↓
Django API (localhost)
    ↓
File saved to /media/
    ↓
Database stores file path
    ↓
Celery worker picks task
    ↓
Whisper processes audio
    ↓
Gemini processes transcript
    ↓
Results stored in PostgreSQL
```

---

## 6. Key Rules (Development Constraints)

1. Development storage must mirror production structure exactly
2. No production services are required during development
3. File paths must remain valid when migrated to server environment
4. Audio files must never be stored in the database
5. Celery must process files from disk only (no in-memory audio passing)

---

## 7. Design Philosophy

The development environment is intentionally designed to be:

* **production-aligned** (same logic, same flow)
* **lightweight** (no external infrastructure dependencies)
* **deterministic** (same file structure as server)
* **migration-safe** (no rewrite needed for deployment)

---

## 8. Summary

The development architecture ensures that EchoTask behaves identically in logic to production while simplifying infrastructure dependencies.

This allows developers to build, test, and validate the full AI pipeline locally before deploying to university servers without architectural changes.

```

---

If you want next, the most useful upgrade would be:

👉 **:contentReference[oaicite:0]{index=0}**  
or  
👉 **:contentReference[oaicite:1]{index=1}**
```
