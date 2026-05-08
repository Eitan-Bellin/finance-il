'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Category } from '@/types'

interface CategorySelectProps {
  categories: Category[]
  value: string | null
  onChange: (id: string | null) => void
}

export function CategorySelect({ categories, value, onChange }: CategorySelectProps) {
  return (
    <Select value={value ?? 'none'} onValueChange={v => onChange(v === 'none' ? null : v)}>
      <SelectTrigger className="h-7 text-xs w-36 border-dashed">
        <SelectValue placeholder="קטגוריה..." />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="none">ללא קטגוריה</SelectItem>
        {categories.filter(c => !c.is_income).map(cat => (
          <SelectItem key={cat.id} value={cat.id}>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
              {cat.name}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
