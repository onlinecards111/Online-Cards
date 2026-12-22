# Publish Online Cards — hosting handoff

**For the owner:** Give the hosting team `online-cards-hosting.zip`. This is a complete **Next.js web app**, not `index.html`. It needs **Node.js 22 and PostgreSQL**; ordinary HTML hosting and Hostinger MySQL cannot run this version. A domain is only an address. The same admin panel opens at **`https://YOUR-DOMAIN/admin`** and the page editor at **`https://YOUR-DOMAIN/admin/editor`**. Sign in with the private owner account you set on the new host.

**To move your changes:** On the current site, sign in → **Admin → Backup & Restore → Download Design & Media (.json)**. After deployment, sign in on the new domain → **Backup & Restore → Restore a Backup** and upload that JSON. It moves saved drafts and published designs, categories, products/prices, coupons, menus, theme and uploaded logo/photos. It keeps the new site's admin login. It replaces design/catalog content on the target, so import it before taking real orders. The code ZIP by itself starts with the bundled design/catalog; it does not contain your live database.

## Option A — Hostinger managed Web App

1. In hPanel, open **Websites → Add Website / Create Site → Web App (Node.js)**. Pick a temporary address offered by your plan to test first, or your custom domain. Use **Upload your files** and select `online-cards-hosting.zip`. Do not extract it into `public_html` with File Manager.
2. Set the framework to **Next.js**, runtime **Node.js 22**, package manager **npm**, repository/root directory to the ZIP root (`package.json` is there). Select the `build` script (`npm run build`). Leave the Next.js output and startup at the preset defaults (Next build output is `.next`; hPanel starts the standalone server). Do not select a static export or `out`.
3. Create a PostgreSQL database, for example in Neon or Supabase. Use the provider's **PostgreSQL connection string**, not a Supabase public API key or the database wizard's MySQL credentials. A pooled URL supports managed hosting; with Supabase use its IPv4-compatible session pooler when the direct endpoint is IPv6-only. Provision a dedicated database for this app, with credentials that can create tables on first boot. Use the provider's TLS connection settings.
4. Add the values listed below under **Environment variables** before clicking **Deploy**. On first startup the app applies the checked-in migration and creates the owner, homepage and starter catalog. Startup will stop with a message in **Runtime Logs** if credentials or required variables are missing. Redeploys reuse that database; they do not reset admin edits or the owner password.
5. Open `/api/health` (expect `{"ok":true}`), the shop home, and `/admin` on the resulting HTTPS URL. Log in, open **Visual Website Builder**, make a test draft and preview it. Try uploading a small JPG/PNG and check it again after a redeploy. The Media Library saves new uploads in PostgreSQL, not in the deployment folder.
6. If you started on a temporary URL, attach your custom domain in hPanel, follow its DNS instructions, enable HTTPS, and set `NEXT_PUBLIC_SITE_URL` to the final HTTPS address. Redeploy if the host requires it. Use **the same PostgreSQL database** to keep edits and orders. Sign in once on the new domain because browser login cookies are domain-specific.

Reference: [Hostinger — create a Node.js Web App and upload an archive](https://docs.hostinger.com/node.js/creating-an-app), [Hostinger — environment variables](https://docs.hostinger.com/node.js/environment-variables).

## Option B — Free test URL (Render + Neon)

A free **subdomain** is sufficient to view the site and use the admin. Render's free web service can sleep after inactivity, and both services have usage limits. Use it for testing; do not depend on it for sales without reviewing limits, backups and uptime. Use an external Neon PostgreSQL database for this option, not a local database on the web worker, nor a database trial with expiry.

1. Extract the ZIP and upload its **contents** to a private GitHub repository (not the ZIP as a single file). Never commit your real `.env`, database export, or backup JSON.
2. Create a Neon database and copy its PostgreSQL connection string with TLS. On Render choose **New → Blueprint** and connect the repository containing `render.yaml`. Set the prompted `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`. The Blueprint generates `SESSION_SECRET`. Use the assigned `onrender.com` address; `RENDER_EXTERNAL_URL` provides the default site URL. For a custom domain, set `NEXT_PUBLIC_SITE_URL` explicitly after connecting DNS.
3. If creating the service manually, choose **Web Service** (not Static Site), Node 22, build `npm ci --include=dev && npm run build`, start `node scripts/start-standalone.mjs`, health path `/api/health`, and enter the same variables from the table. The start script copies images/CSS/migrations into the standalone output.
4. Visit the HTTPS URL and `/admin`. Use the same designer and optional backup import described above. Existing database-backed photos and edits do not disappear when Render restarts the process.

Reference: [Render — deploying a full Next.js app](https://render.com/docs/deploy-nextjs-app), [Render — free service limits](https://render.com/docs/free), [Neon — connection pooling](https://neon.com/docs/connect/connection-pooling).

## Environment variables

Enter real values in the hosting dashboard or in a private `.env` for self-hosting. `.env.example` lists the names and contains no real secrets.

| Variable | Value |
| --- | --- |
| `ONLINECARDS_DEPLOY` | `1` for public hosting. Enables hosted bootstrap and HTTPS-only session cookies. |
| `DATABASE_URL` | Your own PostgreSQL connection URL. On your VPS use an isolated app DB; managed databases normally require `sslmode=require`. |
| `SESSION_SECRET` | A unique, random secret (at least 32 characters). Generate with `openssl rand -hex 32` or your host's secret generator. Keep the same value across deploys. |
| `ADMIN_EMAIL` | Your email for the first full admin account. |
| `ADMIN_PASSWORD` | A private password (12+ characters) for first setup. Preview credentials are not activated on a fresh hosted store. Once login works, the initial password variable can be removed on the next redeploy; change actual passwords under Admin → Users. |
| `NEXT_PUBLIC_SITE_URL` | Final HTTPS address for sitemap, sharing, and links. When omitted Render supplies its HTTPS address; set explicitly on other hosts. |
| `RESEND_API_KEY` and `EMAIL_FROM` | Optional; configure a verified sender to deliver external confirmation emails. Without them, email events are logged in Admin, not delivered. |

## Option C — Node server/VPS

Extract the ZIP outside the public web root. Set the environment variables above; an `.env` saved in the source root works for `npm run build` and `npx tsx src/db/setup.ts`. Export the same values to the process supervisor for standalone runtime (the generated server runs in `.next/standalone/`). From the extracted root:

```sh
npm ci --include=dev
npx tsx src/db/setup.ts
npm run build
node scripts/start-standalone.mjs
```

Run the last command under a supervisor (such as systemd or PM2). Put Nginx/Caddy in front with HTTPS, `Host` and forwarded protocol headers and a request size limit appropriate for media imports. Default port is `3000`; set `PORT` if needed. Bind the process to `127.0.0.1` behind a local reverse proxy using `LISTEN_HOST`. Do not expose PostgreSQL to the internet unless access is explicitly limited and encrypted. For routine upgrades back up the database, deploy a new build, and keep `DATABASE_URL` and `SESSION_SECRET` unchanged.

## Go-live checklist

- Use `/admin` (not the customer `/login`) and the admin credentials configured for this deployment. Do not publish the MVP sandbox's preview credentials or allow public access to a backup.
- Under **Website Settings**, put in the real contact number, WhatsApp, address, email and socials. Review starter catalog/prices, promotion text and policies. Fresh hosted stores do not create demo orders or testimonials.
- Test guest checkout and **Track Your Order**. Cash on Delivery is available. Configure real Bank Transfer details before enabling it. **Live card processing is not connected by this package**; sandbox payment simulation is disabled in hosted mode.
- Confirm publishing text/photos through the editor and test that items survive a service restart. Editing in admin saves in PostgreSQL; it does not require re-uploading the ZIP.
- **Design & Media** backup is for transferring content without customer/order data. A **Full Store Backup** contains personal data and password hashes; keep it private. The browser transfer supports up to 32 MB of uploaded binary data and a 48 MB JSON payload (the host may impose a smaller HTTP limit). For larger stores, use a private PostgreSQL dump including the `media_files` table. If the original site predates database uploads and still has local `uploads/` files, export Design & Media from that running site, or copy those files privately along with a database dump. `UPLOADS_DIR` can point to that legacy folder. Never put backups or uploaded order information in `public_html`.

### Rebuilding the handoff archive

From the project root, `python3 scripts/package-hosting.py` creates `release/online-cards-hosting.zip`. That file excludes `.env`, real backup files, uploaded customer data, `uploads/`, dependencies, builds and the deployment archive itself. The Admin download button is shown only when that archive exists in the current instance.
