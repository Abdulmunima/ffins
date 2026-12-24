# ffins

Log, rate and share perfume. Vite + plain JavaScript, Supabase for accounts and data, Vercel for hosting.

- `src/catalog.js` real fragrances and houses. No ratings or other numbers live here.
- `src/db.js` accounts and data. Row-level security in Supabase protects every table.
- `src/share.js` share pictures, drawn on a canvas in the browser.
- `src/app.js` screens and actions.

```
npm install
npm run dev
npm run build
```

Supabase settings the app relies on (Authentication):
- Email sign-ups on, "Confirm email" off (or custom SMTP set up, if you want it on).
- Site URL and redirect URL: the live address. Password-reset links open `/reset`.
- Password-reset emails to the public need custom SMTP. The built-in sender only reaches project members.
