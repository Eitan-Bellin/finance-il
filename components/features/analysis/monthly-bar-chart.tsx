'use client'

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface MonthlyItem {
  month: string
  income: number
  expenses: number
}

const fmt = (n: number) =>
  new Intl.NumberFormat('he-IL', { maximumFractionDigits: 0 }).format(n)

export function MonthlyBarChart({ data }: { data: MonthlyItem[] }) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle className="text-base">הכנסות מול הוצאות</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-center h-64 text-muted-foreground text-sm">
          אין נתונים
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">הכנסות מול הוצאות — 6 חודשים</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fontFamily: 'Heebo' }} />
            <YAxis tickFormatter={fmt} tick={{ fontSize: 11 }} width={60} />
            <Tooltip
              formatter={(value) => [typeof value === 'number' ? fmt(value) + ' ₪' : value, '']}
              contentStyle={{ fontFamily: 'Heebo, sans-serif', fontSize: 12 }}
            />
            <Legend formatter={(v) => v === 'income' ? 'הכנסות' : 'הוצאות'} />
            <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} name="income" />
            <Bar dataKey="expenses" fill="#ef4444" radius={[4, 4, 0, 0]} name="expenses" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
