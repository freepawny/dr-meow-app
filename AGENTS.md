# AGENTS.md — DR. MEOWW Web Application (`dr-meow-app`)

This project is the **DR. MEOWW Fullstack Web Application** (*Cat Grooming, Daycare & Health Care Services*) built with **Laravel 13 (PHP 8.3, Eloquent, JWT Auth)** and **React 19 + TypeScript 5.8 + Tailwind CSS v4 + Vite 8** inside `resources/js/`, developed by a **2-member team** using weekly snapshot directories (`week-*`).

---

## Single Source of Truth (Authoritative Documentation Map)

Each rule category is governed by **one** authoritative document to prevent cross-file duplication:

- **Architecture, Layer Boundaries, and Atomic Code Standards:** [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- **Contextless Code Blueprints (Backend & Frontend):** [`docs/blueprint/README.md`](./docs/blueprint/README.md)
- **Specifications and Technical Contracts Index:** [`docs/specs/README.md`](./docs/specs/README.md)
- **Active Sprint Index, Active Directory (`<active-week>`), and 2-Member Assignments:** [`docs/sprint/README.md`](./docs/sprint/README.md)
- **Static Project Milestones (Read-Only Source for Sprints):** [`docs/milestone/`](./docs/milestone/)
- **Sub-Skill Invocation Registry:** [`docs/skill-caller.md`](./docs/skill-caller.md)

> **Relation to Local `AGENTS.md` Inside `<active-week>/dr-meow-laravel/`:**  
> This root `dr-meow-app/AGENTS.md` file is the **primary authoritative source** for team protocols, verification commands, and the project documentation map. The built-in *Laravel Boost* `AGENTS.md` inside `<active-week>/dr-meow-laravel/` serves strictly as a supplemental Laravel framework bootstrap guide.

---

## Mandatory AI Agent Protocol (Pre-Work & Post-Work)

1. **Inspect the Sub-Skill Registry:** Read [`docs/skill-caller.md`](./docs/skill-caller.md). Automatically load every active (`[x]`) sub-skill in `docs/sub-skills/` configured with mode `auto`, and request user confirmation before activating any active (`[x]`) sub-skill configured with mode `offer`.
2. **Identify the Active Sprint and Working Directory:** Always read [`docs/sprint/README.md`](./docs/sprint/README.md) first to locate the iteration marked **`[ ] ACTIVE`** along with its active `<active-week>/dr-meow-laravel/` directory and corresponding sprint and assignment documents. **Do not** modify previous `week-*` snapshot directories unless explicitly instructed by the user.
3. **Ignore Archive Directories:** Do not read, quote, or reference any files inside specification archive directories (`_archived/`) unless explicitly instructed by the user.
4. **Confirm Member Role First (2-Member Team):** Before planning or implementing features for the active sprint, ask the user which role from the active assignment document in `docs/sprint/` is being executed (**Member 1** or **Member 2**), and restrict edits strictly to files owned by that role to prevent merge conflicts.
5. **Follow Architecture, Blueprints, and Technical Contracts:** Prior to writing or refactoring code, read [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md), match the atomic structural patterns in [`docs/blueprint/README.md`](./docs/blueprint/README.md), and adhere to the contracts defined in [`docs/specs/README.md`](./docs/specs/README.md).
6. **Mandatory Verification Gate:** Before declaring any task complete, execute the following checks from inside the active application directory (`<active-week>/dr-meow-laravel/`) and confirm all checks pass with `0` errors:
   - **Backend PHP/Laravel:** `.\vendor\bin\phpunit -c phpunit.xml` (and `.\vendor\bin\pint --test` whenever PHP files are modified).
   - **Frontend TypeScript/Vite:** `npx tsc --noEmit` and `npm run build` (mandatory whenever modifying `resources/` or testing web route `/` so `public/build/manifest.json` is generated).

---

## Environment Notes and Technical Guardrails

- **Windows Path `=` Guardrail:** The parent workspace directory contains the `=` character (`-+=INFORMATIKA=+-`). On Windows, `php artisan test` can fail to parse the XML path argument and raise `Could not read XML from file "D:\KULIAH\-+"`. **Mandatory workaround:** Run PHPUnit directly from `<active-week>/dr-meow-laravel/` with the explicit configuration flag `.\vendor\bin\phpunit -c phpunit.xml`.
- **Backend & Web SPA Stack Summary:** Laravel API routes use the `auth:api` JWT guard (`php-open-source-saver/jwt-auth`) conforming to the endpoint contracts and database schemas in [`docs/specs/README.md`](./docs/specs/README.md). The Web SPA is mounted via `routes/web.php` → `resources/views/app.blade.php` → `resources/js/main.tsx` (`react-router-dom`, path alias `@/*` → `./resources/js/*`).

---

## Primary Workflow and Verification Commands (`<active-week>/dr-meow-laravel/`)

```powershell
# Backend (Laravel 13 / PHP 8.3)
composer install
php artisan migrate
php artisan db:seed --class=UserSeeder
php artisan serve --host=127.0.0.1 --port=8000
.\vendor\bin\phpunit -c phpunit.xml
.\vendor\bin\pint --test

# Frontend (React 19 / TypeScript 5.8 / Tailwind CSS v4 / Vite 8)
npm install
npx tsc --noEmit
npm run build
npm run dev
```

---

## Git Conventions

- **Branch Structure:** `main` (stable releases), `dev` (integration), and `feat/week<N>-<short-name>` (feature branches per team member).
- **Commit Format:** *Conventional Commits* (`feat(week-<N>): ...`, `fix(...)`, `test(...)`, `refactor(...)`, `docs(...)`, `chore(...)`).
- **Merge Strategy:** Use *merge commits* (avoid *squash merges* across team members so individual Git contribution histories for both members remain clearly traceable during evaluation).
