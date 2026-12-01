# NoteShare

A mobile-first web app where engineering students share and discover exam-preparation notes and question papers.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Supabase (Auth, Postgres, Storage)

---

## Features

- 🔐 Google sign-in via Supabase Auth
- 📤 Direct browser-to-Supabase Storage uploads (bypasses Vercel 4.5 MB limit)
- 🔍 Full-text search across title, subject, and unit
- 🎓 Filter by branch, semester, type (notes vs question papers)
- 👍 Helpful voting + 🔖 Bookmarks + 🚩 Report system (auto-hide at 3 reports)
- 📄 Inline PDF and image preview
- 📱 Mobile-first responsive design with dark mode

---

## Quick Start

### 1. Clone & install

```bash
git clone https://github.com/your-username/noteshare.git
cd noteshare
npm install
```

### 2. Create a Supabase project

Go to [supabase.com](https://supabase.com) → **New Project**.

### 3. Enable Google Auth

In your Supabase dashboard:

1. **Authentication → Providers → Google** → Enable
2. Add your Google OAuth **Client ID** and **Client Secret**  
   (Create credentials at [console.cloud.google.com](https://console.cloud.google.com) → APIs & Services → Credentials → OAuth 2.0 Client)
3. Add these to Google's **Authorized redirect URIs**:
   - `https://<your-project-ref>.supabase.co/auth/v1/callback`
   - `http://localhost:3000/auth/callback` (for local dev)

### 4. Run the SQL migration

In Supabase dashboard → **SQL Editor** → paste the contents of:

```
supabase/migrations/001_initial.sql
```

Click **Run**.

### 5. Create the Storage bucket

In Supabase dashboard → **Storage** → **New bucket**:

| Setting | Value |
|---------|-------|
| Name | `notes` |
| Public | ✅ Yes |

Then set these **Storage policies** (or rely on the SQL migration if you've uncommented the storage policy section):

- **SELECT** (read): `true` (public)  
- **INSERT** (upload): `auth.role() = 'authenticated'`  
- **DELETE**: `auth.uid() = owner`

### 6. Set up environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Find these in Supabase → **Settings → API**.

### 7. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

1. Push to GitHub
2. Import the repo in [vercel.com/new](https://vercel.com/new)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

After deployment, add your Vercel production URL to:
- Supabase → **Authentication → URL Configuration → Site URL**
- Supabase → **Authentication → URL Configuration → Redirect URLs**: `https://your-app.vercel.app/auth/callback`

---

## Project Structure

```
noteshare/
├── app/
│   ├── api/notes/            # REST API routes
│   ├── auth/callback/        # OAuth PKCE handler
│   ├── notes/[id]/           # Note detail page
│   ├── notes/upload/         # Upload page
│   ├── profile/              # Profile page
│   └── page.tsx              # Home / browse
├── components/
│   ├── layout/               # Navbar, Footer
│   ├── note-detail/          # Detail-page widgets
│   ├── notes/                # Cards, search, filters
│   ├── profile/              # Delete button
│   ├── upload/               # Upload form
│   └── ThemeProvider.tsx
├── lib/
│   ├── supabase/             # Browser + server clients
│   ├── types.ts
│   └── utils.ts
└── supabase/migrations/      # SQL schema
```

---

## Database Schema

| Table | Purpose |
|-------|---------|
| `profiles` | User display name and avatar (synced from auth.users) |
| `notes` | Uploaded notes and question papers |
| `votes` | One helpful vote per user per note |
| `bookmarks` | Saved notes per user |
| `reports` | Abuse reports; auto-hide note at 3 unique reporters |

Row Level Security is enabled on every table.
