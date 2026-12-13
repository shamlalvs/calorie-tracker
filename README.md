# Calorie tracker – full website

Login, sync across devices, private storage for your workout plan, and Claude estimating food from text or photos.
Uses three free accounts: **Supabase** (login + database), **Vercel** (hosting), **GitHub** (to upload the code).
Claude is paid per use through your own Anthropic API key — food lookups cost very little each.

## 1. Supabase (database and login)
1. Sign up at https://supabase.com → New project. Pick a region near you (e.g. Mumbai) and save the database password.
2. Open **SQL Editor** → New query → paste everything from `supabase.sql` → **Run**.
3. Open **Project Settings → API**. Copy the **Project URL** and the **anon public** key.
4. Paste both into `config.js` (replace the placeholder text, keep the quotes).
5. Optional: **Authentication → Sign In / Providers → Email** → turn off "Confirm email" if you don't want a confirmation mail at sign-up.

## 2. Claude API key
1. Sign up at https://console.anthropic.com, add some credit under Billing.
2. **API Keys → Create key**. Copy it (starts with `sk-ant-`). Keep it secret — it never goes in `config.js`.

## 3. Upload to GitHub
1. Sign up at https://github.com → New repository (private is fine), e.g. `calorie-tracker`.
2. **Add file → Upload files** → drag in everything in this folder (`index.html`, `config.js`, `supabase.sql`, `README.md` and the `api` folder) → Commit.

## 4. Deploy on Vercel
1. Sign up at https://vercel.com with your GitHub account → **Add New → Project** → import `calorie-tracker`.
2. Framework preset: **Other**. Leave build settings empty.
3. Open **Environment Variables** and add:
   - `ANTHROPIC_API_KEY` = your `sk-ant-…` key
   - `SUPABASE_URL` = your Supabase Project URL
   - `SUPABASE_ANON_KEY` = your Supabase anon public key
   - optional `CLAUDE_MODEL` = `claude-sonnet-5-5` for more careful estimates (default is the cheaper `claude-haiku-5-5`)
4. **Deploy**. You get a link like `https://calorie-tracker-xyz.vercel.app`. Rename it under Settings → Domains.
5. Open the link → Create account → start logging. On iPhone, Share → Add to Home Screen.

## Sharing and your API credit
Anyone with the link can create an account, and their food estimates use **your** Claude credit.
After you (and anyone you want) have signed up, turn off new sign-ups in Supabase:
**Authentication → Sign In / Providers → "Allow new users to sign up" → off.**
Each person only ever sees their own data.

## Changing the site later
Edit a file on GitHub (or upload a new version) and Vercel redeploys automatically in about a minute.
