'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, BookOpen, ShoppingBasket,
  FileText, Download, Settings
} from 'lucide-react'

const nav = [
  { href: '/',            label: 'Дашборд',      icon: LayoutDashboard },
  { href: '/recipes',     label: 'Рецепты',       icon: BookOpen        },
  { href: '/ingredients', label: 'Ингредиенты',   icon: ShoppingBasket  },
  { href: '/documents',   label: 'Документы',     icon: FileText        },
  { href: '/export',      label: 'Экспорт CSV',   icon: Download        },
  { href: '/settings',    label: 'Настройки',     icon: Settings        },
]

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="w-56 border-r bg-card flex flex-col">
      <div className="p-5 border-b">
        <p className="font-bold text-primary">ТТК Эксперт</p>
        <p className="text-xs text-muted-foreground">Open Source · GDPR</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {nav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
              pathname === href
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
