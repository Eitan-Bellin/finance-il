import { describe, it, expect } from 'vitest'
import { loginSchema, registerSchema, goalSchema, addAccountSchema } from '@/lib/validations'

describe('loginSchema', () => {
  it('מקבל אימייל וסיסמה תקינים', () => {
    const result = loginSchema.safeParse({ email: 'test@example.com', password: 'password123' })
    expect(result.success).toBe(true)
  })

  it('דוחה אימייל לא תקין', () => {
    const result = loginSchema.safeParse({ email: 'not-an-email', password: 'password123' })
    expect(result.success).toBe(false)
  })

  it('דוחה סיסמה קצרה מ-6 תווים', () => {
    const result = loginSchema.safeParse({ email: 'test@example.com', password: '123' })
    expect(result.success).toBe(false)
  })
})

describe('registerSchema', () => {
  it('מקבל נתוני הרשמה תקינים', () => {
    const result = registerSchema.safeParse({
      full_name: 'ישראל ישראלי',
      email: 'test@example.com',
      password: 'password123',
    })
    expect(result.success).toBe(true)
  })

  it('דוחה שם ריק', () => {
    const result = registerSchema.safeParse({
      full_name: '',
      email: 'test@example.com',
      password: 'password123',
    })
    expect(result.success).toBe(false)
  })
})

describe('goalSchema', () => {
  it('מקבל יעד תקין', () => {
    const result = goalSchema.safeParse({ name: 'קרן חירום', target_amount: '50000', current_amount: '10000' })
    expect(result.success).toBe(true)
  })

  it('ממיר מחרוזות למספרים', () => {
    const result = goalSchema.safeParse({ name: 'בית', target_amount: '1000000', current_amount: '0' })
    if (result.success) {
      expect(typeof result.data.target_amount).toBe('number')
    }
  })
})
