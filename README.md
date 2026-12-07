# alexbristow.ca

Portfolio site for Alex Bristow, software developer in St. John's, NL. Plain HTML, CSS and a little JavaScript, no build step.

Live: https://alexbristow.ca

## Run locally

```sh
cd ~/Code/portfolio
npm install   # first time only
npm start
```

This opens http://localhost:3000 and reloads the page automatically whenever you save an HTML, CSS or JS file. Stop it with Ctrl+C.

## Publish a change

```sh
git add .
git commit -m "Describe the change"
git push
```

Netlify watches the `main` branch and redeploys alexbristow.ca automatically on every push, usually within a minute.

## Files

Everything in `public/` is the live site. Nothing outside it gets published.

- `public/index.html` – the page: content and styles
- `public/main.js` – scroll animations and the progress bar
- `public/vendor/` – animation libraries (GSAP, ScrollTrigger, Lenis), hosted locally
- `public/fonts/` – Bricolage Grotesque and Instrument Sans, hosted locally
- `public/alex-bristow.jpg` – headshot used in the About section and search results
- `public/og.png` – preview image shown when the link is shared on LinkedIn, Slack, etc.
- `public/Alex_Bristow_Resume.pdf` – linked from the site's Resume buttons
- `public/robots.txt`, `public/sitemap.xml` – help search engines find and index the site
- `netlify.toml` – Netlify settings: publish `public/`, security headers and caching
- `package.json` – `npm start` preview server (dev only; not part of the deployed site)
