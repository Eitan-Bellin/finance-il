# FinanceIL — Dashboard פיננסי אישי לישראלים

מנהל את כל הכסף שלך במקום אחד: בנק, אשראי, תיק השקעות, ונכסים.

## Live Demo
_לאחר deploy ל-Vercel — עדכן כאן_

## Tech Stack

| שכבה | טכנולוגיה |
|------|-----------|
| Frontend + Backend | Next.js 14 App Router |
| Database + Auth | Supabase (Postgres + RLS) |
| UI | shadcn/ui v4 + Tailwind CSS |
| אנימציות | Framer Motion |
| גרפים | Recharts |
| סקרייפינג | israeli-bank-scrapers |
| הצפנה | AES-256-GCM |
| State | Zustand |
| Forms | React Hook Form + Zod |
| Hosting | Vercel |

## Getting Started

```bash
# 1. Clone
git clone <repo-url>
cd finance-il

# 2. Install + setup
npm run setup

# 3. Fill in .env.local (see table below)

# 4. Run
npm run dev
```

פתח [http://localhost:3000](http://localhost:3000)

## Environment Variables

| Variable | Description | איפה למצוא |
|----------|-------------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | Supabase → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon public key | Supabase → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (שרת בלבד!) | Supabase → Settings → API |
| `CREDENTIALS_ENCRYPTION_KEY` | מפתח 32 תווים לAES-256 | צור עם: `openssl rand -hex 16` |
| `CRON_SECRET` | סיסמה לcron job | כל מחרוזת אקראית |

## Setup DB

1. צור פרויקט חינמי ב-[supabase.com](https://supabase.com)
2. פתח SQL Editor → New query
3. הדבק את תוכן `supabase/migrations/001_initial_schema.sql` → Run

## Scripts

```bash
npm run dev          # הרץ development server
npm run build        # build לproduction
npm run type-check   # בדיקת TypeScript
npm run lint         # בדיקת ESLint
npm run test         # הרץ tests (Vitest)
npm run db:push      # push migrations לSupabase
npm run db:types     # צור TypeScript types מDB
npm run analyze      # ניתוח bundle size
```

## Architecture
ראה [ARCHITECTURE.md](./ARCHITECTURE.md) לתיאור מלא של הארכיטקטורה.

## Features

- **Net Worth Tracking** — שווי נטו מאוחד עם אנימציית מונה
- **Bank Sync** — סינכרון אוטומטי עם israeli-bank-scrapers
- **Meitav Trade** — ייבוא CSV ידני (Handy Trader)
- **Expense Analysis** — Pie chart + Bar chart + טבלת קטגוריות
- **Financial Goals** — יעדים עם progress bar וconfetti בהשגה
- **Command Palette** — Ctrl+K לניווט מהיר
- **RTL Hebrew** — עברית מלאה + Heebo font
- **Dark Mode** — dark/light mode מובנה
- **Encrypted Credentials** — AES-256-GCM לפרטי בנק
