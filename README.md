# Online Cards

Next.js + PostgreSQL wedding invitation storefront with a database-backed drag-and-drop visual editor and separate admin dashboard. The app is not a static HTML export.

**Netlify manual deploy:** Download **Netlify ZIP** from **Admin → Backup & Restore**, extract it to `online-cards-static`, and drag the folder containing `index.html` into Netlify Drop. The static ZIP has no build step, dependency manifest, or server runtime. `DEPLOY.txt` in that ZIP explains local editing, WhatsApp requests, and redeploying `js/site-edits.js`. To regenerate from the running preview, use `python3 scripts/export-static.py`.

**Full-stack hosting:** See [DEPLOYMENT.md](DEPLOYMENT.md) for the separate Hostinger source ZIP, PostgreSQL setup, safe owner login and data transfer. Use that package—not the static one—if you need shared admin changes, staff accounts and database-backed orders.

## Local development

Use Node 22 and a PostgreSQL database. Set `DATABASE_URL` in `.env`, run `npm ci`, then `npx tsx src/db/setup.ts` and `npm run dev`. For public deployment set `ONLINECARDS_DEPLOY=1` and the variables listed in `.env.example`; localhost-only demo setup is not intended for production.

On a fresh loopback **development** database only (without hosted mode), the preview admin is `admin@onlinecards.pk` / `Admin@123`, and demo customer is `customer@example.com` / `Customer@123`. In the workspace preview, click **Admin Login / Edit Website** at the bottom of the storefront, then **Use preview details** and sign in. If your browser still blocks cookies inside the preview, use **Open login in a new tab**. Do not reuse demo credentials for a hosted store. Hosted mode uses `ADMIN_EMAIL` and `ADMIN_PASSWORD` to create the first owner.

## Main routes

- `/`, `/shop`, `/collections/[slug]`, `/products/[slug]` — storefront, collections and personalized products in PKR.
- `/admin` — products, orders, coupons, customers, media, theme and store settings.
- `/admin/editor` — live page editing, Save Draft, Preview and Publish. Header/footer and custom pages are edited in the same builder.
- `/admin/backup` — export the store's saved design and uploaded photos for moving hosting. The code ZIP and backup JSON serve different purposes.
- `/api/health` — PostgreSQL health check.

Pages, themes, products, orders and media uploads persist in PostgreSQL. Static starter images ship with the app; newer Media Library uploads are saved in the `media_files` table and served through stable URLs. See the deployment checklist before enabling checkout for actual customers.
