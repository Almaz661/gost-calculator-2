'use client'

import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'
import { ALLERGEN_LABELS, UNIT_LABELS } from '@/lib/calculations'
import { Loader2 } from 'lucide-react'

const schema = z.object({
  name:            z.string().min(2, 'Минимум 2 символа'),
  unit:            z.enum(['G', 'KG', 'ML', 'L', 'PCS']),
  calories:        z.coerce.number().min(0),
  proteins:        z.coerce.number().min(0),
  fats:            z.coerce.number().min(0),
  carbs:           z.coerce.number().min(0),
  coldLossPercent: z.coerce.number().min(0).max(100),
  hotLossPercent:  z.coerce.number().min(0).max(100),
  pricePerUnit:    z.coerce.number().min(0),
  allergens:       z.array(z.string()).default([]),
  isPublic:        z.boolean().default(false),
})

type FormData = z.infer<typeof schema>

const ALLERGENS = Object.keys(ALLERGEN_LABELS)

interface Props {
  ingredientId?: string
  defaultValues?: Partial<FormData>
  onSuccess: () => void
}

export function IngredientForm({ ingredientId, defaultValues, onSuccess }: Props) {
  const { toast } = useToast()
  const isEditing = !!ingredientId

  const { register, control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      unit: 'KG',
      calories: 0, proteins: 0, fats: 0, carbs: 0,
      coldLossPercent: 0, hotLossPercent: 0,
      pricePerUnit: 0,
      allergens: [],
      isPublic: false,
      ...defaultValues,
    },
  })

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      const url    = isEditing ? `/api/ingredients/${ingredientId}` : '/api/ingredients'
      const method = isEditing ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error(await res.text())
      return res.json()
    },
    onSuccess: () => {
      toast({ title: isEditing ? 'Обновлено' : 'Добавлено' })
      onSuccess()
    },
    onError: (e: Error) => toast({ title: 'Ошибка', description: e.message, variant: 'destructive' }),
  })

  return (
    <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-5">

      {/* Название и единица */}
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2 space-y-1">
          <Label>Название *</Label>
          <Input {...register('name')} placeholder="Говядина (лопатка)" />
          {errors.name && <p className="text-destructive text-xs">{errors.name.message}</p>}
        </div>
        <div className="space-y-1">
          <Label>Единица</Label>
          <Controller
            control={control} name="unit"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(UNIT_LABELS).map(([v, l]) => (
                    <SelectItem key={v} value={v}>{l} ({v})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      {/* КБЖУ */}
      <div>
        <p className="text-sm font-medium mb-2">КБЖУ на 100 г / 100 мл</p>
        <div className="grid grid-cols-4 gap-3">
          {[
            { field: 'calories' as const, label: 'Калории, ккал' },
            { field: 'proteins' as const, label: 'Белки, г' },
            { field: 'fats'     as const, label: 'Жиры, г' },
            { field: 'carbs'    as const, label: 'Углеводы, г' },
          ].map(({ field, label }) => (
            <div key={field} className="space-y-1">
              <Label className="text-xs">{label}</Label>
              <Input {...register(field)} type="number" step="0.1" min="0" />
            </div>
          ))}
        </div>
      </div>

      {/* Потери */}
      <div>
        <p className="text-sm font-medium mb-2">Потери при обработке, %</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Холодная обработка</Label>
            <Input {...register('coldLossPercent')} type="number" step="0.1" min="0" max="100" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Термическая обработка</Label>
            <Input {...register('hotLossPercent')} type="number" step="0.1" min="0" max="100" />
          </div>
        </div>
      </div>

      {/* Цена */}
      <div className="space-y-1 max-w-xs">
        <Label>Цена за ед. (руб/кг, руб/л или руб/шт)</Label>
        <Input {...register('pricePerUnit')} type="number" step="0.01" min="0" />
      </div>

      {/* Аллергены */}
      <div>
        <p className="text-sm font-medium mb-2">Аллергены (ТР ТС 022/2011)</p>
        <Controller
          control={control} name="allergens"
          render={({ field }) => (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {ALLERGENS.map((allergen) => (
                <label key={allergen} className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox
                    checked={field.value.includes(allergen)}
                    onCheckedChange={(checked) => {
                      field.onChange(
                        checked
                          ? [...field.value, allergen]
                          : field.value.filter((a: string) => a !== allergen)
                      )
                    }}
                  />
                  {ALLERGEN_LABELS[allergen]}
                </label>
              ))}
            </div>
          )}
        />
      </div>

      {/* Публичность */}
      <Controller
        control={control} name="isPublic"
        render={({ field }) => (
          <div className="flex items-center gap-3">
            <Switch checked={field.value} onCheckedChange={field.onChange} id="isPublic" />
            <Label htmlFor="isPublic" className="cursor-pointer">
              Публичный ингредиент
              <span className="block text-xs text-muted-foreground">
                Будет доступен всем пользователям
              </span>
            </Label>
          </div>
        )}
      />

      <div className="flex justify-end gap-2 pt-2 border-t">
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {isEditing ? 'Сохранить' : 'Добавить ингредиент'}
        </Button>
      </div>
    </form>
  )
}
