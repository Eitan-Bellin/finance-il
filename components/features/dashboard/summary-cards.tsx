import { ArrowDownCircle, ArrowUpCircle, Wallet, PiggyBank } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

const fmt = (n: number) =>
  new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 }).format(n)

interface SummaryCardsProps {
  monthlyIncome: number
  monthlyExpenses: number
  savings: number
  accountsCount: number
}

export function SummaryCards({ monthlyIncome, monthlyExpenses, savings, accountsCount }: SummaryCardsProps) {
  const cards = [
    {
      label: 'הכנסות החודש',
      value: fmt(monthlyIncome),
      icon: ArrowUpCircle,
      color: 'text-green-500',
      bg: 'bg-green-50 dark:bg-green-950/30',
    },
    {
      label: 'הוצאות החודש',
      value: fmt(monthlyExpenses),
      icon: ArrowDownCircle,
      color: 'text-red-500',
      bg: 'bg-red-50 dark:bg-red-950/30',
    },
    {
      label: 'חיסכון החודש',
      value: fmt(savings),
      icon: PiggyBank,
      color: savings >= 0 ? 'text-blue-500' : 'text-orange-500',
      bg: savings >= 0 ? 'bg-blue-50 dark:bg-blue-950/30' : 'bg-orange-50 dark:bg-orange-950/30',
    },
    {
      label: 'חשבונות מחוברים',
      value: String(accountsCount),
      icon: Wallet,
      color: 'text-purple-500',
      bg: 'bg-purple-50 dark:bg-purple-950/30',
    },
  ]

  return (
    <>
      {cards.map((card) => (
        <Card key={card.label} className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <div className={`h-9 w-9 rounded-lg ${card.bg} flex items-center justify-center`}>
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
            </div>
            <p className="text-2xl font-bold">{card.value}</p>
          </CardContent>
        </Card>
      ))}
    </>
  )
}
