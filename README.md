# GymFlow Pro MVP

React + Tailwind + Supabase. No backend. Deploy in minutes.

---

## Setup (5 steps)

### 1. Install dependencies
```powershell
npm install
```

### 2. Create Supabase project
1. Go to https://supabase.com → New Project
2. Copy your **Project URL** and **anon public key**

### 3. Run the database schema
1. Supabase Dashboard → SQL Editor → New Query
2. Paste the entire contents of `supabase-schema.sql`
3. Click **Run**

### 4. Create your admin user
1. Supabase Dashboard → Authentication → Users → Add User
2. Email: `admin@gymflow.io`
3. Password: `Admin@123`

### 5. Set environment variables
Open `.env` and replace the placeholders:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

---

## Run

```powershell
npm run dev
```

Open http://localhost:5173 and log in with `admin@gymflow.io` / `Admin@123`

---

## Build for production

```powershell
npm run build
```

Deploy the `dist/` folder to Vercel, Netlify, or any static host.

### Deploy to Vercel (easiest)
```powershell
npm install -g vercel
vercel
```
Add your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables in the Vercel dashboard.

---

## Project structure

```
src/
├── lib/supabase.ts          ← ALL database operations (one file)
├── store/authStore.ts       ← Auth state
├── pages/                   ← 9 pages
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   ├── MembersPage.tsx
│   ├── MemberProfilePage.tsx
│   ├── CheckInPage.tsx
│   ├── PlansPage.tsx
│   ├── PaymentsPage.tsx
│   ├── TrainersPage.tsx
│   ├── NotificationsPage.tsx
│   └── SettingsPage.tsx
├── components/layout/       ← Sidebar, Topbar, AppLayout
├── App.tsx
└── main.tsx
supabase-schema.sql          ← Run this in Supabase SQL Editor
```

---

## Features
- Login with Supabase Auth
- Members: add, search, filter, view profile
- Check-in by member code
- Membership plans with pricing
- Payment recording and revenue tracking
- Trainer management
- Expiry alerts and reminders
- Settings with password change
- Premium dark UI with animations
