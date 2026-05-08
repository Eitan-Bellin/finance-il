export type AccountType = 'bank' | 'credit' | 'broker' | 'asset' | 'liability'
export type InstitutionType =
  | 'hapoalim' | 'leumi' | 'discount' | 'mizrahi' | 'yahav'
  | 'otsar-hahayal' | 'beinleumi' | 'mercantile' | 'one-zero'
  | 'visa-cal' | 'max' | 'isracard' | 'amex'
  | 'meitav' | 'interactive-brokers' | 'etoro'
  | 'manual'

export type MemberRole = 'owner' | 'member' | 'viewer'

export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  currency: string
  created_at: string
  updated_at: string
}

export interface Account {
  id: string
  user_id: string
  name: string
  type: AccountType
  institution: InstitutionType
  balance: number
  color: string
  is_active: boolean
  last_sync_at: string | null
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  user_id: string | null
  name: string
  color: string
  icon: string
  is_income: boolean
  is_default: boolean
  created_at: string
}

export interface Transaction {
  id: string
  account_id: string
  user_id: string
  date: string
  description: string
  amount: number
  currency: string
  category_id: string | null
  is_income: boolean
  raw_identifier: string | null
  created_at: string
  updated_at: string
  category?: Category
  account?: Account
}

export interface Goal {
  id: string
  user_id: string
  name: string
  target_amount: number
  current_amount: number
  deadline: string | null
  color: string
  icon: string
  created_at: string
  updated_at: string
}

export interface NetWorthSummary {
  total_assets: number
  total_liabilities: number
  net_worth: number
  monthly_income: number
  monthly_expenses: number
}

export interface MonthlyData {
  month: string
  income: number
  expenses: number
  net_worth: number
}

export interface CategoryBreakdown {
  category_id: string
  category_name: string
  color: string
  total: number
  percentage: number
  count: number
}
