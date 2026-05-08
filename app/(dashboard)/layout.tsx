import { Sidebar } from '@/components/layout/sidebar'
import { CommandPalette } from '@/components/shared/command-palette'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
      <CommandPalette />
    </div>
  )
}
