'use client'

import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, ArrowDownCircle, ArrowUpCircle } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent } from '@/components/ui/card'
import { CategorySelect } from '@/components/features/transactions/category-select'
import type { Transaction, Category } from '@/types'

const fmt = (n: number) =>
  new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 }).format(n)

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')

  const fetchAll = useCallback(async () => {
    const [txRes, catRes] = await Promise.all([
      fetch('/api/transactions'),
      fetch('/api/categories'),
    ])
    const [txs, cats] = await Promise.all([txRes.json(), catRes.json()])
    setTransactions(txs)
    setCategories(cats)
    setLoading(false)
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const filtered = transactions.filter(tx => {
    const matchSearch = tx.description.toLowerCase().includes(search.toLowerCase())
    const matchType = filterType === 'all' || (filterType === 'income' ? tx.is_income : !tx.is_income)
    return matchSearch && matchType
  })

  const handleCategoryChange = async (txId: string, categoryId: string | null) => {
    await fetch(`/api/transactions/${txId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category_id: categoryId }),
    })
    setTransactions(prev =>
      prev.map(tx => tx.id === txId
        ? { ...tx, category_id: categoryId, category: categories.find(c => c.id === categoryId) }
        : tx
      )
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="תנועות" />
      <div className="flex-1 p-6">
        {/* פילטרים */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              className="pr-9"
              placeholder="חפש תנועה..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <Select value={filterType} onValueChange={v => setFilterType(v as typeof filterType)}>
            <SelectTrigger className="w-40">
              <Filter className="h-4 w-4 ml-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">הכל</SelectItem>
              <SelectItem value="income">הכנסות</SelectItem>
              <SelectItem value="expense">הוצאות</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <p className="text-sm text-muted-foreground mb-4">{filtered.length} תנועות</p>

        {loading ? (
          <div className="space-y-3">
            {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />)}
          </div>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center py-16 gap-3">
              <ArrowDownCircle className="h-10 w-10 text-muted-foreground/40" />
              <p className="text-muted-foreground">לא נמצאו תנועות</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtered.map((tx, i) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i * 0.02, 0.3) }}
              >
                <Card className="hover:shadow-sm transition-shadow">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className={`h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0 ${tx.is_income ? 'bg-green-100 dark:bg-green-950' : 'bg-red-100 dark:bg-red-950'}`}>
                      {tx.is_income
                        ? <ArrowUpCircle className="h-4 w-4 text-green-600" />
                        : <ArrowDownCircle className="h-4 w-4 text-red-500" />
                      }
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{tx.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(tx.date).toLocaleDateString('he-IL')}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <CategorySelect
                        categories={categories}
                        value={tx.category_id ?? null}
                        onChange={(id) => handleCategoryChange(tx.id, id)}
                      />
                      <p className={`text-sm font-bold w-24 text-left ${tx.is_income ? 'text-green-600' : 'text-red-500'}`}>
                        {tx.is_income ? '+' : '-'}{fmt(tx.amount)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
