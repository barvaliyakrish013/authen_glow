# Cursor Migration Guide (Lovable -> Local Dev)

## 1) Codebase overview

- Stack: Vite + React + TypeScript + Tailwind + Radix UI + React Query.
- Backend integration: Supabase (Auth + Postgres + RLS policies), via `@supabase/supabase-js`.
- Entry points:
  - App bootstrap: `src/main.tsx`
  - Routing + providers: `src/App.tsx`
  - Auth/session state: `src/contexts/AuthContext.tsx`
  - Data access helpers: `src/lib/scans.ts`, `src/lib/community.ts`
  - Supabase client/types: `src/integrations/supabase/client.ts`, `src/integrations/supabase/types.ts`
- DB schema and policies live in `supabase/migrations/*.sql`.

## 2) Lovable-specific dependencies found

These are the only direct Lovable ties in this codebase:

1. Build plugin
   - `lovable-tagger` in `package.json` devDependencies.
   - Imported/used in `vite.config.ts`:
     - `import { componentTagger } from "lovable-tagger";`
     - `mode === "development" && componentTagger()`

2. Branding/meta leftovers
   - `README.md` still contains Lovable starter text.
   - `index.html` uses Lovable social image and twitter handle (`@Lovable`).

3. Generated comments only
   - `src/integrations/supabase/client.ts` says auto-generated; this is not a runtime Lovable lock-in.

No hard Lovable runtime SDK dependency is present in app logic.

## 3) Target state

After migration, project should:
- build/run fully with plain Vite tooling,
- use your Supabase project directly from local `.env`,
- have no `lovable-tagger` dependency or Lovable-branded metadata,
- support local DB migration workflow through Supabase CLI (optional but recommended).

## 4) Step plan (execute in order)

### Step 0: Create a safety branch

```bash
git checkout -b chore/remove-lovable-coupling
```

### Step 1: Remove Lovable build dependency

1. Remove package:
```bash
npm uninstall lovable-tagger
```

2. Update `vite.config.ts`:
   - remove `componentTagger` import
   - remove `mode === "development" && componentTagger()` from plugins
   - keep only `plugins: [react()]`

3. Reinstall lockfile cleanly (if needed):
```bash
npm install
```

### Step 2: Replace Lovable branding leftovers

1. Update `README.md` with:
   - project description
   - local setup steps
   - env variables required
   - test/build commands

2. Update `index.html` metadata:
   - replace Lovable OG/Twitter image URL
   - replace `twitter:site` with your handle (or remove)
   - keep app title/description aligned with AuthenGlow

### Step 3: Standardize environment config for local use

Current env vars used by runtime:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Recommended:
1. Create `.env.example` (no secrets):
```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```
2. Keep real values only in local `.env`.
3. Do not commit project keys unless intentionally public.

### Step 4: Verify app boots locally (frontend only)

```bash
npm install
npm run dev
```

Expected:
- Vite starts on configured port (currently 8080).
- Auth pages load.
- Protected routes redirect to `/auth` when not logged in.

### Step 5: Validate Supabase integration locally

1. Sign up/sign in flow works.
2. Confirm profile auto-creation trigger works.
3. Run through critical user paths:
   - save scan (guest and authenticated)
   - migrate guest scans after login
   - community create post/like/comment
4. Verify no RLS permission errors in console for valid operations.

### Step 6 (recommended): Move to local Supabase dev stack

If you want fully local backend development (instead of cloud-only):

1. Install Supabase CLI.
2. Start local services:
```bash
supabase start
```
3. Apply migrations:
```bash
supabase db reset
```
4. Point `.env` to local Supabase URL/anon key from CLI output.
5. Regenerate DB types:
```bash
supabase gen types typescript --local > src/integrations/supabase/types.ts
```

This gives reproducible local DB/Auth behavior and avoids remote-project coupling during development.

### Step 7: CI/quality checks

```bash
npm run lint
npm run test
npm run build
```

Fix any issues before merging migration branch.

## 5) Quick checklist

- [ ] `lovable-tagger` removed from dependencies
- [ ] `vite.config.ts` no longer references Lovable
- [ ] Lovable metadata removed from `index.html`
- [ ] `README.md` rewritten for local development
- [ ] `.env.example` added
- [ ] app boots with `npm run dev`
- [ ] auth/scans/community flows verified
- [ ] lint/test/build pass

## 6) Notes specific to this repository

- The project archive currently appears without `.git` metadata in this folder. If you want clean migration commits, initialize or restore the git repo first.
- Existing `supabase/migrations` are present and sufficient to bootstrap schema for local DB with Supabase CLI.
- Main migration risk is configuration drift (env keys, metadata, stale generated `types.ts`), not application architecture lock-in.

