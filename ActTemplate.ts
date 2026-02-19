import type { TDocumentDefinitions } from 'pdfmake/interfaces'
import { RecipeTotals, IngredientCalcResult, ALLERGEN_LABELS } from '@/lib/calculations'

interface CalcItem {
  ingredient: {
    name: string
    coldLossPercent: number
    hotLossPercent: number
    allergens: string[]
  }
  bruttoGrams: number
  calc: IngredientCalcResult
}

interface BuildActParams {
  recipe: {
    name: string
    number?: string | null
    portionCount: number
    cookingMethod?: string | null
    organoleptics?: any
  }
  calcItems: CalcItem[]
  totals: RecipeTotals
  author: {
    organization?: string | null
    directorName?: string | null
    techDirector?: string | null
    name?: string | null
  }
  // Комиссия (дополнительные члены), необязательно
  commission?: string[]
}

export function buildActDocument(p: BuildActParams): TDocumentDefinitions {
  const { recipe, calcItems, totals, author, commission = [] } = p
  const now = new Date().toLocaleDateString('ru-RU')
  const org = author.organization || '___________________________'

  const allergenSet = new Set<string>()
  calcItems.forEach(({ ingredient }) =>
    ingredient.allergens?.forEach((a) => allergenSet.add(a))
  )
  const allergenStr = allergenSet.size > 0
    ? [...allergenSet].map((a) => ALLERGEN_LABELS[a] || a).join(', ')
    : 'не содержит'

  const portionFactor = 1 / recipe.portionCount

  return {
    pageSize: 'A4',
    pageMargins: [45, 55, 40, 55],
    defaultStyle: { font: 'Roboto', fontSize: 10, lineHeight: 1.35 },
    styles: {
      h1:          { fontSize: 13, bold: true, alignment: 'center', margin: [0, 4, 0, 4] },
      h2:          { fontSize: 11, bold: true, margin: [0, 10, 0, 4] },
      tableHeader: { fontSize: 9, bold: true, fillColor: '#f5f5f5', alignment: 'center' },
      cell:        { fontSize: 9, alignment: 'center' },
      cellLeft:    { fontSize: 9, alignment: 'left' },
      small:       { fontSize: 8, color: '#666' },
      footer:      { fontSize: 8, color: '#999', alignment: 'right' },
    },

    footer: (page: number, pages: number) => ({
      text: `Стр. ${page} из ${pages}`, style: 'footer', margin: [0, 0, 40, 0],
    }),

    content: [
      // ── ШАПКА ─────────────────────────────────────────────────
      {
        columns: [
          { text: org, bold: true, fontSize: 11, alignment: 'center', width: '*' },
        ],
        margin: [0, 0, 0, 16],
      },

      // ── ЗАГОЛОВОК ─────────────────────────────────────────────
      { text: 'АКТ ПРОРАБОТКИ БЛЮДА', style: 'h1' },
      { text: `«${recipe.name.toUpperCase()}»`, style: 'h1', margin: [0, 0, 0, 2] },
      {
        columns: [
          { text: `ТТК № ${recipe.number || '____'}`, fontSize: 9 },
          { text: `Дата: ${now}`, fontSize: 9, alignment: 'right' },
        ],
        margin: [0, 4, 0, 14],
      },

      // ── СОСТАВ КОМИССИИ ───────────────────────────────────────
      { text: 'СОСТАВ КОМИССИИ', style: 'h2' },
      {
        table: {
          widths: [200, '*'],
          body: [
            [{ text: 'Председатель комиссии:', fontSize: 9 },
             { text: author.directorName || '_______________________________________________', fontSize: 9 }],
            [{ text: 'Заведующий производством:', fontSize: 9 },
             { text: author.techDirector || '_______________________________________________', fontSize: 9 }],
            ...commission.map((member) => [
              { text: 'Член комиссии:', fontSize: 9 },
              { text: member || '_______________________________________________', fontSize: 9 },
            ]),
            // Пустые строки для ручного заполнения
            [{ text: 'Член комиссии:', fontSize: 9 },
             { text: '_______________________________________________', fontSize: 9 }],
            [{ text: 'Член комиссии:', fontSize: 9 },
             { text: '_______________________________________________', fontSize: 9 }],
          ],
        },
        layout: 'noBorders',
        margin: [0, 0, 0, 12],
      },

      // ── ЗАКЛАДКА НА ПРОРАБОТКУ ────────────────────────────────
      { text: '1. ЗАКЛАДКА ПРОДУКТОВ НА ПРОРАБОТКУ', style: 'h2' },
      {
        table: {
          headerRows: 1,
          widths: ['*', 55, 55, 55, 50, 50, 55],
          body: [
            [
              { text: 'Наименование сырья', style: 'tableHeader' },
              { text: 'Брутто, г', style: 'tableHeader' },
              { text: 'Нетто, г', style: 'tableHeader' },
              { text: 'Выход, г', style: 'tableHeader' },
              { text: 'Хол.\nпот.,%', style: 'tableHeader' },
              { text: 'Терм.\nпот.,%', style: 'tableHeader' },
              { text: 'Стоимость, ₽', style: 'tableHeader' },
            ],
            ...calcItems.map(({ ingredient, bruttoGrams, calc }) => [
              { text: ingredient.name, style: 'cellLeft' },
              { text: String(bruttoGrams), style: 'cell' },
              { text: String(calc.nettoGrams), style: 'cell' },
              { text: String(calc.afterHotGrams), style: 'cell' },
              { text: `${ingredient.coldLossPercent}%`, style: 'cell' },
              { text: `${ingredient.hotLossPercent}%`, style: 'cell' },
              { text: `${calc.cost} ₽`, style: 'cell' },
            ]),
            [
              { text: 'ИТОГО', bold: true, fontSize: 9 },
              { text: '', style: 'cell' },
              { text: String(totals.totalNetto), bold: true, style: 'cell' },
              { text: String(totals.totalYield), bold: true, style: 'cell' },
              { text: '', style: 'cell' },
              { text: '', style: 'cell' },
              { text: `${totals.totalCost} ₽`, bold: true, style: 'cell' },
            ],
          ],
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 12],
      },

      // ── РЕЗУЛЬТАТЫ ПРОРАБОТКИ ─────────────────────────────────
      { text: '2. РЕЗУЛЬТАТЫ ПРОРАБОТКИ', style: 'h2' },
      {
        table: {
          widths: [180, '*'],
          body: [
            [{ text: 'Количество порций:', fontSize: 9, bold: true },
             { text: String(recipe.portionCount), fontSize: 9 }],
            [{ text: 'Выход 1 порции (фактический), г:', fontSize: 9, bold: true },
             { text: `${Math.round(totals.totalYield * portionFactor * 10) / 10} г`, fontSize: 9 }],
            [{ text: 'Себестоимость 1 порции:', fontSize: 9, bold: true },
             { text: `${totals.costPerPortion} ₽`, fontSize: 9 }],
            [{ text: 'Продажная цена (наценка 200%):', fontSize: 9, bold: true },
             { text: `${totals.priceWithMarkup(200)} ₽`, fontSize: 9 }],
          ],
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 12],
      },

      // ── ОРГАНОЛЕПТИЧЕСКАЯ ОЦЕНКА ──────────────────────────────
      { text: '3. ОРГАНОЛЕПТИЧЕСКАЯ ОЦЕНКА', style: 'h2' },
      {
        table: {
          widths: [130, '*', 60],
          body: [
            [
              { text: 'Показатель', style: 'tableHeader' },
              { text: 'Характеристика', style: 'tableHeader' },
              { text: 'Оценка (балл)', style: 'tableHeader' },
            ],
            [{ text: 'Внешний вид', style: 'tableHeader', alignment: 'left' },
             recipe.organoleptics?.appearance || '___________________________',
             { text: '___', style: 'cell' }],
            [{ text: 'Цвет', style: 'tableHeader', alignment: 'left' },
             recipe.organoleptics?.color || '___________________________',
             { text: '___', style: 'cell' }],
            [{ text: 'Вкус', style: 'tableHeader', alignment: 'left' },
             recipe.organoleptics?.taste || '___________________________',
             { text: '___', style: 'cell' }],
            [{ text: 'Запах', style: 'tableHeader', alignment: 'left' },
             recipe.organoleptics?.smell || '___________________________',
             { text: '___', style: 'cell' }],
            [{ text: 'Консистенция', style: 'tableHeader', alignment: 'left' },
             recipe.organoleptics?.texture || '___________________________',
             { text: '___', style: 'cell' }],
            [{ text: 'ИТОГОВАЯ ОЦЕНКА', bold: true, fontSize: 9, colSpan: 2 }, {},
             { text: '___', bold: true, style: 'cell' }],
          ],
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 12],
      },

      // ── ПИЩЕВАЯ ЦЕННОСТЬ ──────────────────────────────────────
      { text: '4. ПИЩЕВАЯ ЦЕННОСТЬ НА 1 ПОРЦИЮ', style: 'h2' },
      {
        table: {
          headerRows: 1,
          widths: ['*', 65, 65, 65, 80],
          body: [
            [
              { text: 'Блюдо', style: 'tableHeader' },
              { text: 'Белки, г', style: 'tableHeader' },
              { text: 'Жиры, г', style: 'tableHeader' },
              { text: 'Углеводы, г', style: 'tableHeader' },
              { text: 'Калорийность, ккал', style: 'tableHeader' },
            ],
            [
              { text: recipe.name, style: 'cellLeft' },
              { text: String(Math.round(totals.totalProteins * portionFactor * 10) / 10), style: 'cell' },
              { text: String(Math.round(totals.totalFats     * portionFactor * 10) / 10), style: 'cell' },
              { text: String(Math.round(totals.totalCarbs    * portionFactor * 10) / 10), style: 'cell' },
              { text: String(Math.round(totals.totalCalories * portionFactor)), style: 'cell' },
            ],
            [
              { text: '% от суточной нормы *', fontSize: 9, italics: true },
              { text: `${totals.pctProteins}%`, style: 'cell' },
              { text: `${totals.pctFats}%`, style: 'cell' },
              { text: `${totals.pctCarbs}%`, style: 'cell' },
              { text: `${totals.pctCalories}%`, style: 'cell' },
            ],
          ],
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 4],
      },
      { text: '* МР 2.3.1.2432-08', style: 'small', margin: [0, 0, 0, 4] },
      { text: `Аллергены (ТР ТС 022/2011): ${allergenStr}`, fontSize: 9, margin: [0, 0, 0, 16] },

      // ── ЗАКЛЮЧЕНИЕ КОМИССИИ ───────────────────────────────────
      { text: '5. ЗАКЛЮЧЕНИЕ КОМИССИИ', style: 'h2' },
      {
        text: 'Комиссия считает возможным включить блюдо в меню предприятия и утвердить настоящую технико-технологическую карту.',
        fontSize: 10, margin: [0, 0, 0, 20],
      },

      // ── ПОДПИСИ ───────────────────────────────────────────────
      {
        columns: [
          {
            stack: [
              { text: 'Председатель комиссии:', fontSize: 9 },
              { text: '________________ / ________________', fontSize: 9, margin: [0, 14, 0, 0] },
              { text: '(подпись)          (ФИО)', style: 'small' },
            ],
            width: '45%',
          },
          { text: '', width: 30 },
          {
            stack: [
              { text: 'Зав. производством:', fontSize: 9 },
              { text: '________________ / ________________', fontSize: 9, margin: [0, 14, 0, 0] },
              { text: '(подпись)          (ФИО)', style: 'small' },
            ],
            width: '45%',
          },
        ],
        margin: [0, 0, 0, 16],
      },
      {
        columns: [
          {
            stack: [
              { text: 'Член комиссии:', fontSize: 9 },
              { text: '________________ / ________________', fontSize: 9, margin: [0, 14, 0, 0] },
              { text: '(подпись)          (ФИО)', style: 'small' },
            ],
            width: '45%',
          },
          { text: '', width: 30 },
          {
            stack: [
              { text: 'Член комиссии:', fontSize: 9 },
              { text: '________________ / ________________', fontSize: 9, margin: [0, 14, 0, 0] },
              { text: '(подпись)          (ФИО)', style: 'small' },
            ],
            width: '45%',
          },
        ],
      },
    ],
  }
}
