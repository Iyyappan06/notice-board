This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Role Separation (Admin vs Student)

The app now has two roles backed by Supabase Auth:

- **admin** — can publish, edit, and delete notices (`/publish`)
- **student** — read-only: can view notices and use the AI search assistant; new sign-ups default to this role

### Setup

1. Run the updated `supabase/schema.sql` in the Supabase SQL Editor. It creates a `profiles` table (with a `role` column), a trigger that auto-creates a `student` profile on signup, and updates Row-Level Security so only admins can insert/update/delete notices.
2. Add your Supabase env vars to `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
3. Sign up for an account at `/login`. You'll land as a `student` by default.
4. Promote yourself (or anyone) to admin by running this in the Supabase SQL Editor:
   ```sql
   update profiles set role = 'admin' where email = 'you@example.com';
   ```
5. Sign out and back in (or refresh) — the navbar and `/publish` route will now be available.

### How it's enforced

- **Database (RLS)**: `notices` insert/update/delete policies call an `is_admin()` SQL function that checks the `profiles` table — this is the real boundary, enforced even if someone bypasses the app entirely.
- **Server (Proxy/Middleware + API routes)**: `proxy.ts` blocks non-admins from `/publish/*`, and the `app/api/notices` route handlers re-check the role server-side before any write — never trusting a role claim from the client.
- **UI**: the navbar, notice cards, and notice list hide publish/edit/delete controls for students. This is convenience only, not the security boundary.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
