# ffins

The social home for fragrance: log what you wear, review it, and share your scent of the day.

- Front end: Vite, plain JavaScript (`src/app.js`), styles in `src/style.css`.
- Data: Supabase (`src/db.js`). People get an anonymous account per device; no sign-up yet.
- Hosting: Vercel (`vercel.json` sends every page address to the app).

## Run it

```bash
npm install
npm run dev
```

`.env` holds the Supabase address and publishable key. Both are meant to be public; row-level security in the database protects people's data.
