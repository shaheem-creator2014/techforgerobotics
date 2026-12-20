# Admin page + Apps — setup guide

Your site now has:

- **Apps section** — your Android apps with a **Download APK** button
- **/admin page** — log in and add, edit, hide or delete anything:
  Apps (APK), Robotics Projects, Portfolio Websites, Videos, Gallery Images,
  Download Files, and **New Sections** (makes a brand-new section on the homepage)

Everything is stored in **Supabase** (free). Do these steps once (~10 minutes).

---

## Step 1 — Create a Supabase project

1. Go to **supabase.com** → **Start your project** → sign in with GitHub.
2. **New project** → name it `techforge` → make a database password → region: **Singapore** (closest to Sri Lanka) → **Create**.
3. Wait about 2 minutes until it's ready.

## Step 2 — Create the database and file storage

1. Open the file **`supabase/schema.sql`** in this repo.
2. On the **last line**, change `YOUR_EMAIL_HERE` to **your email**.
3. In Supabase: left menu → **SQL Editor** → **New query**.
4. Paste the whole file → press **Run**. You should see "Success".

## Step 3 — Create your admin login

1. Supabase left menu → **Authentication** → **Users** → **Add user** → **Create new user**.
2. Use the **same email** as Step 2 and a strong password.
3. Tick **Auto Confirm User** → **Create user**.
4. Then go to **Authentication** → **Sign In / Providers** and turn **OFF** "Allow new users to sign up".
   (Only you should be able to have an account.)

## Step 4 — Connect Vercel to Supabase

1. Supabase → **Project Settings** (gear icon) → **API** (or **Data API**). Copy:
   - **Project URL**
   - **anon public** key
2. Vercel → your **techforgerobotics** project → **Settings** → **Environment Variables**. Add:

   | Name | Value |
   | --- | --- |
   | `VITE_SUPABASE_URL` | your Project URL |
   | `VITE_SUPABASE_ANON_KEY` | your anon public key |

3. Vercel → **Deployments** → newest one → **⋯** → **Redeploy**.

> The anon key is safe to put on a website. The security rules in `schema.sql`
> only let **your email** change anything. Never put the `service_role` key on the site.

## Step 5 — Use it

1. Open **your-site.vercel.app/admin**
2. Log in with your email + password.
3. Press **Add new** → choose **App (APK)** → type the title → **Choose file** (your APK) → add an icon and screenshots → **Save**.
4. Open the homepage → your app is in the **Apps** section with a **Download APK** button.

---

## What each type does

| Type | Where it appears |
| --- | --- |
| App (APK) | **Apps** section, Download APK button, icon, screenshots, version |
| Robotics Project | **Robotics Projects** cards (photo + details popup) |
| Portfolio Website | **Website Portfolio** with Visit Website button |
| Video | **Videos** section — paste a YouTube link or upload an MP4 |
| Gallery Images | **Gallery** section (appears when you add the first one) |
| Download File | **Downloads** section (PDF, ZIP, code…) |
| New Section | A **new section** with the name you type — also added to the menu |

Other buttons in the list: ✏️ edit · 👁 hide/show · 🗑 delete (also deletes the uploaded files).

## Limits (free plan)

- **50 MB per file** (bigger APKs: put them on GitHub Releases and paste the link instead)
- 1 GB total storage
- If the project isn't used for 7 days it pauses — open supabase.com and press **Restore**.

## Files that were added or changed

```
supabase/schema.sql                  ← database + storage + security rules
src/lib/supabase.ts                  ← connects to Supabase
src/lib/content.ts                   ← item types, loading, uploads
src/components/DynamicContent.tsx    ← Apps / Videos / Gallery / Downloads / New Sections
src/routes/admin.tsx                 ← the /admin page
src/routes/index.tsx                 ← homepage now shows your admin content
.env.example                         ← the 2 settings you need
```
