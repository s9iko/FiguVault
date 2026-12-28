# FiguVault

A private vault for collectibles: what you own, what it cost, what it is worth, and what is still on the way.

```
npm install
npm run dev
```

Accounts use Supabase. Items still run on sample data held in memory (`src/lib/store.tsx`), so changes reset on reload. See [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) for the plan.

## Supabase setup

1. Put `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local`.
2. Run the files in `supabase/migrations`, in order, in the dashboard's SQL Editor.
3. Under Authentication, URL Configuration, set the Site URL to `http://localhost:3000` and add `http://localhost:3000/**` to the redirect URLs.

The built-in email service only sends to members of your Supabase organization. Add other test accounts from the dashboard's Users page.

Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
