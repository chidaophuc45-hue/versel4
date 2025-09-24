# Recarga Jogo — Next.js (Vercel) conversion

This project is an automated conversion of a PHP site into a Next.js scaffold suitable for deployment on Vercel.

**Important:**
- Server-side PHP logic was removed. API route stubs were created in `/pages/api/` for each PHP filename found (e.g. `login.php` -> `/api/login`).
- You must implement database connections, secret keys, and payment provider integration yourself inside the API routes.
- Static assets were copied into `/public/`.

**To run locally**:
```
npm install
npm run dev
```

**To deploy to Vercel**: connect your repository to Vercel and push — Vercel will build the Next.js app.
