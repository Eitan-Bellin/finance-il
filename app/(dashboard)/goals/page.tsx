'use client'

import { useCallback, useEffect, useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { Target, Plus, Loader2, Trash2, Trophy } from 'lucide-react'
import confetti from 'canvas-confetti'
import { Header } from '@/components/layout/header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { goalSchema, type GoalForm } from '@/lib/validations'
import type { Goal } from '@/types'

const fmt = (n: number) =>
  new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 }).format(n)

const COLORS = ['#6366f1', '#22c55e', '#3b82f6', '#f97316', '#ec4899', '#eab308', '#8b5cf6', '#10b981']

function AddGoalDialog({ onAdded }: { onAdded: () => void }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [color, setColor] = useState(COLORS[0])

  const { register, handleSubmit, reset, formState: { errors } } = useForm<GoalForm>({
    resolver: zodResolver(goalSchema) as Resolver<GoalForm>,
  })

  const onSubmit = async (data: GoalForm) => {
    setLoading(true)
    try {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, color }),
      })
      if (!res.ok) throw new Error()
      toast.success('יעד נוסף בהצלחה!')
      reset()
      setOpen(false)
      onAdded()
    } catch {
      toast.error('שגיאה בהוספת היעד')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button><Plus className="h-4 w-4 ml-2" />הוסף יעד</Button>} />
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>יעד פיננסי חדש</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>שם היעד</Label>
            <Input placeholder='למשל: "קרן חירום"' {...register('name')} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>סכום יעד (₪)</Label>
            <Input type="number" placeholder="50000" {...register('target_amount')} />
            {errors.target_amount && <p className="text-sm text-destructive">{errors.target_amount.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>סכום נוכחי (₪)</Label>
            <Input type="number" placeholder="0" {...register('current_amount')} />
          </div>
          <div className="space-y-2">
            <Label>תאריך יעד (אופציונלי)</Label>
            <Input type="date" {...register('deadline')} />
          </div>
          <div className="space-y-2">
            <Label>צבע</Label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button key={c} type="button" onClick={() => setColor(c)}
                  className={`h-6 w-6 rounded-full transition-all ${color === c ? 'ring-2 ring-offset-2 ring-primary scale-110' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin ml-2" /> : null}
            צור יעד
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function GoalCard({ goal, onDeleted, onUpdated }: { goal: Goal; onDeleted: () => void; onUpdated: () => void }) {
  const [editAmount, setEditAmount] = useState(false)
  const [newAmount, setNewAmount] = useState(String(goal.current_amount))
  const progress = Math.min((goal.current_amount / goal.target_amount) * 100, 100)
  const isComplete = progress >= 100
  const monthsLeft = goal.deadline
    ? Math.max(0, Math.ceil((new Date(goal.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30)))
    : null
  const monthly = monthsLeft && monthsLeft > 0
    ? (goal.target_amount - goal.current_amount) / monthsLeft
    : null

  const handleUpdateAmount = async () => {
    const amount = parseFloat(newAmount)
    if (isNaN(amount)) return
    await fetch(`/api/goals/${goal.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current_amount: amount }),
    })
    if (amount >= goal.target_amount) {
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: [goal.color, '#22c55e', '#ffffff'] })
      toast.success('כל הכבוד! הגעת ליעד! 🎉')
    }
    setEditAmount(false)
    onUpdated()
  }

  const handleDelete = async () => {
    if (!confirm('למחוק את היעד?')) return
    await fetch(`/api/goals/${goal.id}`, { method: 'DELETE' })
    toast.success('היעד נמחק')
    onDeleted()
  }

  return (
    <Card className={`hover:shadow-md transition-shadow ${isComplete ? 'border-yellow-400 dark:border-yellow-600' : ''}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: goal.color + '20' }}>
              {isComplete
                ? <Trophy className="h-5 w-5" style={{ color: '#eab308' }} />
                : <Target className="h-5 w-5" style={{ color: goal.color }} />
              }
            </div>
            <div>
              <h3 className="font-semibold">{goal.name}</h3>
              {isComplete && <p className="text-xs text-yellow-500 font-medium">הושג! 🎉</p>}
            </div>
          </div>
          <Button size="sm" variant="ghost" onClick={handleDelete} className="text-destructive hover:text-destructive -mt-1">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">התקדמות</span>
            <span className="font-medium">{progress.toFixed(0)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{fmt(goal.current_amount)}</span>
            <span>{fmt(goal.target_amount)}</span>
          </div>
        </div>

        {monthly && (
          <p className="text-xs text-muted-foreground mb-3">
            נדרש לחסוך {fmt(monthly)} / חודש להגיע ליעד בעוד {monthsLeft} חודשים
          </p>
        )}

        {editAmount ? (
          <div className="flex gap-2">
            <Input
              type="number"
              value={newAmount}
              onChange={e => setNewAmount(e.target.value)}
              className="h-8 text-sm"
            />
            <Button size="sm" onClick={handleUpdateAmount}>שמור</Button>
            <Button size="sm" variant="ghost" onClick={() => setEditAmount(false)}>ביטול</Button>
          </div>
        ) : (
          <Button size="sm" variant="outline" className="w-full text-xs" onClick={() => setEditAmount(true)}>
            עדכן סכום
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)

  const fetchGoals = useCallback(async () => {
    const res = await fetch('/api/goals')
    setGoals(await res.json())
    setLoading(false)
  }, [])

  useEffect(() => { fetchGoals() }, [fetchGoals])

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="יעדים פיננסיים" />
      <div className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold">היעדים שלי</h2>
            <p className="text-muted-foreground text-sm mt-0.5">{goals.length} יעדים פעילים</p>
          </div>
          <AddGoalDialog onAdded={fetchGoals} />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)}
          </div>
        ) : goals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
              <Target className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-medium">עדיין אין יעדים</h3>
              <p className="text-muted-foreground text-sm mt-1">הגדר יעדים פיננסיים ועקוב אחרי ההתקדמות</p>
            </div>
            <AddGoalDialog onAdded={fetchGoals} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <AnimatePresence>
              {goals.map((goal, i) => (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <GoalCard goal={goal} onDeleted={fetchGoals} onUpdated={fetchGoals} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}
