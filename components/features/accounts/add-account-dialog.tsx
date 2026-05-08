'use client'

import { useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Loader2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { addAccountSchema, type AddAccountForm } from '@/lib/validations'

const INSTITUTIONS = [
  { value: 'hapoalim', label: 'בנק הפועלים', type: 'bank' },
  { value: 'leumi', label: 'בנק לאומי', type: 'bank' },
  { value: 'discount', label: 'בנק דיסקונט', type: 'bank' },
  { value: 'mizrahi', label: 'בנק מזרחי טפחות', type: 'bank' },
  { value: 'yahav', label: 'בנק יהב', type: 'bank' },
  { value: 'otsar-hahayal', label: 'אוצר החייל', type: 'bank' },
  { value: 'beinleumi', label: 'הבינלאומי', type: 'bank' },
  { value: 'one-zero', label: 'OneZero', type: 'bank' },
  { value: 'visa-cal', label: 'ויזה כאל', type: 'credit' },
  { value: 'max', label: 'Max (לאומי קארד)', type: 'credit' },
  { value: 'isracard', label: 'ישראכרט', type: 'credit' },
  { value: 'amex', label: 'אמריקן אקספרס', type: 'credit' },
  { value: 'meitav', label: 'מיטב טרייד (CSV)', type: 'broker' },
  { value: 'interactive-brokers', label: 'Interactive Brokers (CSV)', type: 'broker' },
  { value: 'manual', label: 'ידני (נדל"ן, מזומן וכו\')', type: 'asset' },
]

const COLORS = ['#6366f1', '#22c55e', '#3b82f6', '#f97316', '#ec4899', '#eab308', '#8b5cf6', '#10b981']

export function AddAccountDialog({ onAdded }: { onAdded: () => void }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedColor, setSelectedColor] = useState(COLORS[0])

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<AddAccountForm>({
    resolver: zodResolver(addAccountSchema) as Resolver<AddAccountForm>,
    defaultValues: { color: COLORS[0] },
  })

  const institution = watch('institution')
  const selectedInst = INSTITUTIONS.find(i => i.value === institution)
  const isScrapable = institution && !['meitav', 'interactive-brokers', 'manual'].includes(institution)
  const isManual = institution === 'manual'
  const isCsv = institution === 'meitav' || institution === 'interactive-brokers'

  const onSubmit = async (data: AddAccountForm) => {
    setLoading(true)
    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, color: selectedColor }),
      })
      if (!res.ok) throw new Error()
      toast.success('החשבון נוסף בהצלחה!')
      reset()
      setOpen(false)
      onAdded()
    } catch {
      toast.error('שגיאה בהוספת החשבון')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button>
          <Plus className="h-4 w-4 ml-2" />
          הוסף חשבון
        </Button>
      } />
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>חיבור חשבון חדש</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>שם החשבון</Label>
            <Input placeholder='למשל: "פועלים עו"ש"' {...register('name')} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>מוסד פיננסי</Label>
            <Select onValueChange={(v) => {
              setValue('institution', v as AddAccountForm['institution'])
              const inst = INSTITUTIONS.find(i => i.value === v)
              if (inst) setValue('type', inst.type as AddAccountForm['type'])
            }}>
              <SelectTrigger>
                <SelectValue placeholder="בחר מוסד..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hapoalim">בנק הפועלים</SelectItem>
                <SelectItem value="leumi">בנק לאומי</SelectItem>
                <SelectItem value="discount">בנק דיסקונט</SelectItem>
                <SelectItem value="mizrahi">בנק מזרחי טפחות</SelectItem>
                <SelectItem value="yahav">בנק יהב</SelectItem>
                <SelectItem value="otsar-hahayal">אוצר החייל</SelectItem>
                <SelectItem value="beinleumi">הבינלאומי</SelectItem>
                <SelectItem value="one-zero">OneZero</SelectItem>
                <SelectItem value="visa-cal">ויזה כאל</SelectItem>
                <SelectItem value="max">Max (לאומי קארד)</SelectItem>
                <SelectItem value="isracard">ישראכרט</SelectItem>
                <SelectItem value="amex">אמריקן אקספרס</SelectItem>
                <SelectItem value="meitav">מיטב טרייד (CSV)</SelectItem>
                <SelectItem value="interactive-brokers">Interactive Brokers (CSV)</SelectItem>
                <SelectItem value="manual">ידני (נדל&quot;ן, מזומן...)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isScrapable && (
            <>
              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
                <p className="text-xs text-amber-700 dark:text-amber-300">
                  🔒 הפרטים מוצפנים ב-AES-256 ומאוחסנים בצורה מאובטחת. לעולם לא נשלחים לצד שלישי.
                </p>
              </div>
              <div className="space-y-2">
                <Label>שם משתמש / ת.ז.</Label>
                <Input placeholder="מספר זהות או שם משתמש" {...register('username')} />
              </div>
              <div className="space-y-2">
                <Label>סיסמה</Label>
                <Input type="password" placeholder="סיסמה לאתר הבנק" {...register('password')} />
              </div>
            </>
          )}

          {isCsv && (
            <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-xs text-blue-700 dark:text-blue-300">
                📂 לאחר הוספת החשבון, תוכל לייבא קובץ CSV מ-{institution === 'meitav' ? 'Handy Trader' : 'Interactive Brokers'} בדף החשבון.
              </p>
            </div>
          )}

          {(isManual || isCsv) && (
            <div className="space-y-2">
              <Label>יתרה נוכחית (₪)</Label>
              <Input type="number" placeholder="0" {...register('balance')} />
            </div>
          )}

          <div className="space-y-2">
            <Label>צבע</Label>
            <div className="flex gap-2">
              {COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => { setSelectedColor(color); setValue('color', color) }}
                  className={`h-7 w-7 rounded-full transition-all ${selectedColor === color ? 'ring-2 ring-offset-2 ring-primary scale-110' : 'hover:scale-105'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin ml-2" /> : null}
            הוסף חשבון
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
