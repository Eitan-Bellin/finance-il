# Design Reference — WOW Factor Implementation

## Design System Rules

### Typography
```css
/* fonts in globals.css */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Heebo:wght@400;500;600&display=swap');

:root {
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-hebrew: 'Heebo', system-ui, sans-serif;
}

html[lang="he"] {
  font-family: var(--font-hebrew);
}
```

### Color System (tailwind.config.ts)
```typescript
// תמיד הגדר design tokens — לא צבעים hard-coded
theme: {
  extend: {
    colors: {
      brand: {
        50: '#f0f9ff',
        500: '#0ea5e9',
        900: '#0c4a6e',
      }
    },
    fontFamily: {
      sans: ['Inter', 'system-ui', 'sans-serif'],
      hebrew: ['Heebo', 'system-ui', 'sans-serif'],
    }
  }
}
```

### Spacing Rule
- Use Tailwind spacing scale only
- Never arbitrary values unless unavoidable
- Consistent: `gap-4`, `p-6`, `mb-8`

---

## Landing Page — Full Implementation

### Lenis Smooth Scroll Setup
```typescript
// app/layout.tsx or providers/smooth-scroll.tsx
'use client'
import { useEffect } from 'react'
import Lenis from 'lenis'

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
    })

    function raf(time: number) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)

    return () => lenis.destroy()
  }, [])

  return <>{children}</>
}
```

### GSAP ScrollTrigger — Section Reveal
```typescript
'use client'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function RevealSection({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // כיבוי לmotion-sensitive users
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    gsap.fromTo(el,
      { opacity: 0, y: 60 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true,
        }
      }
    )

    return () => ScrollTrigger.getAll().forEach(t => t.kill())
  }, [])

  return <div ref={ref}>{children}</div>
}
```

### Text Reveal Animation (chars)
```typescript
'use client'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function TextReveal({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    // פצל לתווים
    const chars = text.split('').map(char =>
      `<span style="display:inline-block; overflow:hidden"><span class="char">${char === ' ' ? '&nbsp;' : char}</span></span>`
    )
    el.innerHTML = chars.join('')

    gsap.fromTo(el.querySelectorAll('.char'),
      { y: '100%' },
      {
        y: '0%',
        duration: 0.6,
        stagger: 0.03,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 80%', once: true }
      }
    )
  }, [text])

  return <h2 ref={ref} className={className}>{text}</h2>
}
```

### Magnetic Button
```typescript
'use client'
import { useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

export function MagneticButton({ children, className }: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 150, damping: 15 })
  const springY = useSpring(y, { stiffness: 150, damping: 15 })

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    x.set((e.clientX - centerX) * 0.3)
    y.set((e.clientY - centerY) * 0.3)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
    >
      {children}
    </motion.div>
  )
}
```

### Three.js Hero Object
```typescript
'use client'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export function HeroObject() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    // Scene setup
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, mount.clientWidth / mount.clientHeight, 0.1, 1000)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })

    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    mount.appendChild(renderer.domElement)

    // Geometry — החלף לפי הצורך
    const geometry = new THREE.IcosahedronGeometry(1, 1)
    const material = new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      wireframe: false,
      roughness: 0.3,
      metalness: 0.7,
    })
    const mesh = new THREE.Mesh(geometry, material)
    scene.add(mesh)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    const pointLight = new THREE.PointLight(0xffffff, 1)
    pointLight.position.set(5, 5, 5)
    scene.add(ambientLight, pointLight)

    camera.position.z = 3

    // Scroll-driven rotation
    let scrollY = 0
    const handleScroll = () => { scrollY = window.scrollY }
    window.addEventListener('scroll', handleScroll)

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate)
      mesh.rotation.x = scrollY * 0.001
      mesh.rotation.y += 0.005
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      window.removeEventListener('scroll', handleScroll)
      mount.removeChild(renderer.domElement)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [])

  return <div ref={mountRef} className="w-full h-full" />
}
```

---

## Web App — Full Implementation

### Skeleton Loader (never use spinners)
```typescript
import { Skeleton } from '@/components/ui/skeleton'

// כרטיס טעינה
export function CardSkeleton() {
  return (
    <div className="p-6 rounded-xl border space-y-4">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-20 w-full" />
      <div className="flex gap-2">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-8 w-20" />
      </div>
    </div>
  )
}

// רשימת שלדים
export function ListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-4 rounded-lg border">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  )
}
```

### Framer Motion Page Transition
```typescript
// components/shared/page-transition.tsx
'use client'
import { motion } from 'framer-motion'

const variants = {
  hidden: { opacity: 0, y: 20 },
  enter: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={variants}
      initial="hidden"
      animate="enter"
      exit="exit"
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  )
}
```

### Optimistic UI Pattern
```typescript
// hook לעדכון אופטימיסטי
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])

  const deleteTask = async (id: string) => {
    // עדכון מיידי ב-UI
    const prev = tasks
    setTasks(tasks.filter(t => t.id !== id))

    try {
      await deleteTaskFromDB(id)
    } catch {
      // החזרה אם נכשל
      setTasks(prev)
      toast.error('שגיאה במחיקת המשימה')
    }
  }

  return { tasks, deleteTask }
}
```

### Command Palette (⌘K)
```typescript
'use client'
import { useEffect, useState } from 'react'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'

export function CommandPalette() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen(open => !open)
      }
    }
    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="חפש פקודה..." />
      <CommandList>
        <CommandEmpty>לא נמצאו תוצאות.</CommandEmpty>
        <CommandGroup heading="ניווט">
          <CommandItem>דף הבית</CommandItem>
          <CommandItem>הגדרות</CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
```

### Empty State Component
```typescript
// components/shared/empty-state.tsx
import { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: {
    label: string
    onClick: () => void
  }
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="rounded-full bg-muted p-4 mb-4">
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-medium mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm max-w-sm mb-6">{description}</p>
      {action && (
        <Button onClick={action.onClick}>{action.label}</Button>
      )}
    </div>
  )
}
```

### Konfetti on Success
```typescript
import confetti from 'canvas-confetti'

export function triggerSuccess() {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#6366f1', '#8b5cf6', '#a78bfa'],
  })
}

// שימוש
const handleSubmit = async () => {
  await submitForm()
  triggerSuccess()
  toast.success('הצלחת! 🎉')
}
```

---

## Mobile (React Native) — Key Patterns

### Reanimated Fade-In
```typescript
import Animated, { FadeInDown } from 'react-native-reanimated'

export function AnimatedCard({ children, index }: { children: React.ReactNode; index: number }) {
  return (
    <Animated.View entering={FadeInDown.delay(index * 100).springify()}>
      {children}
    </Animated.View>
  )
}
```

### Haptic Feedback
```typescript
import * as Haptics from 'expo-haptics'

// על כפתור חשוב
const handlePress = async () => {
  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
  // המשך הפעולה
}

// על success
const handleSuccess = async () => {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
}
```

---

## RTL Support

### Tailwind RTL Setup
```bash
npm install tailwindcss-rtl
```

```typescript
// tailwind.config.ts
plugins: [require('tailwindcss-rtl')]
```

```html
<!-- שימוש — start/end במקום left/right -->
<div class="ps-4 pe-6 ms-auto text-start">
  <!-- ps = padding-start, pe = padding-end -->
  <!-- ms = margin-start -->
  <!-- text-start = text-right ב-RTL, text-left ב-LTR -->
</div>
```

### Dynamic dir in Next.js
```typescript
// app/[locale]/layout.tsx
import { getLocale } from 'next-intl/server'

export default async function Layout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale()
  return (
    <html lang={locale} dir={locale === 'he' ? 'rtl' : 'ltr'}>
      <body>{children}</body>
    </html>
  )
}
```

---

## Performance Rules for Animations

```typescript
// ✅ נכון — GPU accelerated
style={{ transform: 'translateX(10px)', opacity: 0.5 }}

// ❌ גורם ל-reflow — לעולם לא
style={{ left: '10px', top: '20px', width: '200px' }}

// ✅ will-change — רק כשצריך, לא על הכל
// הוסף לפני אנימציה, הסר אחריה
element.style.willChange = 'transform'
// ...אנימציה...
element.style.willChange = 'auto'

// ✅ prefers-reduced-motion תמיד
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
if (!prefersReduced) {
  // הפעל אנימציה
}
```
