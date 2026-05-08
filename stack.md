# Stack Reference

## Decision Table

### Project Type → Recommended Stack

| Project Type | Frontend | Backend/DB | Hosting |
|-------------|---------|-----------|---------|
| Web App / SaaS | Next.js 14 | Supabase | Vercel |
| Landing Page (simple) | Astro | None / Supabase | Vercel |
| Landing Page (complex) | Next.js 14 | Supabase | Vercel |
| Dashboard | Next.js 14 | Supabase | Vercel |
| Mobile App | React Native + Expo | Supabase | Expo EAS |
| E-commerce | Next.js 14 | Supabase + Stripe | Vercel |
| Blog / Content | Next.js 14 + MDX | None | Vercel |
| Real-time App | Next.js 14 | Supabase Realtime | Vercel |

**Why Next.js as default:**
- Full-stack in one framework (pages + API routes)
- Built-in optimization (images, fonts, bundles)
- Vercel deploys it perfectly with zero config
- App Router enables server components = faster pages
- Largest ecosystem, best TypeScript support

**Why Astro for simple landing pages:**
- Ships zero JavaScript by default
- Lighthouse 100 out of the box
- Perfect for static marketing sites with no dynamic data

---

## Database: Supabase vs Neon

### Use Supabase when:
- Need auth (login, social login, JWT)
- Need file storage (user uploads, avatars)
- Need real-time subscriptions
- Need auto-generated REST API
- Building a full product

**Free tier:** 500MB DB, 50k MAU, 1GB storage  
**Critical note:** Free projects pause after 7 days of zero API activity. Resume manually or upgrade to Pro ($25/month) for production.

### Use Neon when:
- Need only a database (no auth/storage)
- Want pure Postgres with scale-to-zero
- Need DB branching for staging environments
- Cost-sensitive at scale

**Free tier:** 0.5GB storage per project, up to 100 projects, never pauses  
**Note:** No built-in auth or storage — pair with Clerk for auth if needed.

### Never use:
- **PlanetScale** — removed free tier in 2024, MySQL only
- **Firebase** — NoSQL, vendor lock-in, expensive at scale
- **MongoDB Atlas** — document DB not ideal for relational data

---

## Auth Options

### Supabase Auth (default)
- Included free in Supabase
- Email/password, magic link, OTP
- Social: Google, GitHub, Apple, Facebook, Twitter
- Row Level Security integration built-in
- JWT tokens handled automatically

### Clerk (alternative if using Neon)
- Better UI components out of the box
- Organizations + roles built-in
- Free: 10k MAU
- Use with `@clerk/nextjs`

---

## Animation Libraries

### Framer Motion
- React-native animation library
- Declarative, layout animations, gesture support
- Use for: component transitions, page animations, interactive UI
- Bundle: ~45kb gzipped (worth it)

### GSAP + ScrollTrigger
- Industry standard for scroll animations
- Use for: landing pages, scroll-driven storytelling, complex timelines
- Free for non-commercial, $150/year for commercial (or use free features only)
- Free features cover 90% of use cases

### Three.js
- 3D graphics in the browser
- Use for: hero 3D objects, product viewers, data visualizations
- Steep learning curve — use Spline for simpler 3D (no code)

### Lenis
- Smooth scroll library
- Replaces native browser scroll with buttery smooth version
- Tiny (~3kb), pairs perfectly with GSAP ScrollTrigger

### React Native Reanimated 3
- Native-thread animations for React Native
- Runs on UI thread — never drops frames
- Required for any serious mobile animation

---

## UI Components

### shadcn/ui (default)
- Not a library — copies component code into your project
- Full ownership, full customization
- Tailwind-based, TypeScript-native
- 40+ components: Button, Dialog, Form, Table, etc.
- Accessible by default (Radix UI under the hood)

### Tailwind CSS
- Utility-first CSS
- Never write custom CSS unless absolutely necessary
- Use `tailwind.config.ts` for design tokens (colors, fonts, spacing)
- RTL plugin: `tailwindcss-rtl`

---

## State Management

### Zustand (default for global state)
```typescript
// חנות פשוטה
import { create } from 'zustand'

interface UserStore {
  user: User | null
  setUser: (user: User | null) => void
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}))
```

### React Query / SWR (for server state)
- Server state = data that lives on the server
- Handles caching, refetching, loading/error states
- Use React Query for complex scenarios, SWR for simple ones

### Rule: Never mix them
- Zustand → UI state, user preferences, app state
- React Query/SWR → server data, API responses
- Never put server data in Zustand

---

## Forms

### React Hook Form + Zod (always together)
```typescript
// סכמת ולידציה
const loginSchema = z.object({
  email: z.string().email('אימייל לא תקין'),
  password: z.string().min(8, 'סיסמה חייבת להכיל לפחות 8 תווים'),
})

type LoginForm = z.infer<typeof loginSchema>

// שימוש בטופס
const form = useForm<LoginForm>({
  resolver: zodResolver(loginSchema),
})
```

- Single schema = validation + TypeScript type
- Works with shadcn Form components
- Never validate manually — always Zod

---

## Testing Stack

### Vitest
- Vite-native, faster than Jest
- Same API as Jest — easy migration
- TypeScript out of the box

### Testing Library
- Tests from user perspective (not implementation)
- Query by role, label, text — not by class names
- Pairs with Vitest via `@testing-library/react`

### MSW (Mock Service Worker)
- Intercepts actual HTTP requests in tests
- Same mocks work in browser (dev) and test environment
- Better than mocking fetch manually

---

## Free Tier Comparison (2026)

| Service | Free Limit | Pauses? | Credit Card? |
|---------|-----------|---------|-------------|
| Vercel | 100GB bandwidth | No | No |
| Supabase | 500MB DB, 50k MAU | Yes (7 days) | No |
| Neon | 0.5GB, 100 projects | No (scale to zero) | No |
| Sentry | 5k errors/month | No | No |
| Cloudinary | 25GB storage | No | No |
| Resend | 3k emails/month | No | No |
| Mapbox | 50k loads/month | No | No |
| Expo EAS | 30 builds/month | No | No |
| Railway | $5 credit/month | After credit | Yes |
| Render | 750 hours/month | Yes (15 min) | No |
