# Rap Scene — deployment-ready store

This project keeps the existing Rap Scene storefront design and adds a real server API backed by Supabase PostgreSQL. The browser no longer stores customer passwords, orders, or the admin password in localStorage. The server validates checkout prices and selected product variants against the catalog before saving an order.

## What is included

- `index.html`, `style.css`, `script.js`: storefront and existing 3D / rail / catalog UI.
- `login.html`: customer registration and login, plus admin login.
- `admin.html`: protected dashboard for products, orders, customers, and payment-method display settings.
- `store.js`: frontend API adapter.
- `api/index.js`: Express API used by Vercel and local development.
- `supabase/schema.sql`: database tables and Row Level Security setup.
- `.env.example`: required server-only environment variables.

## Before deployment

You need accounts in Supabase, GitHub, and Vercel. I cannot create or connect those accounts or deploy this project without your credentials and explicit access; this folder is prepared for you to connect.

### 1. Create the database

1. Create a Supabase project.
2. Open **SQL Editor** in Supabase.
3. Paste and run `supabase/schema.sql`.
4. In **Project Settings → API**, copy the Project URL and `service_role` key. Never put the service-role key in frontend code or commit it to GitHub.

### 2. Configure the server

1. Copy `.env.example` to `.env` for local development.
2. Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
3. Use a long, unique random value for `JWT_SECRET` and a different strong password for `ADMIN_PASSWORD`.
4. Keep `.env` private. `.gitignore` already excludes it.

For Vercel, add the same five values under **Project → Settings → Environment Variables**. Do not add `.env` to GitHub.

### 3. Run locally

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env
# Edit .env with your Supabase values
npm run dev
```

Open `http://localhost:3000`. The first successful storefront visit initializes the product catalog with the demo products already in the design. Change or remove those products from the admin dashboard.

### 4. Push to GitHub and deploy to Vercel

1. Create an empty GitHub repository.
2. Upload/push the contents of this folder (not the ZIP itself).
3. In Vercel choose **Add New → Project**, import that GitHub repository, and deploy.
4. Add the five environment variables in Vercel before/after deployment, then redeploy.
5. Open `/api/health` on the deployed domain. It should report `"configured": true` and an empty `missing` array.
6. Open `/login.html`, log in using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your server environment, and manage the catalog.

No build command is required. Vercel serves the static pages and the `api/index.js` Express function.

## Important behavior / limitations

- The first visitor initializes the catalog only if the products table is empty. The included demo products are starter content; replace them with the brand's actual products and images.
- Product photos can be entered as hosted image URLs or uploaded in the admin page. Uploaded photos are compressed in the browser and saved as data URLs in the product JSON. For a large live catalog, move product images to Supabase Storage and save their public URLs instead of storing image data in database rows.
- Payment methods in admin are display/selection options only. Enabling “Card” or “Vodafone Cash” does not connect a payment gateway. Keep only methods you actually accept; Cash on Delivery is enabled by default.
- Shipping fees, automated shipping-provider integration, inventory quantities per size/color, discount codes, email/SMS notifications, and payment-gateway callbacks are not implemented yet. The current catalog tracks available sizes and colors but does not deduct stock.
- Password reset is not automated; the login page directs customers to contact the store administrator.
- The service-role key is server-side only. Supabase RLS is enabled and no public table policies are created.
- Configure backups in Supabase before using the store for real customer orders.

## Security checklist

- Use a unique admin email and strong password in Vercel environment variables.
- Never share `.env`, the service-role key, or `JWT_SECRET`.
- Do not commit `.env` to GitHub.
- Do not enable payment methods unless you have actually arranged how payments will be collected.


## Launch-readiness features added

- Variant inventory is stored per exact `ColorName::SIZE` key. The admin product editor has a JSON inventory field. Set a real quantity for every sellable variant before opening orders; starter/demo variants are seeded with a temporary quantity of 999 and must be corrected.
- Shipping fees are configurable in Admin → Settings, with area fees and a free-shipping threshold. Checkout lets customers choose Cairo, Giza, Alexandria, or Other. Update the area list/fees to match actual delivery coverage.
- Discount codes are configurable in Admin → Settings. Enter one code per line as `CODE,percent|fixed,VALUE,MIN_SUBTOTAL,true|false`.
- Password reset and order/customer email notifications use Resend. Configure `RESEND_API_KEY`, a verified `STORE_FROM_EMAIL`, and `STORE_PUBLIC_URL` in Vercel. If email is not configured, password reset is unavailable and customers must contact the store.
- Run the updated `supabase/schema.sql` before deploying to create the password-reset table.

## Operational cautions

Inventory reservation and order creation use a PostgreSQL transaction (`rs_create_order`) with row locks, preventing overselling when concurrent customers check out. Automated carrier booking, tracking integration, and SMS/WhatsApp provider delivery are not included. Email delivery depends on your verified Resend domain and configuration.

## Final setup required from the store owner

1. In Admin → Products, edit every product and enter actual quantities in the stock JSON field for each exact `ColorName::SIZE` variant. The editor's empty stock map will become zero for omitted variants.
2. In Admin → Settings, set delivery fees/threshold and create discount codes. Review enabled payment labels; they are only payment-method descriptions, not a payment processor.
3. To activate password reset and order emails, verify a sending domain with Resend, then set `RESEND_API_KEY`, `STORE_FROM_EMAIL`, and `STORE_PUBLIC_URL` in Vercel. Without these, password reset email and notifications cannot be delivered.
4. Update the terms/privacy policy text and confirm actual delivery coverage, returns/exchanges policy, product images, and contact details before taking real orders.
5. Configure Supabase automated backups/retention appropriate for the project. Admin JSON export is an additional manual backup, not a replacement for database backups.
