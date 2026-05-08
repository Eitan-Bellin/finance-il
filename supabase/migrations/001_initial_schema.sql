-- הפעלת הרחבות
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- פונקציה לעדכון updated_at אוטומטי
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ========== PROFILES ==========
CREATE TABLE profiles (
  id          uuid REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name   text,
  avatar_url  text,
  currency    text DEFAULT 'ILS' NOT NULL,
  created_at  timestamptz DEFAULT now() NOT NULL,
  updated_at  timestamptz DEFAULT now() NOT NULL
);

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- יצירת profile אוטומטית בהרשמה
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

-- ========== HOUSEHOLDS ==========
CREATE TYPE member_role AS ENUM ('owner', 'member', 'viewer');

CREATE TABLE households (
  id         uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name       text NOT NULL,
  owner_id   uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

CREATE TRIGGER set_households_updated_at
  BEFORE UPDATE ON households
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE household_members (
  id           uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  household_id uuid REFERENCES households(id) ON DELETE CASCADE NOT NULL,
  user_id      uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  role         member_role DEFAULT 'member' NOT NULL,
  created_at   timestamptz DEFAULT now() NOT NULL,
  UNIQUE(household_id, user_id)
);

CREATE INDEX household_members_user_idx ON household_members(user_id);
CREATE INDEX household_members_household_idx ON household_members(household_id);

-- ========== ACCOUNTS ==========
CREATE TYPE account_type AS ENUM ('bank', 'credit', 'broker', 'asset', 'liability');
CREATE TYPE institution_type AS ENUM (
  'hapoalim', 'leumi', 'discount', 'mizrahi', 'yahav', 'otsar-hahayal',
  'beinleumi', 'mercantile', 'one-zero',
  'visa-cal', 'max', 'isracard', 'amex',
  'meitav', 'interactive-brokers', 'etoro',
  'manual'
);

CREATE TABLE accounts (
  id            uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name          text NOT NULL,
  type          account_type NOT NULL,
  institution   institution_type NOT NULL,
  balance       numeric(15,2) DEFAULT 0 NOT NULL,
  color         text DEFAULT '#6366f1',
  is_active     boolean DEFAULT true NOT NULL,
  last_sync_at  timestamptz,
  created_at    timestamptz DEFAULT now() NOT NULL,
  updated_at    timestamptz DEFAULT now() NOT NULL
);

CREATE TRIGGER set_accounts_updated_at
  BEFORE UPDATE ON accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX accounts_user_id_idx ON accounts(user_id);

-- פרטי התחברות מוצפנים
CREATE TABLE account_credentials (
  id             uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  account_id     uuid REFERENCES accounts(id) ON DELETE CASCADE NOT NULL UNIQUE,
  encrypted_data text NOT NULL, -- AES-256 מוצפן
  created_at     timestamptz DEFAULT now() NOT NULL,
  updated_at     timestamptz DEFAULT now() NOT NULL
);

CREATE TRIGGER set_credentials_updated_at
  BEFORE UPDATE ON account_credentials
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ========== CATEGORIES ==========
CREATE TABLE categories (
  id         uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    uuid REFERENCES profiles(id) ON DELETE CASCADE,
  name       text NOT NULL,
  color      text DEFAULT '#6366f1',
  icon       text DEFAULT 'circle',
  is_income  boolean DEFAULT false NOT NULL,
  is_default boolean DEFAULT false NOT NULL, -- קטגוריות ברירת מחדל מהמערכת
  created_at timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX categories_user_id_idx ON categories(user_id);

-- ========== TRANSACTIONS ==========
CREATE TABLE transactions (
  id             uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  account_id     uuid REFERENCES accounts(id) ON DELETE CASCADE NOT NULL,
  user_id        uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  date           date NOT NULL,
  description    text NOT NULL,
  amount         numeric(15,2) NOT NULL,
  currency       text DEFAULT 'ILS' NOT NULL,
  category_id    uuid REFERENCES categories(id) ON DELETE SET NULL,
  is_income      boolean DEFAULT false NOT NULL,
  raw_identifier text, -- מזהה ייחודי מהסקרייפר למניעת כפילויות
  raw_data       jsonb, -- נתונים גולמיים מהסקרייפר
  created_at     timestamptz DEFAULT now() NOT NULL,
  updated_at     timestamptz DEFAULT now() NOT NULL,
  UNIQUE(account_id, raw_identifier)
);

CREATE TRIGGER set_transactions_updated_at
  BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX transactions_user_id_date_idx ON transactions(user_id, date DESC);
CREATE INDEX transactions_account_id_idx ON transactions(account_id);
CREATE INDEX transactions_category_id_idx ON transactions(category_id);

-- ========== GOALS ==========
CREATE TABLE goals (
  id             uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id        uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name           text NOT NULL,
  target_amount  numeric(15,2) NOT NULL,
  current_amount numeric(15,2) DEFAULT 0 NOT NULL,
  deadline       date,
  color          text DEFAULT '#6366f1',
  icon           text DEFAULT 'target',
  created_at     timestamptz DEFAULT now() NOT NULL,
  updated_at     timestamptz DEFAULT now() NOT NULL
);

CREATE TRIGGER set_goals_updated_at
  BEFORE UPDATE ON goals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX goals_user_id_idx ON goals(user_id);

-- ========== RLS ==========
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE household_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "profiles_own" ON profiles FOR ALL USING (auth.uid() = id);

-- Households
CREATE POLICY "households_owner" ON households FOR ALL USING (auth.uid() = owner_id);
CREATE POLICY "household_members_access" ON households
  FOR SELECT USING (
    id IN (SELECT household_id FROM household_members WHERE user_id = auth.uid())
  );

-- Household members
CREATE POLICY "household_members_own" ON household_members
  FOR ALL USING (user_id = auth.uid());
CREATE POLICY "household_members_owner_manage" ON household_members
  FOR ALL USING (
    household_id IN (SELECT id FROM households WHERE owner_id = auth.uid())
  );

-- Accounts
CREATE POLICY "accounts_own" ON accounts FOR ALL USING (auth.uid() = user_id);

-- Credentials — שרת בלבד (service role)
CREATE POLICY "credentials_own" ON account_credentials
  FOR ALL USING (
    account_id IN (SELECT id FROM accounts WHERE user_id = auth.uid())
  );

-- Categories
CREATE POLICY "categories_own_or_default" ON categories
  FOR SELECT USING (user_id = auth.uid() OR is_default = true);
CREATE POLICY "categories_own_write" ON categories
  FOR ALL USING (auth.uid() = user_id);

-- Transactions
CREATE POLICY "transactions_own" ON transactions FOR ALL USING (auth.uid() = user_id);

-- Goals
CREATE POLICY "goals_own" ON goals FOR ALL USING (auth.uid() = user_id);

-- ========== DEFAULT CATEGORIES ==========
INSERT INTO categories (user_id, name, color, icon, is_income, is_default) VALUES
  (NULL, 'מזון וסופרמרקט', '#22c55e', 'shopping-cart', false, true),
  (NULL, 'מסעדות וקפה', '#f97316', 'utensils', false, true),
  (NULL, 'תחבורה', '#3b82f6', 'car', false, true),
  (NULL, 'דיור ושכירות', '#8b5cf6', 'home', false, true),
  (NULL, 'בריאות', '#ef4444', 'heart', false, true),
  (NULL, 'בידור', '#ec4899', 'tv', false, true),
  (NULL, 'קניות', '#f59e0b', 'bag', false, true),
  (NULL, 'חינוך', '#06b6d4', 'book', false, true),
  (NULL, 'ביטוחים', '#64748b', 'shield', false, true),
  (NULL, 'תקשורת', '#10b981', 'phone', false, true),
  (NULL, 'חשמל ומים', '#eab308', 'zap', false, true),
  (NULL, 'אחר', '#94a3b8', 'circle', false, true),
  (NULL, 'משכורת', '#22c55e', 'briefcase', true, true),
  (NULL, 'השקעות', '#6366f1', 'trending-up', true, true),
  (NULL, 'הכנסה אחרת', '#94a3b8', 'plus', true, true);
