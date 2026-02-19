import Link from 'next/link'
import { formatDate, formatPrice } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Globe, Lock, UtensilsCrossed } from 'lucide-react'

interface Props {
  recipe: {
    id: string
    name: string
    number?: string | null
    category?: string | null
    isPublic: boolean
    portionCount: number
    createdAt: string
    author: { name?: string | null }
    _count: { items: number }
  }
  isOwner?: boolean
}

export function RecipeCard({ recipe, isOwner }: Props) {
  return (
    <Link href={`/recipes/${recipe.id}`} className="block group">
      <div className="border rounded-lg p-4 hover:border-primary/50 hover:shadow-sm transition-all bg-card">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold truncate group-hover:text-primary transition-colors">
              {recipe.name}
            </p>
            {recipe.number && (
              <p className="text-xs text-muted-foreground mt-0.5">{recipe.number}</p>
            )}
          </div>
          <div className="flex-shrink-0">
            {recipe.isPublic
              ? <Globe className="w-4 h-4 text-muted-foreground" />
              : <Lock  className="w-4 h-4 text-muted-foreground" />}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3">
          {recipe.category && (
            <Badge variant="secondary" className="text-xs">{recipe.category}</Badge>
          )}
          <Badge variant="outline" className="text-xs">
            <UtensilsCrossed className="w-3 h-3 mr-1" />
            {recipe._count.items} ингр.
          </Badge>
          <Badge variant="outline" className="text-xs">
            {recipe.portionCount} порц.
          </Badge>
        </div>

        <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
          <span>{recipe.author.name}</span>
          <span>{formatDate(recipe.createdAt)}</span>
        </div>
      </div>
    </Link>
  )
}
