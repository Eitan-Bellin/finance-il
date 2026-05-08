import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('אימייל לא תקין'),
  password: z.string().min(6, 'סיסמה חייבת להכיל לפחות 6 תווים'),
})

export const registerSchema = z.object({
  full_name: z.string().min(2, 'שם חייב להכיל לפחות 2 תווים'),
  email: z.string().email('אימייל לא תקין'),
  password: z.string().min(6, 'סיסמה חייבת להכיל לפחות 6 תווים'),
})

export const addAccountSchema = z.object({
  name: z.string().min(1, 'שם נדרש'),
  type: z.enum(['bank', 'credit', 'broker', 'asset', 'liability']),
  institution: z.enum([
    'hapoalim', 'leumi', 'discount', 'mizrahi', 'yahav',
    'otsar-hahayal', 'beinleumi', 'mercantile', 'one-zero',
    'visa-cal', 'max', 'isracard', 'amex',
    'meitav', 'interactive-brokers', 'etoro', 'manual',
  ]),
  color: z.string().default('#6366f1'),
  username: z.string().optional(),
  password: z.string().optional(),
  id_number: z.string().optional(),
  balance: z.coerce.number().optional(),
})

export const goalSchema = z.object({
  name: z.string().min(1, 'שם נדרש'),
  target_amount: z.coerce.number().positive('סכום חייב להיות חיובי'),
  current_amount: z.coerce.number().min(0).default(0),
  deadline: z.string().optional(),
  color: z.string().default('#6366f1'),
  icon: z.string().default('target'),
})

export const updateTransactionSchema = z.object({
  category_id: z.string().uuid().nullable(),
  description: z.string().min(1).optional(),
})

export type LoginForm = z.infer<typeof loginSchema>
export type RegisterForm = z.infer<typeof registerSchema>
export type AddAccountForm = z.output<typeof addAccountSchema>
export type GoalForm = z.output<typeof goalSchema>
export type UpdateTransactionForm = z.infer<typeof updateTransactionSchema>
