import Link from 'next/link'
import { CreditCard, Building2, TrendingUp, Plus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Account } from '@/types'

const typeLabels: Record<string, string> = {
  bank: 'בנק', credit: 'אשראי', broker: 'ברוקר', asset: 'נכס', liability: 'התחייבות',
}

const typeIcons: Record<string, React.ElementType> = {
  bank: Building2, credit: CreditCard, broker: TrendingUp, asset: Building2, liability: CreditCard,
}

const fmt = (n: number) =>
  new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 }).format(n)

export function AccountsList({ accounts }: { accounts: Account[] }) {
  if (accounts.length === 0) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">חשבונות</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center py-10 text-center gap-3">
          <CreditCard className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground text-sm">עדיין לא חיברת חשבונות</p>
          <Link href="/accounts">
            <Button size="sm" variant="outline">
              <Plus className="h-4 w-4 ml-1" />
              חבר חשבון
            </Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base">חשבונות</CardTitle>
        <Link href="/accounts">
          <Button size="sm" variant="ghost" className="text-xs text-muted-foreground">
            הכל
          </Button>
        </Link>
      </CardHeader>
      <CardContent className="space-y-3">
        {accounts.slice(0, 5).map((account) => {
          const Icon = typeIcons[account.type] ?? CreditCard
          return (
            <div key={account.id} className="flex items-center gap-3">
              <div
                className="h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: account.color + '20' }}
              >
                <Icon className="h-4 w-4" style={{ color: account.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{account.name}</p>
                <Badge variant="secondary" className="text-xs mt-0.5">{typeLabels[account.type]}</Badge>
              </div>
              <p className={`text-sm font-semibold ${account.type === 'liability' || Number(account.balance) < 0 ? 'text-red-500' : 'text-foreground'}`}>
                {fmt(Number(account.balance))}
              </p>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
