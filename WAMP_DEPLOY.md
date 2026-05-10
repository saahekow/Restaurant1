# WAMP Deployment

This project is a React/Vite app. WAMP cannot run the source files in `src/` directly.

## Why the page is blank

WAMP is currently serving `index.html`, which points to `src/main.jsx`. Browsers do not compile this React source the way Vite does during development/build, so the page loads empty or throws module errors in the console.

## Correct way to run it

1. Install Node.js on the machine where you build the app.
2. Open the project folder.
3. Run:

```bash
npm install
npm run build
```

4. Copy the contents of the generated `dist` folder into your WAMP site folder, for example:

```text
C:\wamp64\www\restaurant-love\
```

5. Make sure Apache `mod_rewrite` is enabled in WAMP.

## Notes

- `vite.config.js` now uses `base: "./"` so built assets work from a WAMP subfolder.
- `public/.htaccess` adds SPA route rewriting so routes like `/login` and `/admin/orders` still load.
- If you want this project to run directly in WAMP without a build step, it needs a full rewrite to plain PHP/HTML/CSS/JS.
