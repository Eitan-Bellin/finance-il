'use client'

import { useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CreditCard } from 'lucide-react'
import { Header } from '@/components/layout/header'
import { AccountCard } from '@/components/features/accounts/account-card'
import { AddAccountDialog } from '@/components/features/accounts/add-account-dialog'
import { Skeleton } from '@/components/ui/skeleton'
import type { Account } from '@/types'

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)

  const fetchAccounts = useCallback(async () => {
    const res = await fetch('/api/accounts')
    const data = await res.json()
    setAccounts(data)
    setLoading(false)
  }, [])

  useEffect(() => { fetchAccounts() }, [fetchAccounts])

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="חשבונות" />
      <div className="flex-1 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold">החשבונות שלי</h2>
            <p className="text-muted-foreground text-sm mt-0.5">
              {accounts.length} חשבונות מחוברים
            </p>
          </div>
          <AddAccountDialog onAdded={fetchAccounts} />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        ) : accounts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center">
              <CreditCard className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-medium">עדיין אין חשבונות</h3>
              <p className="text-muted-foreground text-sm mt-1">חבר את הבנק, כרטיס האשראי או תיק ההשקעות שלך</p>
            </div>
            <AddAccountDialog onAdded={fetchAccounts} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <AnimatePresence>
              {accounts.map((account, i) => (
                <motion.div
                  key={account.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <AccountCard
                    account={account}
                    onDeleted={fetchAccounts}
                    onSynced={fetchAccounts}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}
