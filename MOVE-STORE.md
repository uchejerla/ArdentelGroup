# Moving the template store to a subdomain

Goal: the Ardentel Group site serves ardentelgroup.com (and www); the template store moves to a subdomain.
Below, the store moves to `store.ardentelgroup.com`.

The store's code needs no change. It builds every address it hands out from one setting, `SITE_URL`:
checkout return pages (/thanks, /checkout), the download links in order emails and the recovery link.
Stripe needs one change: the webhook endpoint, because Stripe posts each paid order to a fixed address
and does not follow redirects. Left pointing at ardentelgroup.com, paid orders would stop being recorded and emailed.

Do the steps in this order so the store never goes dark.

## 1. Give the store its new address (store's Vercel project)
1. Settings → Domains → Add `store.ardentelgroup.com`.
2. If the domain's DNS is on Vercel, it connects by itself. If not, add the record Vercel shows
   (usually a CNAME for the subdomain to `cname.vercel-dns.com`) at your DNS provider.
3. Wait until Vercel shows the domain as Valid. https://store.ardentelgroup.com should now open the store.

## 2. Point the store's own links at it (same project)
1. Settings → Environment Variables → `SITE_URL` (Production) → `https://store.ardentelgroup.com`, no slash at the end.
2. Deployments → latest production deployment → Redeploy. Env changes only apply after a redeploy.

## 3. Point Stripe at it (Stripe dashboard, live mode)
1. Developers → Webhooks → your endpoint → Edit destination → URL `https://store.ardentelgroup.com/api/stripe-webhook`.
   Editing the URL keeps the same signing secret, so `STRIPE_WEBHOOK_SECRET` in Vercel stays as it is.
2. Send a test event from that page and check it shows `200`.

## 4. Put the company site live on its own project
1. Vercel → Add New → Project → import the `ardentel-site` repo. Vercel reads `vercel.json`
   (Vite build, output `dist`); no settings to change.
2. Open its `.vercel.app` address and check the pages.

## 5. Swap the root domain
1. Store project → Settings → Domains → remove `ardentelgroup.com` and `www.ardentelgroup.com`.
2. Company project → Settings → Domains → add both, with www redirecting to the root.
   Expect a minute or two where the root shows nothing while the certificate is issued.

## 6. Keep old store links working
Order emails already sent carry links like `ardentelgroup.com/api/download?...` and `ardentelgroup.com/thanks?...`,
and people have bookmarked /templates. The company site's `vercel.json` redirects those paths to `https://store.ardentelgroup.com`
, so they keep working after step 5.

## 7. Check
- https://ardentelgroup.com shows the company site; its Products menu and "Buy" links open https://store.ardentelgroup.com.
- https://ardentelgroup.com/templates lands on https://store.ardentelgroup.com/templates.
- Stripe → the webhook shows `200` on the next real order.
- Resend (order email), if set up, needs nothing: the sending domain is still ardentelgroup.com.
