'use client'

import { useState } from 'react'
import { Building2, CreditCard, TrendingUp, RefreshCw, Upload, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { Account } from '@/types'

const typeLabels: Record<string, string> = {
  bank: 'בנק', credit: 'אשראי', broker: 'ברוקר', asset: 'נכס', liability: 'התחייבות',
}

const typeIcons: Record<string, React.ElementType> = {
  bank: Building2, credit: CreditCard, broker: TrendingUp, asset: Building2, liability: CreditCard,
}

const fmt = (n: number) =>
  new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 }).format(n)

interface AccountCardProps {
  account: Account
  onDeleted: () => void
  onSynced: () => void
}

const CSV_ACCOUNTS = ['meitav', 'interactive-brokers']
const MANUAL_ACCOUNTS = ['manual']

export function AccountCard({ account, onDeleted, onSynced }: AccountCardProps) {
  const [syncing, setSyncing] = useState(false)
  const Icon = typeIcons[account.type] ?? CreditCard
  const isCsv = CSV_ACCOUNTS.includes(account.institution)
  const isManual = MANUAL_ACCOUNTS.includes(account.institution)
  const canSync = !isCsv && !isManual

  const handleSync = async () => {
    setSyncing(true)
    try {
      const res = await fetch(`/api/sync/${account.id}`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success(`סונכרנו ${data.count} תנועות חדשות`)
      onSynced()
    } catch (e: unknown) {
      toast.error('שגיאה בסינכרון', { description: e instanceof Error ? e.message : 'נסה שוב' })
    } finally {
      setSyncing(false)
    }
  }

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const formData = new FormData()
    formData.append('file', file)
    formData.append('accountId', account.id)

    try {
      const res = await fetch('/api/import-csv', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success(`יובאו ${data.count} תנועות`)
      onSynced()
    } catch {
      toast.error('שגיאה בייבוא הקובץ')
    }
    e.target.value = ''
  }

  const handleDelete = async () => {
    if (!confirm('למחוק את החשבון וכל התנועות שלו?')) return
    const res = await fetch(`/api/accounts/${account.id}`, { method: 'DELETE' })
    if (res.ok) { toast.success('החשבון נמחק'); onDeleted() }
    else toast.error('שגיאה במחיקה')
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <div
            className="h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: account.color + '20' }}
          >
            <Icon className="h-5 w-5" style={{ color: account.color }} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-sm truncate">{account.name}</h3>
              <Badge variant="secondary" className="text-xs">{typeLabels[account.type]}</Badge>
            </div>

            <p className="text-2xl font-bold mb-1">{fmt(Number(account.balance))}</p>

            {account.last_sync_at && (
              <p className="text-xs text-muted-foreground">
                עודכן {new Date(account.last_sync_at).toLocaleDateString('he-IL')}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            {canSync && (
              <Button size="sm" variant="outline" onClick={handleSync} disabled={syncing} className="text-xs">
                <RefreshCw className={`h-3 w-3 ml-1 ${syncing ? 'animate-spin' : ''}`} />
                סנכרן
              </Button>
            )}

            {isCsv && (
              <label className="inline-flex items-center justify-center rounded-md border border-input bg-background px-3 py-1 text-xs font-medium hover:bg-accent hover:text-accent-foreground cursor-pointer transition-colors">
                <Upload className="h-3 w-3 ml-1" />
                ייבא CSV
                <input type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
              </label>
            )}

            <Button size="sm" variant="ghost" onClick={handleDelete} className="text-destructive hover:text-destructive text-xs">
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
