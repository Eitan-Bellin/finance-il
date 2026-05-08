'use client'

import { useEffect, useState } from 'react'
import { Menu, TrendingUp } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Sidebar } from './sidebar'
import { createClient } from '@/lib/supabase/client'

interface HeaderProps {
  title: string
}

export function Header({ title }: HeaderProps) {
  const [userName, setUserName] = useState('')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.user_metadata?.full_name) {
        setUserName(data.user.user_metadata.full_name.split(' ')[0])
      }
    })
  }, [])

  return (
    <header className="h-16 border-b border-border bg-card flex items-center px-6 gap-4">
      {/* Mobile menu */}
      <Sheet>
        <SheetTrigger className="md:hidden inline-flex items-center justify-center rounded-md p-2 text-foreground hover:bg-accent hover:text-accent-foreground">
          <Menu className="h-5 w-5" />
        </SheetTrigger>
        <SheetContent side="right" className="p-0 w-60">
          <Sidebar />
        </SheetContent>
      </Sheet>

      <div className="flex items-center gap-2 md:hidden">
        <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
          <TrendingUp className="h-4 w-4 text-primary-foreground" />
        </div>
        <span className="font-bold">FinanceIL</span>
      </div>

      <h1 className="text-lg font-semibold hidden md:block">{title}</h1>

      <div className="mr-auto flex items-center gap-3">
        {userName && (
          <span className="text-sm text-muted-foreground hidden md:block">
            שלום, {userName}
          </span>
        )}
      </div>
    </header>
  )
}
