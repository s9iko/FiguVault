# FiguVault

A private vault for collectibles: what you own, what it cost, what it is worth, and what is still on the way.

```
npm install
npm run dev
```

Accounts, items, categories and photos are saved in Supabase. See [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) for the plan.

## Supabase setup

1. Put `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local`.
2. Run the files in `supabase/migrations`, in order, in the dashboard's SQL Editor.
3. Under Authentication, URL Configuration, set the Site URL to `http://localhost:3000` and add `http://localhost:3000/**` to the redirect URLs.

The built-in email service only sends to members of your Supabase organization. Add other test accounts from the dashboard's Users page.

## Putting it online

1. In Vercel, import the GitHub repository. `vercel.json` keeps the functions in Singapore, beside the database.
2. Before the first deployment, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` with the values from `.env.local`.
3. In Supabase, under Authentication, URL Configuration, set the Site URL to the live address and add `https://your-address/**` to the redirect URLs. Keep the localhost one for development.
4. To keep the app to yourself, switch off new sign-ups in Supabase's Authentication settings once your account exists.

Supabase Free pauses a project after a week without use. If every page says it didn't load, resume the project in the Supabase dashboard. It has no automatic backups either, so download the CSV from Settings now and then.

Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
