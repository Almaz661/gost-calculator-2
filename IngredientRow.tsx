'use client'

import { Controller } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { IngredientCalcResult } from '@/lib/calculations'
import { Trash2 } from 'lucide-react'

interface Props {
  index: number
  control: any
  register: any
  errors: any
  ingredients: any[]
  calcResult: IngredientCalcResult | null
  onRemove: () => void
}

export function IngredientRow({ index, control, register, errors, ingredients, calcResult, onRemove }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[2fr_90px_90px_90px_80px_36px] gap-2 items-center py-1 border-b border-dashed last:border-0">

      {/* Выбор ингредиента */}
      <div>
        <Controller
          control={control}
          name={`items.${index}.ingredientId`}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className={errors.items?.[index]?.ingredientId ? 'border-destructive' : ''}>
                <SelectValue placeholder="Выберите ингредиент..." />
              </SelectTrigger>
              <SelectContent>
                {ingredients.map((ing: any) => (
                  <SelectItem key={ing.id} value={ing.id}>
                    {ing.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.items?.[index]?.ingredientId && (
          <p className="text-destructive text-xs mt-0.5">
            {errors.items[index].ingredientId.message}
          </p>
        )}
      </div>

      {/* Брутто */}
      <div>
        <Input
          {...register(`items.${index}.bruttoGrams`)}
          type="number"
          step="0.1"
          min="0"
          placeholder="0"
          className={`text-center ${errors.items?.[index]?.bruttoGrams ? 'border-destructive' : ''}`}
        />
      </div>

      {/* Нетто (авто) */}
      <div className="text-center text-sm text-muted-foreground bg-muted rounded-md h-9 flex items-center justify-center">
        {calcResult ? calcResult.nettoGrams : '—'}
      </div>

      {/* Выход (авто) */}
      <div className="text-center text-sm text-muted-foreground bg-muted rounded-md h-9 flex items-center justify-center">
        {calcResult ? calcResult.afterHotGrams : '—'}
      </div>

      {/* Себестоимость */}
      <div className="text-center text-sm text-muted-foreground bg-muted rounded-md h-9 flex items-center justify-center">
        {calcResult ? `${calcResult.cost} ₽` : '—'}
      </div>

      {/* Удалить */}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onRemove}
        className="text-muted-foreground hover:text-destructive"
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  )
}
