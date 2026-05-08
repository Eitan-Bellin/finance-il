'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Account } from '@/types'

export function useAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAccounts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/accounts')
      if (!res.ok) throw new Error('שגיאה בטעינת החשבונות')
      setAccounts(await res.json())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'שגיאה לא ידועה')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAccounts() }, [fetchAccounts])

  return { accounts, loading, error, refetch: fetchAccounts }
}
