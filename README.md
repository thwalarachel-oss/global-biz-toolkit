# global-biz-toolkit

Website for globalbiztoolkit.com. Plain HTML pages, small server functions in `api/`, Supabase for accounts and data, Paystack for payments. Hosted on Vercel.

## Before opening payments

1. **Supabase:** SQL Editor > New query > paste `supabase/upgrade.sql` > Run.
2. **Supabase:** Storage > private bucket `digital-products` > upload the pack files. The file names are in `api/paystack/initialize.js`. The shop refuses to charge for a file that is missing.
3. **Paystack:** create two plans: R149 monthly and R1,490 annually. Copy each plan code (starts with `PLN_`).
4. **Paystack:** Settings > API Keys & Webhooks > Live Webhook URL: `https://globalbiztoolkit.com/api/paystack-webhook`
5. **Vercel:** Settings > Environment Variables, then redeploy:

| Name | Value |
|---|---|
| `PAYSTACK_SECRET_KEY` | live secret key (`sk_live_`) |
| `PAYSTACK_GROWING_PRO_PLAN_CODE` | monthly plan code |
| `PAYSTACK_GROWING_PRO_ANNUAL_PLAN_CODE` | yearly plan code (leave out to hide yearly) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `SITE_URL` | `https://globalbiztoolkit.com` |

Until the live key is there, pages say "Card payments open soon". Never put these keys in a page or in `js/`.
To try payments with a test key, use a separate test copy of the site and set `PAYSTACK_ALLOW_TEST` to `yes` there. Never set it on the real site.

## Where to look

- Email sign-ups and the freight waiting list: Supabase > Table Editor > `subscribers`
- GetBetterInvoices views and clicks per day: Supabase > Table Editor > `promo_counts`
- Promotion wording and price: top of `js/gbk-site.js`

## Known limits

- Invoice Studio's 5 invoices a month limit is checked in the browser only.
- Card payments are in rand. Other currencies are shown as a guide.
