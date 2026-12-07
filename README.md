# alexbristow.ca

Portfolio site for Alex Bristow, software developer in St. John's, NL. Plain HTML, CSS and a little JavaScript, no build step.

Live: https://alexbristow.ca

## Run locally

```sh
cd ~/Code/portfolio
python3 -m http.server 8000
```

Then open http://localhost:8000. (Or use the Live Server extension in VS Code.)

## Publish a change

```sh
git add .
git commit -m "Describe the change"
git push
```

Netlify watches the `main` branch and redeploys alexbristow.ca automatically on every push, usually within a minute.

## Files

- `index.html` – the whole site
- `Alex_Bristow_Resume.pdf` – linked from the site's Resume buttons
- `netlify.toml` – Netlify settings (publish the root folder, no build)
