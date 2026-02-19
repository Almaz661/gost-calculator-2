import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// GET /api/recipes?search=&category=&mine=false&page=1
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const { searchParams } = new URL(req.url)

  const search   = searchParams.get('search') || ''
  const category = searchParams.get('category') || ''
  const mine     = searchParams.get('mine') === 'true'
  const page     = Number(searchParams.get('page') || 1)
  const pageSize = 20

  const where: any = {
    AND: [
      mine && session
        ? { authorId: session.user.id }
        : { OR: [{ isPublic: true }, ...(session ? [{ authorId: session.user.id }] : [])] },
      search   ? { name: { contains: search, mode: 'insensitive' } } : {},
      category ? { category } : {},
    ],
  }

  const [items, total] = await prisma.$transaction([
    prisma.recipe.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        author: { select: { id: true, name: true } },
        _count: { select: { items: true } },
      },
    }),
    prisma.recipe.count({ where }),
  ])

  return NextResponse.json({ items, total, page, pageSize })
}

const recipeSchema = z.object({
  name:          z.string().min(2),
  number:        z.string().optional(),
  category:      z.string().optional(),
  description:   z.string().optional(),
  cookingMethod: z.string().optional(),
  servingRules:  z.string().optional(),
  storageRules:  z.string().optional(),
  organoleptics: z.object({
    appearance: z.string().optional(),
    color:      z.string().optional(),
    taste:      z.string().optional(),
    smell:      z.string().optional(),
    texture:    z.string().optional(),
  }).optional(),
  portionCount: z.number().int().positive().default(1),
  isPublic:     z.boolean().default(false),
  approvedBy:   z.string().optional(),
  approvedAt:   z.string().datetime().optional(),
  items: z.array(z.object({
    ingredientId: z.string(),
    bruttoGrams:  z.number().positive(),
    sortOrder:    z.number().int().default(0),
  })).min(1),
})

// POST /api/recipes
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { items, approvedAt, ...data } = recipeSchema.parse(body)

  const recipe = await prisma.recipe.create({
    data: {
      ...data,
      approvedAt: approvedAt ? new Date(approvedAt) : undefined,
      authorId: session.user.id,
      items: {
        create: items.map((item, i) => ({ ...item, sortOrder: i })),
      },
    },
    include: { items: { include: { ingredient: true } } },
  })

  return NextResponse.json(recipe, { status: 201 })
}
