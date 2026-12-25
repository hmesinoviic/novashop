# NovaShop

A modern electronics e-commerce portfolio project built with Next.js, React, TypeScript and an optional Supabase backend.

**NovaShop is a demonstration only.** Products, prices and orders are fictional. No real payments, fulfillment or deliveries take place.

## Screenshots

![NovaShop storefront](screenshots/storefront.png)

[Catalog](screenshots/catalog.png) · [Product details](screenshots/product.png) · [Admin workspace](screenshots/admin.png) · [Mobile](screenshots/mobile.png)

## Features

- Responsive storefront with original generated product imagery
- Searchable catalog with categories, stock filters and price sorting
- Product details, stock-aware shopping bag, and wishlist
- Simulated checkout, order confirmation and order history
- Admin workspace with inventory, product creation/editing/archiving and order-status management
- Local demo mode with browser persistence, or optional authenticated Supabase mode
- PostgreSQL migrations, row-level security policies and a server-side order placement function
- Unit tests, end-to-end tests and GitHub Actions CI

## Run locally

Requires Node.js 22+ and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

On Windows PowerShell, if execution policies block npm.ps1, use `npm.cmd ci` and `npm.cmd run dev`.

No environment variables are needed for local demo mode. Visit `/admin` to manage fictional inventory and orders. Use **Fill sample details** on checkout. Please do not enter real shipping or payment data. Local demo data is saved in this browser only; use **Reset demo** to restore the original catalog.

## Optional Supabase setup

1. Create a Supabase project.
2. In the SQL Editor, run `supabase/migrations/001_novashop.sql`, then `002_seed.sql` once.
3. Copy `.env.example` to `.env.local` and set your project URL and public anon key (or compatible publishable key):

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
   ```

   Never put a service-role key or private database credentials in a NEXT_PUBLIC variable or commit them.
4. In Supabase Auth settings, configure your local and deployed site URLs and allow the `/account` email confirmation redirect. Sign up with a test account.
5. To grant administrator privileges, the project owner can execute the following in the SQL Editor using the actual test user's UUID from Authentication → Users:

   ```sql
   insert into public.admins(user_id)
   values ('YOUR_TEST_USER_UUID'::uuid)
   on conflict do nothing;
   ```

6. Restart the development server and sign in with your test account.

Cloud mode uses Supabase Auth, public active product reads, role-based admin access, user-owned orders, and an RPC that checks stock and calculates prices in the database. The customer cannot directly insert or change an order through table permissions. The wishlist and bag remain local to the browser. The SQL and live Auth integration require verification against your own Supabase project; the included tests target local demo mode.

## Deploy to Vercel

1. Create an empty GitHub repository named `novashop`.
2. Open a terminal inside this project folder and run:

   ```bash
   git init
   git add .
   git commit -m "Initial commit - NovaShop"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/novashop.git
   git push -u origin main
   ```

3. Import the repository into Vercel as a Next.js project, using Node.js 22+ and the default build command. Click Deploy.
4. For cloud mode only, add both public Supabase environment variables in Vercel and configure the deployed site's Supabase Auth redirect URL. Redeploy after setting variables.

For a portfolio demo, local demo mode is the simplest option. It needs no database, secret key or payment account. GitHub Pages is not the intended deployment target because dynamic routes use the Next.js server.

## Development and tests

```bash
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

See `TESTING.md` for verification details and limitations. The tests expect a production build, local demo mode and no Supabase environment variables.

## Project structure

```text
app/                    Storefront routes and styling
components/             Shared UI, product screens, checkout and orders
lib/                    Catalog, application logic, state and Supabase client
public/images/          Original generated product imagery
supabase/migrations/    Database schema and seed data
tests/                  Catalog and order unit tests
e2e/                    Playwright browser tests
.github/workflows/      CI pipeline
```

## Author

Hasan Mesinovic — [GitHub](https://github.com/hmesinoviic)

Built as an original portfolio project.
