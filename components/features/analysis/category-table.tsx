import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

interface CategoryItem {
  id: string
  name: string
  color: string
  total: number
  percentage: number
}

const fmt = (n: number) =>
  new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 }).format(n)

export function CategoryTable({ data }: { data: CategoryItem[] }) {
  if (data.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">פירוט קטגוריות</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.map((cat) => (
            <div key={cat.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="font-medium">{cat.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground text-xs">{cat.percentage.toFixed(1)}%</span>
                  <span className="font-semibold w-24 text-left">{fmt(cat.total)}</span>
                </div>
              </div>
              <Progress value={cat.percentage} className="h-1.5" style={{ '--progress-color': cat.color } as React.CSSProperties} />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
