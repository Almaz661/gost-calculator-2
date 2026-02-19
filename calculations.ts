/**
 * Расчёты для ТТК по ГОСТ Р 53105-2008
 * Суточные нормы по МР 2.3.1.2432-08 (взрослые 18-59 лет, умеренная активность)
 */

export const DAILY_NORMS = {
  calories: 2500,
  proteins: 75,
  fats: 90,
  carbs: 365,
} as const

export const ALLERGEN_LABELS: Record<string, string> = {
  GLUTEN:      'Глютен',
  CRUSTACEANS: 'Ракообразные',
  EGGS:        'Яйца',
  FISH:        'Рыба',
  PEANUTS:     'Арахис',
  SOY:         'Соя',
  MILK:        'Молоко',
  NUTS:        'Орехи',
  CELERY:      'Сельдерей',
  MUSTARD:     'Горчица',
  SESAME:      'Кунжут',
  SULPHITES:   'Сульфиты',
  LUPIN:       'Люпин',
  MOLLUSCS:    'Моллюски',
}

export const UNIT_LABELS: Record<string, string> = {
  G:   'г',
  KG:  'кг',
  ML:  'мл',
  L:   'л',
  PCS: 'шт',
}

export const CATEGORIES = [
  'Холодные закуски',
  'Салаты',
  'Первые блюда',
  'Вторые блюда',
  'Гарниры',
  'Соусы',
  'Мучные блюда',
  'Сладкие блюда',
  'Напитки',
  'Хлебобулочные изделия',
  'Полуфабрикаты',
  'Прочее',
]

export interface IngredientCalcInput {
  bruttoGrams: number
  coldLossPercent: number
  hotLossPercent: number
  calories: number
  proteins: number
  fats: number
  carbs: number
  pricePerUnit: number // руб/кг (или руб/л, руб/шт)
  unit: string
}

export interface IngredientCalcResult {
  nettoGrams: number
  afterHotGrams: number
  calories: number
  proteins: number
  fats: number
  carbs: number
  cost: number // руб
}

/** Расчёт одного ингредиента */
export function calcIngredient(input: IngredientCalcInput): IngredientCalcResult {
  const { bruttoGrams, coldLossPercent, hotLossPercent,
          calories, proteins, fats, carbs, pricePerUnit, unit } = input

  // Нетто = брутто × (1 − потери_холод / 100)
  const nettoGrams = bruttoGrams * (1 - coldLossPercent / 100)

  // Выход (после термообработки)
  const afterHotGrams = nettoGrams * (1 - hotLossPercent / 100)

  // КБЖУ считаем от нетто
  const factor = nettoGrams / 100

  // Себестоимость:
  // pricePerUnit в руб/кг → руб/г = /1000; для кг уже г, для л → мл /1000
  let costFactor = 1
  if (unit === 'KG' || unit === 'L') costFactor = 1 / 1000   // цена за кг/л, количество в г/мл
  if (unit === 'G' || unit === 'ML') costFactor = 1 / 1000   // цена за кг/л
  if (unit === 'PCS') costFactor = 1                          // цена за штуку, bruttoGrams = кол-во штук

  const cost = unit === 'PCS'
    ? pricePerUnit * bruttoGrams
    : (pricePerUnit / 1000) * bruttoGrams

  return {
    nettoGrams:    round2(nettoGrams),
    afterHotGrams: round2(afterHotGrams),
    calories: round2(calories * factor),
    proteins: round2(proteins * factor),
    fats:     round2(fats     * factor),
    carbs:    round2(carbs    * factor),
    cost:     round2(cost),
  }
}

export interface RecipeTotals {
  totalBrutto:   number
  totalNetto:    number
  totalYield:    number
  totalCalories: number
  totalProteins: number
  totalFats:     number
  totalCarbs:    number
  totalCost:     number
  pctCalories:   number
  pctProteins:   number
  pctFats:       number
  pctCarbs:      number
  costPerPortion: number
  priceWithMarkup: (markup: number) => number
}

/** Суммарный расчёт рецепта */
export function calcRecipeTotals(
  items: IngredientCalcResult[],
  portionCount = 1
): RecipeTotals {
  const sum = (key: keyof IngredientCalcResult) =>
    items.reduce((acc, item) => acc + (item[key] as number), 0)

  const totalCalories = round2(sum('calories'))
  const totalProteins = round2(sum('proteins'))
  const totalFats     = round2(sum('fats'))
  const totalCarbs    = round2(sum('carbs'))
  const totalCost     = round2(sum('cost'))

  return {
    totalBrutto:   round2(items.reduce((a, i) => a + i.nettoGrams / (1 - 0), 0)),
    totalNetto:    round2(sum('nettoGrams')),
    totalYield:    round2(sum('afterHotGrams')),
    totalCalories,
    totalProteins,
    totalFats,
    totalCarbs,
    totalCost,
    pctCalories: round1(totalCalories / DAILY_NORMS.calories * 100),
    pctProteins: round1(totalProteins / DAILY_NORMS.proteins * 100),
    pctFats:     round1(totalFats     / DAILY_NORMS.fats     * 100),
    pctCarbs:    round1(totalCarbs    / DAILY_NORMS.carbs    * 100),
    costPerPortion: round2(totalCost / portionCount),
    priceWithMarkup: (markup: number) =>
      round2((totalCost / portionCount) * (1 + markup / 100)),
  }
}

const round2 = (n: number) => Math.round(n * 100) / 100
const round1 = (n: number) => Math.round(n * 10)  / 10
