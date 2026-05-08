'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  TrendingUp, LayoutDashboard, CreditCard, ArrowLeftRight,
  BarChart3, Target, LogOut, ChevronLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

const navItems = [
  { href: '/dashboard', label: 'סקירה כללית', icon: LayoutDashboard },
  { href: '/accounts', label: 'חשבונות', icon: CreditCard },
  { href: '/transactions', label: 'תנועות', icon: ArrowLeftRight },
  { href: '/analysis', label: 'ניתוח', icon: BarChart3 },
  { href: '/goals', label: 'יעדים', icon: Target },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success('התנתקת בהצלחה')
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="hidden md:flex flex-col w-60 min-h-screen bg-card border-l border-border">
      {/* לוגו */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-border">
        <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
          <TrendingUp className="h-5 w-5 text-primary-foreground" />
        </div>
        <span className="font-bold text-lg">FinanceIL</span>
      </div>

      {/* ניווט */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: -2 }}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                <item.icon className="h-4 w-4 flex-shrink-0" />
                {item.label}
                {isActive && <ChevronLeft className="h-3 w-3 mr-auto" />}
              </motion.div>
            </Link>
          )
        })}
      </nav>

      {/* התנתקות */}
      <div className="px-3 py-4 border-t border-border">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors w-full"
        >
          <LogOut className="h-4 w-4" />
          התנתק
        </button>
      </div>
    </aside>
  )
}
