import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center text-center p-4">
      <div className="space-y-4">
        <p className="text-6xl font-bold text-muted-foreground/30">404</p>
        <h1 className="text-xl font-semibold">Страница не найдена</h1>
        <p className="text-muted-foreground">Запрашиваемой страницы не существует</p>
        <Button asChild><Link href="/">На главную</Link></Button>
      </div>
    </div>
  )
}
