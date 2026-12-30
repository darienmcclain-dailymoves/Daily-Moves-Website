# Daily Moves website

The code for dailymoves.co: React, TypeScript, Vite and Tailwind.

    npm ci
    npm run dev      # local preview
    npm run build    # what Vercel runs

## Pages

| Address | File |
| --- | --- |
| `/` | `src/pages/HomePage.tsx` |
| `/links` (link in bio) | `src/pages/LinksPage.tsx` |
| `/movers` | `src/pages/MoversPage.tsx` |
| `/shop`, `/product/...` | `src/pages/ShopPage.tsx`, `ProductDetailPage.tsx` |
| `/pillars/...` | `src/pages/PillarPage.tsx`, words in `src/data/pillars.ts` |
| `/portal` | `src/pages/portal/` |

The public look lives in `src/site.css`. The portal keeps its own dark look in `src/index.css`.

## Before launch

- Email forms need Shopify connected before they save. Set `SHOPIFY_SHOP`, `SHOPIFY_CLIENT_ID` and `SHOPIFY_CLIENT_SECRET` in Vercel (see `api/signup.ts`). Signups become customers tagged `signup-movers`, `signup-journal`, `signup-newsletter` or `signup-drops`.
- Paste the Movers and journal checkout links into `LINKS` in `src/pages/LinksPage.tsx`.
- Swap the drawn journal in `src/components/site/JournalCover.tsx` for the real cover.

## Outside services

- Shop: Shopify (`src/lib/shopify.ts`)
- Member logins and portal data: the Supabase project that Lovable created (`src/integrations/supabase`, `supabase/`)
- Portal payments: Stripe, through the Supabase functions
