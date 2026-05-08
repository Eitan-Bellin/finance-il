# Setup Reference — Complete Project Setup Guide

## Next.js + Supabase (most common)

### Step 1: Create Project
```bash
npx create-next-app@latest my-app \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir=no \
  --import-alias="@/*"
cd my-app
```

### Step 2: Install All Dependencies
```bash
# Supabase
npm install @supabase/supabase-js @supabase/ssr

# State + Forms
npm install zustand
npm install react-hook-form @hookform/resolvers zod

# UI
npx shadcn@latest init
# בחר: Default style, Slate color, yes to CSS variables

# i18n
npm install next-intl

# Notifications
npm install sonner

# Animations
npm install framer-motion
npm install gsap lenis                    # לאנימציות מתקדמות
npm install @gsap/react                   # אם צריך hooks

# Optional (only if spec needs)
npm install recharts                      # גרפים
npm install @dnd-kit/core @dnd-kit/sortable  # drag & drop
npm install canvas-confetti @types/canvas-confetti  # קונפטי

# Dev dependencies
npm install -D vitest @vitejs/plugin-react jsdom
npm install -D @testing-library/react @testing-library/jest-dom @testing-library/user-event
npm install -D @next/bundle-analyzer
```

### Step 3: Configure Files

**tsconfig.json** — verify strict mode:
```json
{
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

**vitest.config.ts:**
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    globals: true,
  },
  resolve: {
    alias: { '@': resolve(__dirname, '.') }
  }
})
```

**tests/setup.ts:**
```typescript
import '@testing-library/jest-dom'
```

**next.config.js:**
```javascript
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
    ],
  },
  async headers() {
    return [{
      source: '/(.*)',
      headers: [
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
      ],
    }]
  },
}

module.exports = withBundleAnalyzer(nextConfig)
```

### Step 4: Supabase Setup

```bash
# התקן Supabase CLI
npm install -g supabase

# התחבר
npx supabase login

# קשר לפרויקט קיים
npx supabase link --project-ref YOUR_PROJECT_REF

# OR: צור פרויקט חדש ב-supabase.com ואז קשר
```

**Get your project credentials:**
1. Go to supabase.com → your project → Settings → API
2. Copy: Project URL, anon/public key, service_role key (secret!)

### Step 5: Environment Variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...   # keep secret!
NEXT_PUBLIC_APP_URL=http://localhost:3000
SUPABASE_PROJECT_ID=xxxxx              # for type generation
```

### Step 6: Run DB Migrations
```bash
# הרץ את כל ה-migrations
npx supabase db push

# צור TypeScript types
npm run db:types
```

### Step 7: Start Development
```bash
npm run dev
# פתח http://localhost:3000
```

---

## Expo (React Native) Setup

### Step 1: Create Project
```bash
npx create-expo-app@latest my-app --template blank-typescript
cd my-app
```

### Step 2: Install Dependencies
```bash
# Supabase
npm install @supabase/supabase-js
npm install react-native-url-polyfill
npm install @react-native-async-storage/async-storage

# Animations
npm install react-native-reanimated
npm install react-native-gesture-handler

# Navigation
npm install @react-navigation/native @react-navigation/native-stack
npm install react-native-screens react-native-safe-area-context

# State + Forms
npm install zustand
npm install react-hook-form @hookform/resolvers zod

# Native features
npm install expo-haptics
npm install expo-notifications
npm install expo-localization

# i18n
npm install i18n-js
```

### Step 3: Configure babel.config.js
```javascript
module.exports = function(api) {
  api.cache(true)
  return {
    presets: ['babel-preset-expo'],
    plugins: ['react-native-reanimated/plugin'], // חייב להיות אחרון!
  }
}
```

### Step 4: Environment Variables
```bash
# Expo uses app.config.ts for env vars
```

```typescript
// app.config.ts
export default {
  expo: {
    extra: {
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
      supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    }
  }
}
```

### Step 5: Start
```bash
npx expo start
# לחץ i לiOS, a לAndroid, w לweb
```

---

## Astro (Landing Pages) Setup

### Step 1: Create Project
```bash
npm create astro@latest my-landing -- --template minimal
cd my-landing
npx astro add react tailwind
```

### Step 2: Install
```bash
npm install gsap lenis
npm install @astrojs/react
```

### Step 3: Start
```bash
npm run dev
```

---

## Common Errors + Exact Fixes

### Installation Errors

```bash
# שגיאה: peer dependency conflict
npm install --legacy-peer-deps

# שגיאה: Cannot find module 'X'
rm -rf node_modules package-lock.json
npm install

# שגיאה: engine unsupported (Node version)
nvm install 20
nvm use 20
node --version  # should be v20.x.x
npm install

# שגיאה: EACCES permission denied
sudo chown -R $(whoami) ~/.npm
npm install
```

### Runtime Errors

```bash
# שגיאה: Port 3000 in use
npx kill-port 3000
# OR
lsof -ti:3000 | xargs kill -9
npm run dev

# שגיאה: Next.js cache corrupted
rm -rf .next
npm run dev

# שגיאה: Hydration mismatch
# בדוק שאין שימוש ב-Math.random() או Date() ב-SSR
# השתמש ב-useEffect לנתונים דינמיים בלבד
```

### Supabase Errors

```bash
# שגיאה: JWT expired
# Supabase מרענן אוטומטית — בדוק שה-middleware מוגדר נכון

# שגיאה: new row violates row-level security
# RLS חוסם — בדוק שהפוליסי נכון
# נסה דרך Supabase Studio: Authentication → Policies

# שגיאה: relation does not exist
npx supabase db push  # הרץ migrations

# TypeScript types ישנים
npm run db:types

# שגיאה: supabase project not linked
npx supabase link --project-ref YOUR_PROJECT_REF
```

### TypeScript Errors

```bash
# שגיאה: Type 'any' is not assignable...
# הוסף זוד schema ו-infer את הטיפוס

# שגיאה: Property does not exist on type
# בדוק שה-types/supabase.ts עדכני: npm run db:types

# שגיאה: Module not found
# בדוק tsconfig.json paths: "@/*": ["./*"]
```

### shadcn Errors

```bash
# component לא קיים
npx shadcn@latest add button
npx shadcn@latest add dialog
npx shadcn@latest add form
# רשימה מלאה: npx shadcn@latest add --help

# שגיאה: Cannot find module '@/components/ui/button'
# ודא שהרצת: npx shadcn@latest init
```

### Prisma Errors

```bash
# שגיאה: Prisma client not generated
npx prisma generate

# שגיאה: Cannot find module '.prisma/client'
npm install
npx prisma generate

# שגיאה: P1001 Can't reach database
# בדוק DATABASE_URL ב-.env.local
# ל-Supabase: השתמש ב-connection pooler URL עם ?pgbouncer=true
```

### Expo/React Native Errors

```bash
# שגיאה: Reanimated not installed correctly
# ודא שהוספת לbabel.config.js: 'react-native-reanimated/plugin'
# ונקה cache:
npx expo start --clear

# שגיאה: Invariant Violation: requireNativeComponent
npx expo install  # מתקן גרסאות תואמות אוטומטית

# שגיאה: Metro bundler issues
npx expo start --clear
# OR
rm -rf node_modules && npm install && npx expo start --clear
```

---

## Vercel Deployment

### First Deploy
```bash
npm install -g vercel
vercel login
vercel  # follow prompts
```

### Set Environment Variables
```bash
# דרך CLI
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY

# OR דרך dashboard: vercel.com → project → Settings → Environment Variables
```

### Connect to GitHub (auto-deploy)
1. vercel.com → New Project → Import Git Repository
2. Select your GitHub repo
3. Add all environment variables
4. Deploy

After this: every push to `main` = auto deploy. Every PR = preview URL.

---

## Supabase Free Tier — Important Notes

**Free projects pause after 7 days of zero API activity.**

To prevent pausing:
- Option A: Upgrade to Pro ($25/month) — recommended for real production
- Option B: Set up a cron job that pings your Supabase URL every few days
- Option C: Use Neon for DB-only needs (never pauses)

**Check if project is paused:**
- Go to supabase.com → your project
- If paused, click "Restore project" (takes ~2 minutes)
