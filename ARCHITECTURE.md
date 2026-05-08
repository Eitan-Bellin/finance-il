# FinanceIL — ארכיטקטורה

## למה בנינו את זה ככה

### למה Next.js 14 App Router?
פותר שני בעיות בבת אחת: pages + API routes באותו framework. Server Components מאפשרים fetch ישיר מ-DB ללא client-side state, והתוצאה היא עמודים מהירים יותר ללא loading spinners מיותרים.

### למה Supabase?
צריכים auth, database, ו-RLS — הכל ב-free tier. האלטרנטיבה (Neon + Clerk) הייתה מצריכה שני שירותים נפרדים. Supabase נותן את הכל עם Postgres אמיתי + Row Level Security built-in.

### למה AES-256-GCM להצפנת credentials?
פרטי בנק הם המידע הרגיש ביותר שיש. AES-256-GCM מספקת authenticated encryption — לא רק מסתירה את הנתון, גם מוכיחה שהוא לא שונה. המפתח נשמר רק ב-`.env.local` ואף פעם לא נוגע ל-DB ישירות.

---

## סכמת DB

```
profiles          ← מידע נוסף על המשתמש (beyond auth.users)
households        ← קבוצות משפחה / שיתוף עתידי
household_members ← מי חבר באיזה household ובאיזה תפקיד
accounts          ← חשבון בנק / אשראי / ברוקר / נכס
account_credentials ← פרטי התחברות מוצפנים (AES-256)
transactions      ← כל הטרנזקציות מכל החשבונות
categories        ← קטגוריות הוצאות (15 ברירת מחדל + אישיות)
goals             ← יעדים פיננסיים עם progress tracking
```

כל טבלה: `id uuid PK`, `created_at`, `updated_at` + trigger אוטומטי.  
כל טבלה: RLS מופעל — משתמש רואה רק את שלו.

---

## מפת ניווט בקוד

| נושא | מיקום |
|------|-------|
| לוגיקת auth | `lib/supabase/client.ts`, `server.ts`, `admin.ts` |
| שאילתות DB | `lib/db/accounts.ts` |
| וולידציות | `lib/validations.ts` |
| הצפנת credentials | `lib/crypto.ts` |
| סקרייפינג בנקים | `lib/scrapers/run-scraper.ts` |
| ייבוא CSV (מיטב) | `lib/scrapers/csv-importer.ts` |
| state גלובלי | `store/ui.ts` |
| hooks מותאמים | `hooks/` |
| API routes | `app/api/` |
| דפי Auth | `app/(auth)/` |
| דפי Dashboard | `app/(dashboard)/` |
| קומפוננטים UI | `components/ui/` (shadcn) |
| קומפוננטים features | `components/features/` |
| i18n translations | `messages/` |
| TypeScript types | `types/index.ts` |
| DB schema + RLS | `supabase/migrations/001_initial_schema.sql` |

---

## איך מוסיפים פיצ'ר חדש

### דוגמה: הוספת "תקציב חודשי"

1. **DB** — הוסף טבלה ב-`supabase/migrations/002_budgets.sql`:
   ```sql
   CREATE TABLE budgets (
     id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
     user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
     category_id uuid REFERENCES categories(id) ON DELETE CASCADE,
     amount numeric NOT NULL,
     month text NOT NULL, -- 'YYYY-MM'
     created_at timestamptz DEFAULT now() NOT NULL,
     updated_at timestamptz DEFAULT now() NOT NULL
   );
   ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
   CREATE POLICY "users_own_budgets" ON budgets FOR ALL USING (auth.uid() = user_id);
   ```

2. **Types** — הוסף ל-`types/index.ts`:
   ```typescript
   export interface Budget { id: string; category_id: string | null; amount: number; month: string }
   ```

3. **Validations** — הוסף ל-`lib/validations.ts`:
   ```typescript
   export const budgetSchema = z.object({ category_id: z.string().uuid().optional(), amount: z.coerce.number().positive() })
   ```

4. **API** — צור `app/api/budgets/route.ts` (GET + POST)

5. **DB query** — צור `lib/db/budgets.ts`

6. **UI** — צור `components/features/budgets/` + עמוד `app/(dashboard)/budgets/page.tsx`

7. **Nav** — הוסף לסידבר ב-`components/layout/sidebar.tsx`

---

## סינכרון בנק — איך עובד

```
משתמש לוחץ "סנכרן" 
  → POST /api/sync/[accountId]
  → Server: decrypts credentials מ-DB
  → מריץ israeli-bank-scrapers (Puppeteer)
  → מקבל מערך transactions
  → Upsert ל-DB עם UNIQUE(account_id, raw_identifier)
  → מחזיר { synced: N }
```

**Rate limit:** 5 דקות בין סינכרונים לאותו חשבון.  
**מיטב טרייד:** לא נתמך → ייבוא CSV ידני דרך `POST /api/import-csv`.

---

## אבטחה — עקרונות

- `SUPABASE_SERVICE_ROLE_KEY` — שרת בלבד, מעולם לא לקוח
- `CREDENTIALS_ENCRYPTION_KEY` — רק ב-`.env.local`, מעולם לא ב-Git
- RLS על כל טבלה — default deny
- Middleware מגן על כל routes מוגנים
- Zod validation על כל input ב-server + client
- Rate limiting על `/api/sync`
