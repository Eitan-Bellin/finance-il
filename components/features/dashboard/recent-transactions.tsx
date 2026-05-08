import Link from 'next/link'
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface Tx {
  id: string
  description: string
  amount: number
  is_income: boolean
  date: string
  category?: { name: string; color: string } | null
  account?: { name: string } | null
}

const fmt = (n: number) =>
  new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 }).format(Math.abs(n))

export function RecentTransactions({ transactions }: { transactions: Tx[] }) {
  if (transactions.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle className="text-base">תנועות אחרונות</CardTitle></CardHeader>
        <CardContent className="flex flex-col items-center py-10 text-center gap-2">
          <ArrowDownCircle className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground text-sm">אין תנועות עדיין</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base">תנועות אחרונות</CardTitle>
        <Link href="/transactions">
          <Button size="sm" variant="ghost" className="text-xs text-muted-foreground">הכל</Button>
        </Link>
      </CardHeader>
      <CardContent className="space-y-3">
        {transactions.map((tx) => (
          <div key={tx.id} className="flex items-center gap-3">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${tx.is_income ? 'bg-green-100 dark:bg-green-950' : 'bg-red-100 dark:bg-red-950'}`}>
              {tx.is_income
                ? <ArrowUpCircle className="h-4 w-4 text-green-600" />
                : <ArrowDownCircle className="h-4 w-4 text-red-500" />
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{tx.description}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-xs text-muted-foreground">{new Date(tx.date).toLocaleDateString('he-IL')}</span>
                {tx.category && (
                  <Badge variant="secondary" className="text-xs py-0">
                    {tx.category.name}
                  </Badge>
                )}
              </div>
            </div>
            <p className={`text-sm font-semibold ${tx.is_income ? 'text-green-600' : 'text-red-500'}`}>
              {tx.is_income ? '+' : '-'}{fmt(tx.amount)}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
