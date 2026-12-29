# ffins

Log, rate and share perfume. Vite + plain JavaScript, Supabase for accounts and data, Vercel for hosting.

- `scripts/catalog.js` runs before every build and saves the perfume list from the database into the site, so a first visit is quick. Perfumes added or changed later still show without a new build.
- `src/catalog.js` loads that list, plus brand cities and stories.
- `src/db.js` accounts and data. Row-level security in Supabase protects every table.
- `src/share.js` share pictures, drawn on a canvas in the browser.
- `src/app.js` screens and actions.
- `src/demo.js` the made-up people behind `/demo` and the front page examples. Loaded only when needed.

```
npm install
npm run dev
npm run build
```

Supabase settings the app relies on (Authentication):
- Email sign-ups on, "Confirm email" off (or custom SMTP set up, if you want it on).
- Site URL and redirect URL: the live address. Password-reset links open `/reset`.
- Password-reset emails to the public need custom SMTP. The built-in sender only reaches project members.
