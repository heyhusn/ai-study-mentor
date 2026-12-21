# AI Study Mentor — React Front End

All 215 screens as React components (16 modules), original design CSS,
fully functional flows with state saved in the browser.

## Commands

```bash
npm install     # install node_modules (not included in GitHub, created by this command)
npm run dev     # start dev server, open the printed localhost URL
npm run build   # production build into dist/
npm run preview # preview the production build
```

## Structure

- `src/screens/<module>/<Screen>.jsx` — one React component per screen.
  Put your files/components here; edit any screen freely.
- `src/styles/` — original design system CSS (tokens, components, base,
  app) + connected.css for toasts/dialogs.
- `src/functional/` — behaviour layer: core.js (state, dark mode, toasts,
  dialogs) + one file per module group wiring that module's screens.
- `src/registry.js` — every screen keyed by file name; routing is by
  hash, e.g. `#/Main.html`, `#/Checkout.html`, `#/UrMain.html`.
- `src/App.jsx` — router + link handling.

## Notes

- State (user, booking, settings, ...) is kept in localStorage.
- Demo behaviours until the backend exists: any 6-digit OTP, simulated
  Google sign-in/payment/emails/mentor replies, AI assistant answers from
  a built-in knowledge base, no WebRTC peer in the live room yet.
- Do not push `node_modules/` or `dist/` to GitHub — .gitignore covers
  them; anyone cloning runs `npm install` once.


## GitHub upload

Upload the contents of this folder to the repository root (the folder
that contains `package.json`). The `src/` folder must be included —
without it the app cannot run. `node_modules/` and `dist/` must not be
uploaded; `.gitignore` already excludes them. After cloning, anyone can
run the app with `npm install` then `npm run dev`. GitHub only stores
the code; for a live link, connect the repository to Vercel.
