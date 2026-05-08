'use client'

import { useEffect } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { useReducedMotion } from '@/hooks/use-reduced-motion'

interface NetWorthCardProps {
  netWorth: number
  totalAssets: number
  totalLiabilities: number
}

const fmt = (n: number) =>
  new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 0 }).format(n)

function AnimatedNumber({ value }: { value: number }) {
  const prefersReduced = useReducedMotion()
  const motionValue = useMotionValue(prefersReduced ? value : 0)
  const spring = useSpring(motionValue, { stiffness: 60, damping: 20 })
  const display = useTransform(spring, (v) => fmt(v))

  useEffect(() => {
    motionValue.set(value)
  }, [value, motionValue])

  if (prefersReduced) return <span>{fmt(value)}</span>
  return <motion.span>{display}</motion.span>
}

export function NetWorthCard({ netWorth, totalAssets, totalLiabilities }: NetWorthCardProps) {
  const isPositive = netWorth >= 0

  return (
    <Card className="col-span-full bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-0 shadow-lg">
      <CardContent className="p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="text-primary-foreground/70 text-sm font-medium mb-1">שווי נטו כולל</p>
            <div className="text-4xl md:text-5xl font-bold tracking-tight">
              <AnimatedNumber value={netWorth} />
            </div>
            <div className="flex items-center gap-1 mt-2">
              {isPositive
                ? <TrendingUp className="h-4 w-4 text-green-300" />
                : <TrendingDown className="h-4 w-4 text-red-300" />
              }
              <span className="text-sm text-primary-foreground/80">
                {isPositive ? 'מצב פיננסי חיובי' : 'מצב פיננסי שלילי'}
              </span>
            </div>
          </div>

          <div className="flex gap-8">
            <div className="text-center">
              <p className="text-primary-foreground/60 text-xs mb-1">סך נכסים</p>
              <p className="text-xl font-semibold text-green-300">{fmt(totalAssets)}</p>
            </div>
            <div className="text-center">
              <p className="text-primary-foreground/60 text-xs mb-1">סך התחייבויות</p>
              <p className="text-xl font-semibold text-red-300">{fmt(totalLiabilities)}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
