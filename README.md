# Daily Moves website

Source for dailymoves.co. Plain HTML and CSS, no build step.

- `index.html` home (DailyMoves.co lifestyle brand)
- `hoops.html` Daily Moves Hoops (app, gear, training, journal)
- `media.html` Daily Moves Media (video services)
- `movers.html` athletes and community
- `shop.html` shirts and journals
- `site.css`, `glass.css` (loaded last), `theme.css` styles

Hosted on Vercel. Every merge to `main` deploys. `vercel.json` serves pages without `.html`, so `/media` works.
