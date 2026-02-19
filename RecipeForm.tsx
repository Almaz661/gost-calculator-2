'use client'

import { useEffect } from 'react'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { NutritionPanel } from '@/components/recipe/NutritionPanel'
import { IngredientRow } from './IngredientRow'
import { calcIngredient, calcRecipeTotals, CATEGORIES } from '@/lib/calculations'
import { useToast } from '@/components/ui/use-toast'
import { Loader2, Plus } from 'lucide-react'

const recipeSchema = z.object({
  name:          z.string().min(2, 'Минимум 2 символа'),
  number:        z.string().optional(),
  category:      z.string().optional(),
  description:   z.string().optional(),
  cookingMethod: z.string().optional(),
  servingRules:  z.string().optional(),
  storageRules:  z.string().optional(),
  portionCount:  z.coerce.number().int().positive('Должно быть больше 0'),
  isPublic:      z.boolean(),
  approvedBy:    z.string().optional(),
  appearance:    z.string().optional(),
  color:         z.string().optional(),
  taste:         z.string().optional(),
  smell:         z.string().optional(),
  texture:       z.string().optional(),
  items: z.array(z.object({
    ingredientId: z.string().min(1, 'Выберите ингредиент'),
    bruttoGrams:  z.coerce.number().positive('Масса должна быть > 0'),
  })).min(1, 'Добавьте хотя бы один ингредиент'),
})

type RecipeFormData = z.infer<typeof recipeSchema>

export function RecipeForm({ recipeId }: { recipeId?: string }) {
  const router = useRouter()
  const qc = useQueryClient()
  const { toast } = useToast()
  const isEditing = !!recipeId

  const { data: existing } = useQuery({
    queryKey: ['recipe', recipeId],
    queryFn: () => fetch(`/api/recipes/${recipeId}`).then((r) => r.json()),
    enabled: isEditing,
  })

  const { data: ingredientsData } = useQuery({
    queryKey: ['ingredients'],
    queryFn: () => fetch('/api/ingredients?pageSize=500').then((r) => r.json()),
    staleTime: 5 * 60 * 1000,
  })
  const ingredients = ingredientsData?.items || []

  const form = useForm<RecipeFormData>({
    resolver: zodResolver(recipeSchema),
    defaultValues: {
      portionCount: 1,
      isPublic: false,
      items: [],
    },
  })
  const { register, control, handleSubmit, watch, formState: { errors }, reset } = form

  useEffect(() => {
    if (!existing) return
    reset({
      name:          existing.name,
      number:        existing.number || '',
      category:      existing.category || '',
      description:   existing.description || '',
      cookingMethod: existing.cookingMethod || '',
      servingRules:  existing.servingRules || '',
      storageRules:  existing.storageRules || '',
      portionCount:  existing.portionCount,
      isPublic:      existing.isPublic,
      approvedBy:    existing.approvedBy || '',
      appearance:    existing.organoleptics?.appearance || '',
      color:         existing.organoleptics?.color || '',
      taste:         existing.organoleptics?.taste || '',
      smell:         existing.organoleptics?.smell || '',
      texture:       existing.organoleptics?.texture || '',
      items: existing.items.map((i: any) => ({
        ingredientId: i.ingredientId,
        bruttoGrams: i.bruttoGrams,
      })),
    })
  }, [existing, reset])

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })

  const watchedItems  = watch('items')
  const portionCount  = watch('portionCount')

  const calcResults = (watchedItems || []).map((item) => {
    const ing = ingredients.find((i: any) => i.id === item.ingredientId)
    if (!ing || !item.bruttoGrams) return null
    return calcIngredient({
      bruttoGrams:     Number(item.bruttoGrams),
      coldLossPercent: ing.coldLossPercent,
      hotLossPercent:  ing.hotLossPercent,
      calories:        ing.calories,
      proteins:        ing.proteins,
      fats:            ing.fats,
      carbs:           ing.carbs,
      pricePerUnit:    ing.pricePerUnit,
      unit:            ing.unit,
    })
  })
  const validCalcResults = calcResults.filter(Boolean) as any[]
  const totals = validCalcResults.length > 0
    ? calcRecipeTotals(validCalcResults, portionCount || 1)
    : null

  const saveMutation = useMutation({
    mutationFn: async (data: RecipeFormData) => {
      const url    = isEditing ? `/api/recipes/${recipeId}` : '/api/recipes'
      const method = isEditing ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          organoleptics: {
            appearance: data.appearance,
            color:      data.color,
            taste:      data.taste,
            smell:      data.smell,
            texture:    data.texture,
          },
        }),
      })
      if (!res.ok) throw new Error(await res.text())
      return res.json()
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['recipes'] })
      toast({ title: 'Сохранено', description: 'ТТК успешно сохранена' })
      router.push(`/recipes/${data.id}`)
    },
    onError: (e: Error) => {
      toast({ title: 'Ошибка', description: e.message, variant: 'destructive' })
    },
  })

  return (
    <form onSubmit={handleSubmit((d) => saveMutation.mutate(d))} className="space-y-8">

      {/* ── Шапка рецепта ── */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Основная информация</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 space-y-1">
            <Label>Наименование блюда *</Label>
            <Input {...register('name')} placeholder="Борщ украинский с говядиной" />
            {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
          </div>
          <div className="space-y-1">
            <Label>Номер ТТК</Label>
            <Input {...register('number')} placeholder="ТТК-001" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>Категория блюда</Label>
            <Controller
              control={control}
              name="category"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue placeholder="Выберите категорию" /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="space-y-1">
            <Label>Количество порций в закладке</Label>
            <Input {...register('portionCount')} type="number" min={1} />
            {errors.portionCount && <p className="text-destructive text-sm">{errors.portionCount.message}</p>}
          </div>
        </div>

        <div className="space-y-1">
          <Label>Краткое описание</Label>
          <Textarea {...register('description')} rows={2} placeholder="Традиционное первое блюдо..." />
        </div>
      </section>

      {/* ── Ингредиенты ── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Ингредиенты</h2>
          <span className="text-sm text-muted-foreground">
            Нетто и выход рассчитываются автоматически
          </span>
        </div>

        <div className="hidden md:grid grid-cols-[2fr_90px_90px_90px_80px_36px] gap-2 px-2 pb-1 border-b text-xs text-muted-foreground">
          <span>Ингредиент</span>
          <span className="text-center">Брутто, г</span>
          <span className="text-center">Нетто, г</span>
          <span className="text-center">Выход, г</span>
          <span className="text-center">Цена, ₽</span>
          <span />
        </div>

        <div className="space-y-2">
          {fields.map((field, index) => (
            <IngredientRow
              key={field.id}
              index={index}
              control={control}
              register={register}
              errors={errors}
              ingredients={ingredients}
              calcResult={calcResults[index] || null}
              onRemove={() => remove(index)}
            />
          ))}
        </div>

        {errors.items?.root && (
          <p className="text-destructive text-sm">{errors.items.root.message}</p>
        )}
        {typeof errors.items?.message === 'string' && (
          <p className="text-destructive text-sm">{errors.items.message}</p>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ ingredientId: '', bruttoGrams: 0 })}
          className="mt-1"
        >
          <Plus className="w-4 h-4 mr-1" /> Добавить ингредиент
        </Button>
      </section>

      {/* ── КБЖУ ── */}
      {totals && <NutritionPanel totals={totals} />}

      {/* ── Технология ── */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Технология и хранение</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label>Технология приготовления</Label>
            <Textarea {...register('cookingMethod')} rows={5} placeholder="Описание технологического процесса..." />
          </div>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label>Правила подачи</Label>
              <Textarea {...register('servingRules')} rows={2} />
            </div>
            <div className="space-y-1">
              <Label>Условия хранения</Label>
              <Textarea {...register('storageRules')} rows={2} />
            </div>
          </div>
        </div>
      </section>

      {/* ── Органолептика ── */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Органолептические показатели</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { field: 'appearance' as const, label: 'Внешний вид' },
            { field: 'color'      as const, label: 'Цвет' },
            { field: 'taste'      as const, label: 'Вкус' },
            { field: 'smell'      as const, label: 'Запах' },
            { field: 'texture'    as const, label: 'Консистенция' },
          ].map(({ field, label }) => (
            <div key={field} className="space-y-1">
              <Label>{label}</Label>
              <Input {...register(field)} />
            </div>
          ))}
        </div>
      </section>

      {/* ── Публикация ── */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Публикация и утверждение</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="space-y-1">
            <Label>Утверждено (ФИО)</Label>
            <Input {...register('approvedBy')} placeholder="Иванов И.И." />
          </div>
          <Controller
            control={control}
            name="isPublic"
            render={({ field }) => (
              <div className="flex items-center gap-3 pt-5">
                <Switch checked={field.value} onCheckedChange={field.onChange} id="isPublic" />
                <Label htmlFor="isPublic" className="cursor-pointer">
                  Публичный рецепт
                  <span className="block text-xs text-muted-foreground">
                    Виден всем пользователям сервиса
                  </span>
                </Label>
              </div>
            )}
          />
        </div>
      </section>

      {/* ── Кнопки ── */}
      <div className="flex justify-end gap-3 pt-2 border-t">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Отмена
        </Button>
        <Button type="submit" disabled={saveMutation.isPending}>
          {saveMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {isEditing ? 'Сохранить изменения' : 'Создать ТТК'}
        </Button>
      </div>
    </form>
  )
}
