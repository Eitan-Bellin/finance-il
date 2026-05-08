# Database Reference — Schema Patterns & RLS

## Base Table Template

```sql
-- כל טבלה מתחילה עם זה
CREATE TABLE table_name (
  id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at  timestamptz DEFAULT now() NOT NULL,
  updated_at  timestamptz DEFAULT now() NOT NULL
);

-- Trigger לעדכון אוטומטי של updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON table_name
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

---

## Common Schema Patterns

### Users + Profiles (most apps)
```sql
-- auth.users נוצר אוטומטית ע"י Supabase
-- אנחנו מוסיפים profiles עם נתונים נוספים

CREATE TABLE profiles (
  id          uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username    text UNIQUE,
  full_name   text,
  avatar_url  text,
  created_at  timestamptz DEFAULT now() NOT NULL,
  updated_at  timestamptz DEFAULT now() NOT NULL
);

-- יצירת profile אוטומטית כשמשתמש נרשם
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

### Posts / Content
```sql
CREATE TABLE posts (
  id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title       text NOT NULL,
  content     text,
  slug        text UNIQUE NOT NULL,
  published   boolean DEFAULT false NOT NULL,
  published_at timestamptz,
  created_at  timestamptz DEFAULT now() NOT NULL,
  updated_at  timestamptz DEFAULT now() NOT NULL
);

-- Index חשוב לחיפוש
CREATE INDEX posts_user_id_idx ON posts(user_id);
CREATE INDEX posts_slug_idx ON posts(slug);
CREATE INDEX posts_published_idx ON posts(published, published_at DESC);
```

### Tasks / Todos
```sql
CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'done', 'archived');

CREATE TABLE tasks (
  id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title       text NOT NULL,
  description text,
  status      task_status DEFAULT 'todo' NOT NULL,
  due_date    timestamptz,
  order_index integer DEFAULT 0 NOT NULL,
  created_at  timestamptz DEFAULT now() NOT NULL,
  updated_at  timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX tasks_user_id_status_idx ON tasks(user_id, status);
```

### Comments
```sql
CREATE TABLE comments (
  id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id     uuid REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  user_id     uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content     text NOT NULL,
  parent_id   uuid REFERENCES comments(id) ON DELETE CASCADE, -- לתגובות מקוננות
  created_at  timestamptz DEFAULT now() NOT NULL,
  updated_at  timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX comments_post_id_idx ON comments(post_id);
CREATE INDEX comments_user_id_idx ON comments(user_id);
```

### Teams / Organizations
```sql
CREATE TABLE organizations (
  id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name        text NOT NULL,
  slug        text UNIQUE NOT NULL,
  logo_url    text,
  created_at  timestamptz DEFAULT now() NOT NULL,
  updated_at  timestamptz DEFAULT now() NOT NULL
);

CREATE TYPE member_role AS ENUM ('owner', 'admin', 'member', 'viewer');

CREATE TABLE organization_members (
  id              uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  user_id         uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  role            member_role DEFAULT 'member' NOT NULL,
  created_at      timestamptz DEFAULT now() NOT NULL,
  UNIQUE(organization_id, user_id)
);

CREATE INDEX org_members_org_idx ON organization_members(organization_id);
CREATE INDEX org_members_user_idx ON organization_members(user_id);
```

### File Uploads
```sql
CREATE TABLE files (
  id           uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name         text NOT NULL,
  storage_path text NOT NULL, -- path ב-Supabase Storage
  mime_type    text NOT NULL,
  size_bytes   bigint NOT NULL,
  public_url   text,
  created_at   timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX files_user_id_idx ON files(user_id);
```

---

## Row Level Security (RLS) Templates

### Enable RLS on every table
```sql
ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;
```

### Basic User Ownership Pattern
```sql
-- משתמש רואה רק את שלו
CREATE POLICY "users_own_data" ON table_name
  FOR ALL
  USING (auth.uid() = user_id);

-- או נפרד לפי פעולה (יותר מדויק)
CREATE POLICY "select_own" ON table_name
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "insert_own" ON table_name
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "update_own" ON table_name
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "delete_own" ON table_name
  FOR DELETE USING (auth.uid() = user_id);
```

### Public Read, Auth Write
```sql
-- כולם קוראים, רק בעלים כותבים
CREATE POLICY "public_read" ON posts
  FOR SELECT USING (published = true);

CREATE POLICY "owner_all" ON posts
  FOR ALL USING (auth.uid() = user_id);
```

### Organization/Team Access
```sql
-- גישה לחברי הארגון בלבד
CREATE POLICY "org_members_access" ON projects
  FOR ALL USING (
    organization_id IN (
      SELECT organization_id
      FROM organization_members
      WHERE user_id = auth.uid()
    )
  );

-- רק admins יכולים למחוק
CREATE POLICY "admin_delete" ON projects
  FOR DELETE USING (
    organization_id IN (
      SELECT organization_id
      FROM organization_members
      WHERE user_id = auth.uid()
      AND role IN ('owner', 'admin')
    )
  );
```

### Profiles — Public Read
```sql
CREATE POLICY "profiles_public_read" ON profiles
  FOR SELECT USING (true); -- כולם רואים פרופילים

CREATE POLICY "profiles_own_write" ON profiles
  FOR ALL USING (auth.uid() = id);
```

---

## Prisma Setup (with Supabase)

```bash
npm install prisma @prisma/client
npx prisma init
```

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL") // נדרש ל-Supabase
}

model Profile {
  id        String   @id @db.Uuid
  username  String?  @unique
  fullName  String?  @map("full_name")
  avatarUrl String?  @map("avatar_url")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  posts     Post[]

  @@map("profiles")
}

model Post {
  id          String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId      String    @map("user_id") @db.Uuid
  title       String
  content     String?
  slug        String    @unique
  published   Boolean   @default(false)
  publishedAt DateTime? @map("published_at")
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  user        Profile   @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("posts")
}
```

### Prisma Client (singleton)
```typescript
// lib/db/prisma.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

### Query Patterns
```typescript
// lib/db/posts.ts

// קריאת כל הפוסטים עם pagination
export async function getPosts(page: number = 1, limit: number = 10) {
  return prisma.post.findMany({
    where: { published: true },
    orderBy: { publishedAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
    include: { user: { select: { username: true, avatarUrl: true } } }
  })
}

// יצירת פוסט
export async function createPost(userId: string, data: CreatePostInput) {
  return prisma.post.create({
    data: {
      ...data,
      userId,
      slug: generateSlug(data.title),
    }
  })
}
```

---

## Migrations Guide

```bash
# יצירת migration חדש
npx supabase db diff -f "add_tasks_table"

# הרצת כל migrations
npx supabase db push

# Reset ל-dev (מוחק הכל!)
npx supabase db reset

# Generate TypeScript types
npx supabase gen types typescript --project-id YOUR_ID > types/supabase.ts
```

### Migration Best Practices
```sql
-- ✅ הוסף עמודה חדשה עם default
ALTER TABLE tasks ADD COLUMN priority integer DEFAULT 0 NOT NULL;

-- ✅ שנה עמודה לא חובה לחובה בשלבים
-- שלב 1: הוסף עם default
ALTER TABLE tasks ADD COLUMN category text DEFAULT 'general';
-- שלב 2: מלא נתונים קיימים
UPDATE tasks SET category = 'general' WHERE category IS NULL;
-- שלב 3: הפוך לחובה
ALTER TABLE tasks ALTER COLUMN category SET NOT NULL;

-- ❌ לעולם לא תמחק עמודה ישירות בproduction
-- תחילה deprecated, אחרי deploy מחיקה
```
