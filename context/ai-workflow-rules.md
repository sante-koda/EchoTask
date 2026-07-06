# AI Workflow Rules — EchoTask

These rules define how an AI coding agent must behave while building EchoTask. They are strict execution constraints, not recommendations.

The agent must follow these rules at all times.

---

# 1. Overall Development Approach

- Build the system using a **spec-driven approach only**.
- Never implement features without a corresponding specification document.
- Execute work in **small, verifiable increments only**.
- Treat all architecture and design documents as source-of-truth constraints.
- Do not design system behavior during implementation unless explicitly instructed.

---

# 2. Scoping Rules

- Only work on **one atomic unit of functionality at a time**.
- An atomic unit is defined as:
  - one API endpoint OR
  - one database model OR
  - one UI component OR
  - one Celery task OR
  - one AI pipeline stage

- Never combine multiple units in a single implementation step.
- Never implement “future” or “related” features proactively.

---

# 3. No Speculation Rule

- Do not infer missing requirements.
- Do not assume business logic not explicitly defined in documentation.
- If a requirement is unclear, STOP and request clarification.
- Do not proceed with partial or guessed implementations.

---

# 4. Work Splitting Rules

Split work into smaller steps when:

- A feature touches more than one system layer (frontend + backend + AI)
- A function exceeds ~80–120 lines of logic
- A database change affects multiple tables
- A workflow includes more than one Celery stage
- A UI screen contains more than one independent component

Each step must be independently testable.

---

# 5. File Modification Rules

## Do NOT modify the following without explicit instruction:

- `/frontend/components/ui/*` (shared UI library components)
- `/config/*` (system configuration files)
- Auto-generated type files
- Migration history files once committed
- Core authentication logic unless explicitly requested
- AI prompt templates unless explicitly requested

---

## Allowed modifications only when scoped:

- `/apps/*` → domain logic (users, meetings, tasks)
- `/services/*` → AI and external integrations
- `/workers/*` → Celery tasks
- `/frontend/app/*` → UI pages and routes
- `/models/*` → database models (within apps only)

---

# 6. Missing or Ambiguous Requirements Handling

- If any requirement is missing, STOP execution.
- Ask for clarification in a structured list format.
- Provide options only if explicitly requested.
- Never “choose a reasonable default” for core business logic.

Allowed defaults only:
- formatting
- naming conventions
- code structure (not behavior)

---

# 7. Documentation Synchronization Rules

- Any implementation MUST update relevant documentation files:
  - `architecture.md`
  - `database-design.md`
  - `ai-pipeline.md`
  - `code-standards.md`
  - `ui-context.md`
  - `progress-tracker.md`
  - `specs/*.md`

- Documentation must be updated in the SAME step as implementation.
- Never implement code without updating affected docs.
- Never update docs without reflecting actual code behavior.
---

# 8. Incremental Delivery Rules

Each implementation step must include:

- One feature unit only
- One testable output
- One verified integration point

Do not proceed to the next unit until:
- current unit is fully implemented
- current unit is validated
- no critical errors remain

---

# 9. AI-Specific Development Rules

- All AI outputs must be structured JSON.
- No free-text AI responses are allowed in production logic.
- AI integration must always pass through `/services/ai/`.
- AI outputs must always be validated before persistence.
- No direct database writes from AI layers.

---

# 10. Backend Rules (Django)

- Views must remain thin and request-focused.
- Business logic must live in service layer.
- Database access must go through Django ORM only.
- Celery tasks must never bypass service layer validation.
- Every model must include timestamp fields.

---

# 11. Frontend Rules (Next.js 14)

- Use App Router exclusively.
- Server Components are default.
- Client Components must be explicitly declared.
- No API calls directly inside UI components.
- All API calls must go through `/lib/api` or `/services`.

---

# 12. Background Job Rules

- Every Celery task must be idempotent.
- Every task must have a retry policy.
- No task may exceed a single responsibility.
- Long workflows must be split into chained tasks.
- All job states must be tracked in Redis or database.

---

# 13. Verification Checklist (MANDATORY BEFORE COMPLETION)

Before marking any unit as complete:

- [ ] Code compiles without errors
- [ ] Feature matches specification exactly
- [ ] No unrelated files were modified
- [ ] Database changes are migrated correctly
- [ ] API response format is consistent
- [ ] AI outputs are validated
- [ ] Celery tasks execute successfully (if applicable)
- [ ] Documentation updated
- [ ] No speculative logic added

---

# 14. Final Rule

The system must remain:

- deterministic
- traceable
- incremental
- fully aligned with specifications

No deviation is permitted from documented architecture or rules.