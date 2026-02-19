import type { TDocumentDefinitions } from 'pdfmake/interfaces'
import { RecipeTotals, IngredientCalcResult } from '@/lib/calculations'

interface CalcItem {
  ingredient: { name: string; unit: string; pricePerUnit: number }
  bruttoGrams: number
  calc: IngredientCalcResult
}

interface BuildKkParams {
  recipe: {
    name: string
    number?: string | null
    portionCount: number
    approvedBy?: string | null
  }
  calcItems: CalcItem[]
  totals: RecipeTotals
  author: { organization?: string | null; directorName?: string | null }
  // Для нескольких колонок цен (разные периоды/поставщики)
  pricePeriods?: string[]
}

export function buildKkDocument(p: BuildKkParams): TDocumentDefinitions {
  const { recipe, calcItems, totals, author } = p
  const now = new Date().toLocaleDateString('ru-RU')
  const org = author.organization || '___________________________'

  // Стоимость одного ингредиента на одну порцию
  const portionFactor = 1 / recipe.portionCount

  return {
    pageSize: 'A4',
    pageOrientation: 'landscape',
    pageMargins: [40, 50, 40, 50],
    defaultStyle: { font: 'Roboto', fontSize: 9, lineHeight: 1.3 },
    styles: {
      h1:          { fontSize: 12, bold: true, alignment: 'center', margin: [0, 4, 0, 4] },
      h2:          { fontSize: 10, bold: true, margin: [0, 8, 0, 4] },
      tableHeader: { fontSize: 8, bold: true, fillColor: '#f0f0f0', alignment: 'center' },
      cell:        { fontSize: 9, alignment: 'center' },
      cellLeft:    { fontSize: 9, alignment: 'left' },
      bold:        { bold: true },
      small:       { fontSize: 7, color: '#666' },
      footer:      { fontSize: 7, color: '#999', alignment: 'right' },
    },

    footer: (page: number, pages: number) => ({
      text: `Стр. ${page} из ${pages}`, style: 'footer', margin: [0, 0, 40, 0],
    }),

    content: [
      // ── ШАПКА ─────────────────────────────────────────────────
      {
        columns: [
          {
            stack: [
              { text: 'УТВЕРЖДАЮ', bold: true, fontSize: 8 },
              { text: `Руководитель ${org}`, fontSize: 8 },
              { text: author.directorName || '___________________', fontSize: 8, margin: [0, 2, 0, 0] },
              { text: `«____» __________ ${new Date().getFullYear()} г.`, fontSize: 8, margin: [0, 4, 0, 0] },
            ],
            width: '40%',
          },
          { text: '', width: '*' },
        ],
        margin: [0, 0, 0, 10],
      },

      // ── ЗАГОЛОВОК ─────────────────────────────────────────────
      { text: 'КАЛЬКУЛЯЦИОННАЯ КАРТА', style: 'h1' },
      {
        columns: [
          { text: `Наименование блюда: ${recipe.name}`, fontSize: 9, bold: true, width: '*' },
          { text: `№ ${recipe.number || '____'}`, fontSize: 9, width: 'auto' },
        ],
        margin: [0, 4, 0, 4],
      },
      {
        columns: [
          { text: `Дата составления: ${now}`, fontSize: 8, width: '*' },
          { text: `Выход на 1 порцию: ${Math.round(totals.totalYield * portionFactor)} г`, fontSize: 8, width: 'auto' },
        ],
        margin: [0, 0, 0, 10],
      },

      // ── ОСНОВНАЯ ТАБЛИЦА ──────────────────────────────────────
      {
        table: {
          headerRows: 2,
          widths: ['*', 35, 35, 55, 55, 55, 55, 55, 55],
          body: [
            // Заголовок — первая строка (объединённые ячейки через rowSpan)
            [
              { text: 'Наименование продуктов', style: 'tableHeader', rowSpan: 2 },
              { text: 'Ед. изм.', style: 'tableHeader', rowSpan: 2 },
              { text: 'Норма на\n1 порц., г', style: 'tableHeader', rowSpan: 2 },
              // 3 колонки цен — для трёх периодов / поставщиков
              { text: 'Цена 1', style: 'tableHeader', colSpan: 2, alignment: 'center' }, {},
              { text: 'Цена 2', style: 'tableHeader', colSpan: 2, alignment: 'center' }, {},
              { text: 'Цена 3', style: 'tableHeader', colSpan: 2, alignment: 'center' }, {},
            ],
            [
              {}, {}, {},
              { text: 'Цена, руб.', style: 'tableHeader' },
              { text: 'Сумма, руб.', style: 'tableHeader' },
              { text: 'Цена, руб.', style: 'tableHeader' },
              { text: 'Сумма, руб.', style: 'tableHeader' },
              { text: 'Цена, руб.', style: 'tableHeader' },
              { text: 'Сумма, руб.', style: 'tableHeader' },
            ],

            // Строки ингредиентов
            ...calcItems.map(({ ingredient, bruttoGrams, calc }) => {
              const perPortion = Math.round(bruttoGrams * portionFactor * 10) / 10
              const pricePerG  = ingredient.pricePerUnit / 1000
              const sumPerPort = Math.round(pricePerG * perPortion * 100) / 100
              return [
                { text: ingredient.name, style: 'cellLeft' },
                { text: 'г', style: 'cell' },
                { text: String(perPortion), style: 'cell' },
                // Цена 1 (текущая)
                { text: String(ingredient.pricePerUnit), style: 'cell' },
                { text: String(sumPerPort), style: 'cell' },
                // Цена 2 (пустая — заполняется вручную)
                { text: '', style: 'cell' },
                { text: '', style: 'cell' },
                // Цена 3
                { text: '', style: 'cell' },
                { text: '', style: 'cell' },
              ]
            }),

            // Итого
            [
              { text: 'Общая стоимость сырьевого набора', bold: true, fontSize: 9, colSpan: 4 }, {}, {}, {},
              { text: String(Math.round(totals.costPerPortion * 100) / 100), bold: true, fontSize: 9, alignment: 'center' },
              { text: '', style: 'cell' },
              { text: '', style: 'cell' },
              { text: '', style: 'cell' },
              { text: '', style: 'cell' },
            ],
            [
              { text: 'Наценка, %', bold: true, fontSize: 9, colSpan: 4 }, {}, {}, {},
              { text: '200%', style: 'cell' },
              { text: '', style: 'cell' },
              { text: '', style: 'cell' },
              { text: '', style: 'cell' },
              { text: '', style: 'cell' },
            ],
            [
              { text: 'Продажная цена блюда (руб.)', bold: true, fontSize: 9, colSpan: 4 }, {}, {}, {},
              {
                text: String(Math.round(totals.priceWithMarkup(200) * 100) / 100),
                bold: true, fontSize: 9, alignment: 'center',
              },
              { text: '', style: 'cell' },
              { text: '', style: 'cell' },
              { text: '', style: 'cell' },
              { text: '', style: 'cell' },
            ],
          ],
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16],
      },

      // ── ПИЩЕВАЯ ЦЕННОСТЬ ──────────────────────────────────────
      {
        columns: [
          {
            text: `Пищевая ценность на 1 порцию: белки — ${Math.round(totals.totalProteins * portionFactor * 10) / 10} г, ` +
                  `жиры — ${Math.round(totals.totalFats * portionFactor * 10) / 10} г, ` +
                  `углеводы — ${Math.round(totals.totalCarbs * portionFactor * 10) / 10} г, ` +
                  `калорийность — ${Math.round(totals.totalCalories * portionFactor)} ккал`,
            fontSize: 8, width: '*',
          },
        ],
        margin: [0, 0, 0, 16],
      },

      // ── ПОДПИСИ ───────────────────────────────────────────────
      {
        columns: [
          {
            stack: [
              { text: 'Заведующий производством:', fontSize: 8 },
              { text: '_________________________ / _________________________', fontSize: 8, margin: [0, 14, 0, 0] },
              { text: '(подпись)                     (расшифровка)', style: 'small' },
            ],
            width: '45%',
          },
          { text: '', width: 30 },
          {
            stack: [
              { text: 'Калькулятор:', fontSize: 8 },
              { text: '_________________________ / _________________________', fontSize: 8, margin: [0, 14, 0, 0] },
              { text: '(подпись)                     (расшифровка)', style: 'small' },
            ],
            width: '45%',
          },
        ],
      },
    ],
  }
}
