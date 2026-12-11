# RoomFinder

A display-only directory of boarding houses in **New Visayas, Panabo City**. Renters browse, filter and see every place on a map with distances to DNSC; owners manage their own listings; admins approve listings and handle reports.

IT 415 Final Project · Davao del Norte State College, Institute of Computing.
Team: Kent Adrian D. Ballares, John Philip S. Paller, Filbert B. Dawal.

## Stack

- **Front end:** Next.js 16 (App Router, Cache Components, React view transitions), Tailwind CSS 4, Motion, Leaflet with OpenStreetMap tiles (no paid map API)
- **Back end:** Supabase (Postgres with row level security, Auth, Storage)

## Modules

| Module | What it does | Who uses it |
| --- | --- | --- |
| Boarding House Directory | Home and browse pages with search, price, room type, amenity, gender and vacancy filters | Renters (no account) |
| Map & Location | Price pins on a map, distance and walking time to fixed landmarks such as the DNSC gate | Renters |
| Listing Details | Photo gallery, amenities, rules, map, landmark distances and owner contact details | Renters |
| User Authentication | Owner sign up, sign in for owners and admins, role-based access | Owners, admins |
| Listing Management | 6-step form to add or edit a boarding house, with a map pin and photo upload | Owners |
| Admin Dashboard | Overview, review queue (approve / request changes / hide), owners, amenities and landmarks | Admins |
| Reports | Renters flag wrong or fake info; admins resolve or dismiss | Renters, admins |

## Run it locally

Requirements: Node 20+, Docker (for the local Supabase stack).

```bash
npm install
npx supabase start            # starts Postgres, Auth, Storage locally
cp .env.example .env.local    # then paste the API URL and publishable key printed by `supabase start`
npx supabase db reset         # applies supabase/migrations and supabase/seed.sql
npm run dev
```

Open http://localhost:3000.

### Demo accounts (from `supabase/seed.sql`)

All use the password `roomfinder123`. These are for local development only: anyone who reads this README can sign in with them, including as admin.

| Email | Role |
| --- | --- |
| admin@roomfinder.test | Admin |
| maria@roomfinder.test | Owner (verified) |
| ramon@roomfinder.test | Owner |

The seeded boarding houses are **sample data** with freely licensed stand-in photos from Wikimedia Commons (credited at `/credits`), not real places.

## Use a hosted Supabase project

1. Create a project at supabase.com.
2. Link and push the schema: `npx supabase link --project-ref <ref>` then `npx supabase db push`.
   (Or paste `supabase/migrations/*.sql` into the SQL editor.)
3. Optional: run `supabase/seed.sql` in the SQL editor for the demo data and accounts.
   **On any project other people can reach, change or remove the demo accounts straight after seeding**, because their password is public. In Supabase go to Authentication → Users and delete them (their listings go too), or set new passwords with:
   `update auth.users set encrypted_password = crypt('<new strong password>', gen_salt('bf')) where email like '%@roomfinder.test';`
4. To make your own account an admin, sign up in the app, then run:
   `update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');`
5. Put the project URL and publishable (anon) key in `.env.local`, or in your host's environment variables.

## Deploy

Deploys to Vercel as a standard Next.js app. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the project settings. In Supabase Auth settings, add your site URL to the allowed redirect URLs.

## How the data is protected

- Row level security on every table: the public can only read approved listings; owners can only change their own; admins can do everything.
- A database trigger forces new and edited owner listings back to `pending`, so nothing goes live without an admin.
- Photos live in the `listing-images` bucket under `<user id>/<listing id>/`, and users can only upload to their own folder.
