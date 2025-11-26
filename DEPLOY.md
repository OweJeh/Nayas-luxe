Vercel deployment guide for nayas-luxe-appointments

Overview
--------
This app is a Vite + React (TypeScript) SPA that uses Supabase for auth, DB, and storage.

We recommend deploying to Vercel as a static site (build output `dist`). The repo includes a `vercel.json` configured for a static build.

Required environment variables
------------------------------
Set these in the Vercel Project > Settings > Environment Variables (for Production, Preview, and Development as needed):

- `VITE_SUPABASE_URL` = your Supabase project URL (e.g. `https://xxxxx.supabase.co`)
- `VITE_SUPABASE_ANON_KEY` = your Supabase anon/public key

Note: Do NOT expose any Supabase service_role key on the client. If you need server-side RPCs that require elevated privileges, implement those as Vercel Serverless Functions and store the service key as a secret there.

Deploy via Vercel Dashboard (recommended)
----------------------------------------
1. Push your repository to GitHub/GitLab/Bitbucket.
2. In Vercel, click **New Project** → **Import Git Repository** → choose your repository.
3. For Build Settings use:
   - Framework Preset: Other (or Vite)
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Add the environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
5. Deploy.

Deploy via Vercel CLI
---------------------
1. Install Vercel CLI:

```powershell
npm i -g vercel
```

2. Login and deploy from project directory:

```powershell
vercel login
cd C:\Users\andru\OneDrive\Desktop\nayas-luxe\nayas-luxe-appointments
vercel --prod
```

During the interactive deploy you can set the build command (`npm run build`) and output directory (`dist`).

Post-deploy checks
------------------
- Visit the Vercel URL and check the browser console for any missing env var errors.
- The app should start and contact Supabase using the provided anon key.
- If Booking/Admin features require a Supabase service role key for server actions, implement a serverless function and move secret into Vercel Project settings.

Troubleshooting
---------------
- Build fails with missing packages: run `npm install` locally and ensure `package.json` dependencies are accurate.
- If settings from Supabase do not reflect immediately after update, verify realtime is allowed from the deployed origin, or use the Admin settings update to write a `localStorage` ping (already implemented) which works across tabs in browsers.

If you'd like, I can:
- Create a `README-deploy.md` in the repo with step-by-step screenshots.
- Add a simple Vercel serverless function to proxy any server-side Supabase operations that require a service role key.
