# HANDOFF — أَبْصِر للمحاسبة

Static HTML/JS PWA (ar/en/ms). Supabase project `ohxtdqmjsjxiwwisfvun`. Cloudflare Worker (absir.app), auto-deploy on push to `main`. Bump `APP_VERSION` (config.js) and `V` (sw.js) on every release.

## Rules from the owner (Sabri)
- Fix errors at once without losing data; additive SQL only.
- Never change the existing Facebook ad or any budget without approval.
- Propose important updates daily and ask first. Daily report in chat + Gmail.
- Simple Arabic, one step at a time (user is usually on mobile).
- All shops in the DB are the owner's own tests.

## Recent releases (1.9.58 → 1.9.73)
- 1.9.72: official mail admin@absir.app: shown on contact pages (about.js, legal.html), `SUPPORT_EMAIL` in config.js.
- 1.9.73: sticky bottom bar (demo + WhatsApp) on about page for mobile (about.js, about.css).

- 1.9.74/1.9.75: restaurant demo (`/?demo=restaurant`, `demo_start('restaurant')` + `private.demo_seed_restaurant`, images `demo/r01..r24.svg`, `ro1..3.svg`) and restaurant-style online store (`showMenu` in store.html: order-type pills delivery/takeaway/dine-in, menu sections, add-ons sheet, sticky cart bar). Supermarket demo unchanged.

## Email system
- Cloudflare Email Routing: admin@absir.app -> Email Worker `little-violet-5dff` -> parses MIME, POSTs to edge function `inbound_mail` (header `x-mail-key`, SHA-256 compared) then forwards to the owner's Gmail.
- Edge function `send_mail` (verify_jwt=true, super_admin only), SMTP Gmail with secret `GMAIL_APP_PASSWORD` (set by owner in dashboard — never paste in chat).
- Tables: `inbound_emails`, `sent_emails` (RLS on, service_role grants only). RPCs: `mail_list`, `mail_get`, `mail_set`, `mail_unread`, `mail_sent_list` (super_admin only).
- Admin UI: `mail.js` (global `MAIL`), tab 📧 in admin2.js; script tag added to every html that loads admin2.js; `mail.js` in sw.js FILES.

## Security
- Fixed (Dec 2026): 11 trigger/guard functions in schema `private` now have `search_path = public, pg_temp`.
- Remaining owner tasks: enable leaked-password protection in Supabase Auth; many public RPCs are intentionally anon-callable (portal/public).

## Marketing
- Promo images/reels are in `promo/` (served at absir.app/promo/...). Posting to the Facebook Page goes through Windsor `facebook_organic` (page 100938838797646).
- Ads: old campaign paused with approval; WhatsApp campaign (120250721754320513, $10 / 3 days) is the active one.

## v1.9.77 — restaurants: own portal, QR menu, kitchen & hall
- restaurant.html (ABSIR_MODE=restaurant), manifest-restaurant.json; restaurant accounts redirect to it.
- qr.js (offline QR encoder, byte mode ECC-M v1-10; verified with OpenCV). storeadmin.js tab "منيو QR": general + per-table codes (store.html#/slug/t/<table>) → store pre-selects dine_in + table.
- kitchen.js: route 'kitchen' (nav for restaurant owner/manager/cashier/storekeeper). DB: portal_orders.kitchen_status (preparing/ready/served), RPCs kitchen_list(), kitchen_set(order,status). Same order_no at cashier/kitchen/hall. Chef = role storekeeper (label "أمين مخزن / شيف المطبخ"); hall gets toast+beep when an order turns ready (polls every 20s).

## v1.9.78 — waiter role
- profiles.role now allows 'waiter' (add_staff/update_staff/assign_user/admin_update_user accept it). waiter_place_order(table, lines, note) creates a portal_order (created_by_name) → appears at cashier orders + kitchen. portal_orders.kitchen_log keeps who started/ready/served. The invoice itself is created when the cashier approves (payment collected) — not before.
- about.js: restaurants section (id 'restaurants') with site/rest_{menu,kitchen,waiter,qr}_{d,m}.webp (rendered from real components with demo data via a Playwright harness). admin2.js login-links list includes /restaurant.html.
