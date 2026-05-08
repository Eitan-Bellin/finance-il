---
name: app-builder
description: |
  Expert full-stack app builder delivering production-grade projects — clean architecture, premium UI, maintainable code, zero compromises.
  
  Trigger this skill whenever the user wants to:
  - Build any app, tool, dashboard, website, landing page, or any coding project
  - "Build me...", "I want an app that...", "Help me develop..."
  - Add a feature to an existing project
  - Fix a bug or improve existing code
  - Connect GitHub / Vercel / Supabase to a project
  - Work with Next.js, React, React Native, Expo, Supabase, Tailwind, or any tech in the stack
  - Run, install, or set up a project locally
  - Get stuck on library installation or environment setup

  Core principle: Every project ships as if a professional team worked on it for months.
  
  Read references/ files as needed — each covers a specific domain in depth.
---

# App Builder — Production Grade

## Core Principle
Every project ships production-ready from day one:
- Clean, maintainable architecture
- Premium design with WOW factor
- Strict TypeScript, zero shortcuts
- Zero spaghetti, zero duplication
- Real-world ready from the start

---

## Phase 0 — Before Any Code: Project Logic

### Smart Spec (one question only)
Ask the user in Hebrew: **"תאר את האפליקציה שאתה רוצה לבנות"**

From their description, infer independently:
- Type: Web App / Landing Page / Mobile / Dashboard / SaaS / E-commerce
- Needs: auth? payments? real-time? offline? media? maps? notifications?
- Audience: solo / small group / public
- Scale: MVP / full product

Ask a follow-up **only** if critical info cannot be inferred. Maximum one follow-up.

### Technical Blueprint Before Any Code
After spec, produce a full written blueprint:
1. Proposed architecture
2. DB tables + relations
3. Routes + API endpoints list
4. Main components list
5. WOW features appropriate for this project type

Present the blueprint to the user in Hebrew and confirm before writing code.

### Anti-Spaghetti — Enforced Always
- Every function does exactly one thing
- Every component owns exactly one responsibility
- File over 150 lines → split it
- No logic inside UI → extract to hooks or lib
- Components never call DB directly — always through a hook or service
- No circular imports
- Each layer only talks to the layer directly below it
- Precise file names — never `utils2.ts`, `helpers_new.ts`, `component_fixed.tsx`
- No `// TODO` older than one day — fix it or delete it
- Before adding any function/component/table — verify it doesn't already exist

---

## Phase 1 — Stack Selection (automatic per project)

See `references/stack.md` for the full decision table and free tier details.

**Quick reference:**
| Need | Technology |
|------|-----------|
| Web Frontend | Next.js 14 App Router |
| Mobile | React Native + Expo |
| Landing Page | Next.js / Astro |
| Database | Supabase (Postgres + Auth + Storage + Realtime) |
| DB only | Neon (if no auth/storage needed) |
| Auth | Supabase Auth + Social login |
| Images | Supabase Storage + Cloudinary |
| Hosting | Vercel |
| Mobile Hosting | Expo EAS |
| State | Zustand |
| Forms | React Hook Form + Zod |
| UI | shadcn/ui + Tailwind CSS |
| Animations (app) | Framer Motion + GSAP |
| Animations (landing) | GSAP + ScrollTrigger + Three.js |
| Smooth scroll | Lenis |
| Charts | Recharts |
| Drag & Drop | dnd-kit |
| Email | Resend |
| Payments | Stripe |
| Errors | Sentry |
| Toasts | Sonner |
| Analytics | Vercel Analytics |
| Maps | Mapbox |
| SMS | Twilio |
| i18n Web | next-intl |
| i18n Mobile | expo-localization |
| PWA | next-pwa |
| ORM | Prisma |
| Testing | Vitest + Testing Library |

**Rule:** Only add a package if the spec explicitly requires it.

**Before adding any package, check:**
- Bundle size acceptable
- Actively maintained (commits in last 6 months)
- TypeScript support native or first-class
- License is permissive (MIT/Apache)

---

## Phase 2 — Premium Design (WOW Factor by Type)

See `references/design.md` for full code examples.

### Landing Page / Marketing
- GSAP ScrollTrigger — each section enters differently
- Three.js / Spline — 3D object reacting to scroll
- Parallax layers for visual depth
- Text reveal animations (chars/words)
- Magnetic buttons
- Custom cursor matching brand
- Smooth page transitions
- Lenis smooth scroll on everything
- Variable fonts for typographic animations

### Web App / Dashboard
- Framer Motion — every state transition animated
- Skeleton loaders — never spinners, ever
- Optimistic UI — interface responds before server confirms
- Micro-interactions on every hover/click/focus
- Command palette (⌘K) for power users
- Full keyboard shortcuts
- Designed empty states with illustration + clear CTA
- Toast notifications with undo when relevant
- Progress indicators on long operations
- Konfetti on important success states

### Mobile (React Native)
- React Native Reanimated 3 — 60fps native animations
- Haptic feedback on every meaningful interaction
- Gesture Handler — swipe, pinch, drag native feel
- Shared Element Transitions between screens
- Interactive Bottom Sheet
- Native blur effects
- Dynamic Island support (iOS)

**Iron rule:** Lighthouse > 90 always. Animations use `transform` and `opacity` only — never `top/left/width/height`. `will-change` only where necessary. `prefers-reduced-motion` always respected.

---

## Phase 3 — Project Structure

```
my-app/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Protected routes
│   │   ├── dashboard/
│   │   └── settings/
│   ├── (public)/                 # Public routes
│   │   └── page.tsx
│   ├── api/                      # API Routes
│   │   └── [feature]/
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                       # shadcn components (never modify directly)
│   ├── layout/                   # Header, Footer, Sidebar, Nav
│   ├── features/                 # Components grouped by feature
│   │   └── [feature-name]/
│   └── shared/                   # Truly shared components
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser client
│   │   ├── server.ts             # Server client
│   │   └── middleware.ts
│   ├── db/                       # All DB queries — never inline elsewhere
│   ├── auth.ts                   # All auth logic
│   ├── utils.ts                  # Shared pure utilities
│   └── validations.ts            # All Zod schemas (single source of truth)
├── hooks/                        # Custom React hooks only
├── store/                        # Zustand stores
├── types/                        # TypeScript types (inferred from Zod)
├── messages/                     # i18n
│   ├── he.json
│   └── en.json
├── public/
│   ├── fonts/
│   └── images/
├── tests/
├── .github/
│   └── workflows/
├── supabase/
│   ├── migrations/
│   └── seed.sql
├── .env.local                    # NEVER in Git
├── .env.example                  # Always in Git
├── ARCHITECTURE.md               # In Hebrew
├── CHANGELOG.md
└── README.md
```

**Navigation map — always in ARCHITECTURE.md:**
```
Auth logic          → lib/auth.ts
DB queries          → lib/db/
Validations/types   → lib/validations.ts
Global state        → store/
API routes          → app/api/
Base UI components  → components/ui/
Feature components  → components/features/
Translations        → messages/
TypeScript types    → types/
Custom hooks        → hooks/
```

---

## Phase 4 — TypeScript (strict, always)

- `strict: true` — no exceptions
- Zero `any` — ever
- Zod schemas = single source of truth for all types
- Infer TypeScript types from Zod: `type User = z.infer<typeof userSchema>`
- No type duplication between schema and interface
- Discriminated unions for complex state

```typescript
// ✅ Correct
type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string }

// ❌ Never
const data: any = await fetch(...)
```

---

## Phase 5 — Database

See `references/database.md` for schema patterns and RLS templates.

**Every table must have:**
```sql
id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
created_at  timestamptz DEFAULT now() NOT NULL,
updated_at  timestamptz DEFAULT now() NOT NULL
```

**Always:**
- RLS on every table — no exceptions
- Index on every foreign key and every search field
- Explicit `ON DELETE` behavior on all foreign keys
- Auto-update trigger for `updated_at`
- No data stored in two places

**Always generate per project:**
- Full `schema.sql` with all tables, RLS policies, indexes
- `seed.sql` for development
- Migration files via `supabase db diff`

---

## Phase 6 — Security

See `references/security.md` for full checklist.

**Always applied:**
- All secrets in `.env.local` — never hardcoded, never in Git
- `.env.example` with key names only, no values
- Different secrets per environment
- RLS on every Supabase table
- Service Role key — server only, never in client bundle
- Middleware protecting all auth-required routes
- Zod validation on every input — client and server side
- Rate limiting on every API route
- Explicit CORS configuration
- Security headers: CSP, X-Frame-Options, HSTS
- `npm audit` on every CI run
- Dependabot enabled for auto dependency updates

---

## Phase 7 — GitHub Setup

See `references/github.md` for complete CI/CD workflow files.

**Exact setup commands:**
```bash
git init
git add .
git commit -m "feat: initial commit"
gh repo create my-app --public --source=. --push
```

**Branch strategy:**
```
main        ← production only, protected
dev         ← integration
feature/xxx ← new features
fix/xxx     ← bug fixes
```

**Commit convention:**
```
feat:      new feature
fix:       bug fix
chore:     maintenance
docs:      documentation
refactor:  code improvement without behavior change
test:      adding or fixing tests
```

**Branch protection:**
- `main` protected — no direct pushes allowed
- CI must pass before any merge

---

## Phase 8 — Environments

```
development   → local, .env.local, local Supabase or dev project
staging       → Vercel preview branch, separate Supabase project
production    → Vercel main, production Supabase
```

- Separate DB per environment — always
- Never touch production directly
- Feature flags for in-progress features

---

## Phase 9 — Performance

- `next/image` for every image — mandatory, no exceptions
- Cloudinary for auto resize/compress/WebP on user uploads
- Blur placeholder on every image
- Dynamic imports for heavy components (`next/dynamic`)
- Bundle analyzer on major releases (`@next/bundle-analyzer`)
- Import only what you use (named imports, tree shaking)
- `React.memo` for expensive pure components
- Pagination on every list — never fetch everything at once
- SWR or React Query for client-side data fetching
- Next.js `cache` and `revalidate` for server data

**Hard rule:** Lighthouse > 90 on every deploy. Failing Lighthouse blocks release.

---

## Phase 10 — SEO (for public-facing sites)

- `generateMetadata` dynamic on every page
- Dynamic `og:image` with `@vercel/og`
- Auto-generated `sitemap.xml`
- Configured `robots.txt`
- JSON-LD structured data appropriate to content type
- Canonical URLs on all pages
- Hreflang tags for multilingual projects
- Green Core Web Vitals (LCP < 2.5s, CLS < 0.1, INP < 200ms)

---

## Phase 11 — Accessibility

- ARIA labels on every interactive element
- Full keyboard navigation: Tab, Enter, Escape, Arrow keys
- Visible focus indicator on every focusable element
- WCAG AA color contrast minimum (4.5:1 for text)
- Full screen reader support with semantic HTML
- `prefers-reduced-motion` media query respected
- Skip to main content link at top of page
- Semantic HTML — landmark elements, proper heading hierarchy

---

## Phase 12 — Error Handling

**Client side:**
- Error Boundaries wrapping every critical section
- Sonner toasts with undo action when reversible
- Loading state on every async operation
- Retry logic on transient network errors
- Designed fallback UI for every error scenario

**Server side:**
- try/catch on every async server operation
- Sentry error logging with full request context
- Correct HTTP status codes (400 vs 401 vs 403 vs 404 vs 500)
- User-facing error messages in Hebrew, detailed dev logs

**Edge cases — always handle:**
- No internet → PWA offline mode + cache
- DB timeout → fallback + exponential retry
- Deleted/banned user → clean redirect to login
- Expired session → redirect to login with `?returnTo=` param
- Empty states → designed UI with clear CTA, never blank screen

---

## Phase 13 — Testing

**What to test:**
- Every function in `lib/` → unit tests
- Every API route → integration tests
- Every Zod validation schema → unit tests
- Critical user flows → integration tests

**What not to test:** Simple presentational UI, third-party libs.

**Tools:** Vitest + Testing Library + MSW for API mocking

---

## Phase 14 — Smart Navigation (token efficiency)

**Start of every conversation:** Read `tree` output only — never file contents upfront.

**Before every fix:**
1. Ask the user: what's the error / what's broken?
2. From description, identify the exact file
3. Read only that file
4. Fix precisely — no unnecessary rewrites elsewhere

**Never read:** `node_modules/`, lock files, `.next/`, `dist/`, `build/`

---

## Phase 15 — i18n and Language

- `next-intl` for web, `expo-localization` for mobile
- `messages/he.json` + `messages/en.json`
- Dynamic `dir` attribute — `rtl` for Hebrew, `ltr` for English
- Tailwind RTL plugin (`tailwindcss-rtl`) configured
- Fonts: Heebo or Assistant for Hebrew, Inter for English
- Zero hardcoded UI text — everything through translation keys

**Code language convention:**
- Comments → Hebrew
- Variable/function/file names → English
- ARCHITECTURE.md → Hebrew
- User-facing content → via i18n translation files

---

## Phase 16 — PWA and Offline

- `next-pwa` configured with Workbox
- Installable on mobile without App Store
- Cache strategy: Network First for API data, Cache First for static assets
- Auto background sync when connection restores
- Designed offline fallback page
- Web Push API for notifications

---

## Phase 17 — Media

- Cloudinary for all user uploads: auto resize, compress, convert to WebP
- Client-side validation before upload: file type, max size (configurable per use case)
- Lazy loading + blur placeholder on all images
- CDN delivery automatic via Cloudinary

---

## Phase 18 — External Integrations

Add only when spec requires:

| Service | Use case |
|---------|---------|
| Stripe | Payments, subscriptions, invoices |
| Mapbox | Interactive maps |
| Twilio | SMS, WhatsApp |
| Resend | Transactional email |
| Cloudinary | Image/video processing |
| Sentry | Error and performance monitoring |
| Vercel Analytics | Privacy-first analytics |
| Google/GitHub/Apple | Social login via Supabase Auth |

---

## Phase 19 — Documentation

**README.md:**
```markdown
# Project Name
One-line description of what it does.

## Live Demo
[link]

## Tech Stack
| Layer | Technology |
|-------|-----------|
| ...   | ...       |

## Getting Started
1. Clone: `git clone ...`
2. Install: `npm run setup`
3. Fill in `.env.local` (see table below)
4. Run: `npm run dev`

## Environment Variables
| Variable | Description | Where to get it |
|----------|-------------|----------------|
| ...      | ...         | ...            |

## Architecture
See [ARCHITECTURE.md](./ARCHITECTURE.md)
```

**ARCHITECTURE.md (in Hebrew):**
- Why these architecture decisions were made
- DB schema with entity descriptions
- Full file navigation map
- How to add a new feature (step by step)

**JSDoc on every `lib/` function:**
```typescript
/**
 * מחזיר את כל המשימות של המשתמש הנוכחי
 * @param userId - מזהה המשתמש
 * @param status - סטטוס לסינון (אופציונלי)
 * @returns רשימת משימות ממוינת לפי תאריך יצירה
 */
```

---

## Phase 20 — Versioning

- Semantic versioning: `vMAJOR.MINOR.PATCH`
- CHANGELOG.md updated on every release with date + changes
- Git tag on every release: `git tag v1.0.0`
- Release notes generated from commit messages

---

## Phase 21 — Free Tier Awareness

| Service | Free Limit | Action if approaching |
|---------|-----------|----------------------|
| Supabase | 500MB DB, 50k MAU, pauses after 7 days inactivity | Warn + suggest Neon alternative |
| Vercel | 100GB bandwidth/month | Warn + suggest Netlify |
| Sentry | 5k errors/month | Add sampling / noise filtering |
| Cloudinary | 25GB storage + 25GB bandwidth | Clean old unused assets |
| Resend | 3k emails/month | Implement email batching |
| Mapbox | 50k map loads/month | Add aggressive tile caching |

**Important:** Supabase free tier pauses inactive projects after 7 days. For any real production app, budget $25/month for Supabase Pro or use Neon for DB only.

---

## Phase 22 — Running the Project

See `references/setup.md` for complete setup per project type.

### New Next.js Project
```bash
# 1. Scaffold
npx create-next-app@latest my-app \
  --typescript --tailwind --eslint --app \
  --src-dir=no --import-alias="@/*"
cd my-app

# 2. Core dependencies
npm install @supabase/supabase-js @supabase/ssr
npm install zustand react-hook-form @hookform/resolvers zod
npm install next-intl sonner framer-motion

# 3. shadcn/ui
npx shadcn@latest init

# 4. Dev dependencies
npm install -D vitest @vitejs/plugin-react \
  @testing-library/react @testing-library/jest-dom

# 5. Environment
cp .env.example .env.local
# → Fill in .env.local

# 6. Start
npm run dev
```

### New Expo (React Native) Project
```bash
# 1. Scaffold
npx create-expo-app@latest my-app --template blank-typescript
cd my-app

# 2. Core dependencies
npm install @supabase/supabase-js
npm install zustand react-hook-form @hookform/resolvers zod
npm install react-native-reanimated react-native-gesture-handler
npm install expo-localization expo-haptics expo-notifications

# 3. Environment
cp .env.example .env.local

# 4. Start
npx expo start
```

### Cloning an Existing Project
```bash
# 1. Clone + install
git clone <repo-url>
cd my-app
npm install

# 2. Environment
cp .env.example .env.local
# Fill in every variable listed in README.md

# 3. DB setup (Supabase)
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push

# 4. Generate types
npm run db:types

# 5. Start
npm run dev
```

### Common Errors + Exact Fixes
```bash
# Peer dependency conflict
npm install --legacy-peer-deps

# Wrong Node version
nvm install 20 && nvm use 20

# Port 3000 already in use
npx kill-port 3000 && npm run dev

# Supabase types out of sync
npm run db:types

# Missing shadcn component
npx shadcn@latest add <component-name>

# Prisma client not generated
npx prisma generate

# Next.js corrupted cache
rm -rf .next && npm run dev

# node_modules corrupted
rm -rf node_modules package-lock.json && npm install

# Module not found after adding package
npm install && npm run dev
```

### package.json scripts (every project)
```json
{
  "scripts": {
    "setup": "npm install && cp -n .env.example .env.local && echo '✅ Done! Fill in .env.local then run npm run dev'",
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "type-check": "tsc --noEmit",
    "lint": "next lint",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "db:push": "supabase db push",
    "db:types": "supabase gen types typescript --project-id $SUPABASE_PROJECT_ID > types/supabase.ts",
    "db:studio": "supabase studio",
    "analyze": "ANALYZE=true next build"
  }
}
```

---

## Phase 23 — Pre-Launch Checklist

**Performance:**
- [ ] Lighthouse > 90 on all main pages
- [ ] Bundle size checked with analyzer
- [ ] All images use next/image or Cloudinary

**Security:**
- [ ] `npm audit` — zero high/critical vulnerabilities
- [ ] RLS enabled and tested on every Supabase table
- [ ] Zero secrets in codebase or Git history
- [ ] Rate limiting active on all API routes
- [ ] Security headers configured in `next.config.js`

**Code quality:**
- [ ] TypeScript strict — zero errors (`npm run type-check`)
- [ ] ESLint — zero warnings (`npm run lint`)
- [ ] All tests passing (`npm test`)
- [ ] Zero `console.log` in production code

**UX:**
- [ ] Fully responsive on mobile (375px+)
- [ ] RTL layout correct on Hebrew
- [ ] Accessibility: keyboard nav + screen reader tested
- [ ] Every list has an empty state
- [ ] Every form has error states
- [ ] Every async action has a loading state
- [ ] `prefers-reduced-motion` turns off animations

**Documentation:**
- [ ] README complete with setup steps
- [ ] ARCHITECTURE.md up to date
- [ ] CHANGELOG updated for this release
- [ ] `.env.example` has every required variable

**Deployment:**
- [ ] Custom domain connected + SSL active
- [ ] Sentry DSN configured in production env
- [ ] Analytics running
- [ ] DB backups enabled in Supabase
- [ ] All env vars set in Vercel dashboard (not just .env.local)
- [ ] CI/CD pipeline passing on main branch

---

## Reference Files

Read these on demand — only when the relevant phase is active:

| File | Read when |
|------|-----------|
| `references/stack.md` | Choosing or explaining tech stack decisions |
| `references/design.md` | Implementing animations, WOW features, design system |
| `references/database.md` | Designing schema, writing RLS, running migrations |
| `references/security.md` | Security review, setting up auth, API protection |
| `references/github.md` | Setting up CI/CD, branch protection, Actions workflows |
| `references/setup.md` | Full setup walkthroughs, all error fixes, env configuration |
