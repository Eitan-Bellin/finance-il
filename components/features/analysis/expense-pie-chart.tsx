'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface CategoryItem {
  id: string
  name: string
  color: string
  total: number
  percentage: number
}

const fmt = (n: number) =>
  new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 }).format(n)

export function ExpensePieChart({ data, totalExpenses }: { data: CategoryItem[]; totalExpenses: number }) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle className="text-base">הוצאות לפי קטגוריה</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-center h-64 text-muted-foreground text-sm">
          אין נתונים לחודש הנוכחי
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">הוצאות לפי קטגוריה — החודש</CardTitle>
        <p className="text-2xl font-bold">{fmt(totalExpenses)}</p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="total"
              nameKey="name"
            >
              {data.map((entry) => (
                <Cell key={entry.id} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => [typeof value === 'number' ? fmt(value) : value, '']}
              contentStyle={{ fontFamily: 'Heebo, sans-serif', fontSize: 12 }}
            />
            <Legend
              formatter={(value) => <span style={{ fontSize: 12, fontFamily: 'Heebo' }}>{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
