import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus, FileText, BookOpen } from 'lucide-react'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)!
  const userId  = (session as any).user.id

  const [myRecipes, publicCount] = await Promise.all([
    prisma.recipe.count({ where: { authorId: userId } }),
    prisma.recipe.count({ where: { isPublic: true } }),
  ])

  const recent = await prisma.recipe.findMany({
    where: { authorId: userId },
    orderBy: { updatedAt: 'desc' },
    take: 5,
    select: { id: true, name: true, updatedAt: true, category: true },
  })

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Добро пожаловать!</h1>
          <p className="text-muted-foreground mt-1">
            Создавайте ТТК, калькуляционные карты и акты проработки
          </p>
        </div>
        <Button asChild>
          <Link href="/recipes/new">
            <Plus className="w-4 h-4 mr-2" /> Новая ТТК
          </Link>
        </Button>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border rounded-lg p-5 bg-card">
          <p className="text-3xl font-bold text-primary">{myRecipes}</p>
          <p className="text-muted-foreground text-sm mt-1">Мои рецепты</p>
        </div>
        <div className="border rounded-lg p-5 bg-card">
          <p className="text-3xl font-bold">{publicCount}</p>
          <p className="text-muted-foreground text-sm mt-1">Публичных рецептов</p>
        </div>
        <div className="border rounded-lg p-5 bg-card">
          <p className="text-3xl font-bold">3</p>
          <p className="text-muted-foreground text-sm mt-1">Типа документов PDF</p>
        </div>
      </div>

      {/* Быстрые действия */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Быстрые действия</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
            <Link href="/recipes/new">
              <Plus className="w-6 h-6" />
              <span>Создать ТТК</span>
            </Link>
          </Button>
          <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
            <Link href="/recipes">
              <BookOpen className="w-6 h-6" />
              <span>Все рецепты</span>
            </Link>
          </Button>
          <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
            <Link href="/ingredients">
              <FileText className="w-6 h-6" />
              <span>Ингредиенты</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Последние рецепты */}
      {recent.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">Последние изменения</h2>
          <div className="border rounded-lg divide-y bg-card">
            {recent.map((r) => (
              <Link
                key={r.id}
                href={`/recipes/${r.id}`}
                className="flex items-center justify-between p-3 hover:bg-muted/50 transition-colors"
              >
                <div>
                  <p className="font-medium text-sm">{r.name}</p>
                  {r.category && (
                    <p className="text-xs text-muted-foreground">{r.category}</p>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {new Date(r.updatedAt).toLocaleDateString('ru-RU')}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
