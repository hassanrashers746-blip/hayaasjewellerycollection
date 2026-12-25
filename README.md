# Hayaas Jewellery Collection

A React, TypeScript, and Vite storefront. Product enquiries and orders are directed to the official Instagram profile: [@hayaasjewellerycollection](https://www.instagram.com/hayaasjewellerycollection/).

## Local development

1. Install Node.js 20 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and set the required Supabase values.
4. Start the app with `npm run dev`.

`npm run build` creates the production site in `dist`. `npm run preview` serves that build locally.

## Environment variables

Set these in `.env.local` for local development and in the Vercel project's Environment Variables for deployment:

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase URL used by the browser client |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anonymous key |
| `VITE_GOOGLE_CLIENT_ID` | Optional Google sign-in client ID |
| `VITE_GOOGLE_AUTH_PROXY` | Optional Google sign-in callback URL |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase URL used by serverless API functions |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase service role key; never expose or commit it |
| `FULLSTACK_PROJECT_REF` | Optional database restore integration project reference |
| `FULLSTACK_RESTORE_API_URL` | Optional database restore integration endpoint |

Keep `.env.local` and all populated environment files out of Git. `.env.example` contains variable names only. The service role key and restore integration values must be configured only in trusted local/Vercel secret settings.

Apply the SQL in `supabase/schema.sql` to initialize the database. The app includes a local curated catalogue fallback for browsing; account, order, and other database-backed features require valid Supabase configuration.

## Vercel deployment

The included `vercel.json` configures `npm run build`, publishes `dist`, and rewrites client-side routes to the Vite entry point. Vercel also serves the existing `api/` functions. Configure the required Supabase variables before promoting a deployment.

## Checks

- `npm run build`
- `npm run lint`
