'use client'

import { RecipeTotals, DAILY_NORMS } from '@/lib/calculations'
import { formatPrice } from '@/lib/utils'

interface Props { totals: RecipeTotals }

function NutritionBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all ${color}`}
        style={{ width: `${Math.min(pct, 100)}%` }}
      />
    </div>
  )
}

export function NutritionPanel({ totals }: Props) {
  return (
    <section className="rounded-lg border bg-card p-5 space-y-4">
      <h2 className="text-base font-semibold">
        Пищевая ценность и себестоимость
        <span className="text-xs font-normal text-muted-foreground ml-2">
          (рассчитывается автоматически)
        </span>
      </h2>

      {/* КБЖУ */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Калории',   value: `${totals.totalCalories} ккал`,  pct: totals.pctCalories, color: 'bg-orange-400' },
          { label: 'Белки',     value: `${totals.totalProteins} г`,     pct: totals.pctProteins, color: 'bg-blue-400' },
          { label: 'Жиры',      value: `${totals.totalFats} г`,         pct: totals.pctFats,     color: 'bg-yellow-400' },
          { label: 'Углеводы',  value: `${totals.totalCarbs} г`,        pct: totals.pctCarbs,    color: 'bg-green-400' },
        ].map(({ label, value, pct, color }) => (
          <div key={label} className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{label}</span>
              <span className="font-medium">{value}</span>
            </div>
            <NutritionBar pct={pct} color={color} />
            <p className="text-xs text-muted-foreground text-right">{pct}% от нормы</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        * Нормы по МР 2.3.1.2432-08: белки {DAILY_NORMS.proteins} г,
        жиры {DAILY_NORMS.fats} г, углеводы {DAILY_NORMS.carbs} г,
        калории {DAILY_NORMS.calories} ккал
      </p>

      {/* Себестоимость */}
      <div className="flex flex-wrap gap-6 pt-2 border-t">
        <div>
          <p className="text-xs text-muted-foreground">Себестоимость закладки</p>
          <p className="text-lg font-semibold">{formatPrice(totals.totalCost)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">На порцию</p>
          <p className="text-lg font-semibold">{formatPrice(totals.costPerPortion)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">С наценкой 200%</p>
          <p className="text-lg font-semibold text-primary">
            {formatPrice(totals.priceWithMarkup(200))}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Выход блюда</p>
          <p className="text-lg font-semibold">{totals.totalYield} г</p>
        </div>
      </div>
    </section>
  )
}
