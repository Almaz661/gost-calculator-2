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

interface BuildTtkParams {
  recipe: {
    name: string
    number?: string | null
    category?: string | null
    cookingMethod?: string | null
    servingRules?: string | null
    storageRules?: string | null
    organoleptics?: any
    portionCount: number
    approvedBy?: string | null
    approvedAt?: Date | null
  }
  calcItems: CalcItem[]
  totals: RecipeTotals
  author: {
    name?: string | null
    organization?: string | null
    directorName?: string | null
    techDirector?: string | null
  }
}

export function buildTtkDocument(p: BuildTtkParams): TDocumentDefinitions {
  const { recipe, calcItems, totals, author } = p
  const now = new Date().toLocaleDateString('ru-RU')
  const approvedDate = recipe.approvedAt
    ? new Date(recipe.approvedAt).toLocaleDateString('ru-RU')
    : `«____» ____________ ${new Date().getFullYear()} г.`

  // Аллергены блюда (объединяем из всех ингредиентов)
  const allergenSet = new Set<string>()
  calcItems.forEach(({ ingredient }) =>
    ingredient.allergens?.forEach((a) => allergenSet.add(a))
  )
  const allergenStr = allergenSet.size > 0
    ? [...allergenSet].map((a) => ALLERGEN_LABELS[a] || a).join(', ')
    : 'не содержит'

  const org = author.organization || '_______________________________'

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
      pageNum:     { fontSize: 8, color: '#999', alignment: 'right' },
    },

    footer: (page: number, pages: number) => ({
      text: `Стр. ${page} из ${pages}`,
      style: 'pageNum', margin: [0, 0, 40, 0],
    }),

    content: [
      // ── ГРИФ УТВЕРЖДЕНИЯ ──────────────────────────────────────
      {
        columns: [
          {
            stack: [
              { text: 'УТВЕРЖДАЮ', bold: true, fontSize: 9 },
              { text: author.directorName
                  ? `Директор ${org}\n${author.directorName}`
                  : `Руководитель\n${org}`,
                fontSize: 9, margin: [0, 2, 0, 0] },
              { text: approvedDate, fontSize: 9, margin: [0, 4, 0, 0] },
            ],
            width: '48%',
          },
          {
            text: org,
            alignment: 'center', bold: true, fontSize: 11,
            width: '*',
          },
        ],
        margin: [0, 0, 0, 14],
      },

      // ── ЗАГОЛОВОК ─────────────────────────────────────────────
      { text: 'ТЕХНИКО-ТЕХНОЛОГИЧЕСКАЯ КАРТА', style: 'h1' },
      { text: `на блюдо: «${recipe.name.toUpperCase()}»`, style: 'h1', margin: [0, 0, 0, 2] },
      {
        columns: [
          { text: `ТТК № ${recipe.number || '____'}`, fontSize: 9 },
          { text: `Дата составления: ${now}`, fontSize: 9, alignment: 'right' },
        ],
        margin: [0, 4, 0, 14],
      },

      // ── 1. ОБЛАСТЬ ПРИМЕНЕНИЯ ─────────────────────────────────
      { text: '1. ОБЛАСТЬ ПРИМЕНЕНИЯ', style: 'h2' },
      {
        text: `Настоящая технико-технологическая карта распространяется на блюдо «${recipe.name}»${recipe.category ? `, категория «${recipe.category}»` : ''}, вырабатываемое ${org}.`,
        fontSize: 10,
      },

      // ── 2. ПЕРЕЧЕНЬ СЫРЬЯ ─────────────────────────────────────
      { text: '2. ПЕРЕЧЕНЬ СЫРЬЯ', style: 'h2' },
      { text: 'Для приготовления блюда используется следующее сырьё:', fontSize: 10, margin: [0, 0, 0, 6] },
      {
        table: {
          headerRows: 1,
          widths: ['*', 52, 52, 52, 45, 45],
          body: [
            [
              { text: 'Наименование сырья', style: 'tableHeader' },
              { text: 'Брутто, г', style: 'tableHeader' },
              { text: 'Нетто, г', style: 'tableHeader' },
              { text: 'Выход, г', style: 'tableHeader' },
              { text: 'Хол.\nпотери,%', style: 'tableHeader' },
              { text: 'Терм.\nпотери,%', style: 'tableHeader' },
            ],
            ...calcItems.map(({ ingredient, bruttoGrams, calc }) => [
              { text: ingredient.name, style: 'cellLeft' },
              { text: String(bruttoGrams), style: 'cell' },
              { text: String(calc.nettoGrams), style: 'cell' },
              { text: String(calc.afterHotGrams), style: 'cell' },
              { text: String(ingredient.coldLossPercent), style: 'cell' },
              { text: String(ingredient.hotLossPercent), style: 'cell' },
            ]),
            [
              { text: 'ИТОГО', bold: true, fontSize: 9 },
              { text: '', style: 'cell' },
              { text: String(totals.totalNetto), bold: true, fontSize: 9, alignment: 'center' },
              { text: String(totals.totalYield), bold: true, fontSize: 9, alignment: 'center' },
              { text: '', style: 'cell' },
              { text: '', style: 'cell' },
            ],
          ],
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 12],
      },
      {
        text: `Выход готового блюда на ${recipe.portionCount} порц.: ${totals.totalYield} г`,
        fontSize: 9, italics: true, margin: [0, 0, 0, 4],
      },

      // ── 3. ТЕХНОЛОГИЯ ПРИГОТОВЛЕНИЯ ───────────────────────────
      { text: '3. ТЕХНОЛОГИЯ ПРИГОТОВЛЕНИЯ', style: 'h2' },
      {
        text: recipe.cookingMethod || 'Описание технологии приготовления не указано.',
        fontSize: 10,
        margin: [0, 0, 0, 12],
      },

      // ── 4. ТРЕБОВАНИЯ К ОФОРМЛЕНИЮ И ПОДАЧЕ ──────────────────
      { text: '4. ТРЕБОВАНИЯ К ОФОРМЛЕНИЮ, ПОДАЧЕ, РЕАЛИЗАЦИИ И ХРАНЕНИЮ', style: 'h2' },
      {
        table: {
          widths: [130, '*'],
          body: [
            [{ text: 'Правила подачи', style: 'tableHeader', alignment: 'left' },
             recipe.servingRules || '—'],
            [{ text: 'Условия хранения', style: 'tableHeader', alignment: 'left' },
             recipe.storageRules || '—'],
          ],
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 12],
      },

      // ── 5. ОРГАНОЛЕПТИЧЕСКИЕ ПОКАЗАТЕЛИ ──────────────────────
      { text: '5. ОРГАНОЛЕПТИЧЕСКИЕ ПОКАЗАТЕЛИ КАЧЕСТВА', style: 'h2' },
      {
        table: {
          widths: [130, '*'],
          body: [
            [{ text: 'Внешний вид', style: 'tableHeader', alignment: 'left' },
             recipe.organoleptics?.appearance || '—'],
            [{ text: 'Цвет', style: 'tableHeader', alignment: 'left' },
             recipe.organoleptics?.color || '—'],
            [{ text: 'Вкус', style: 'tableHeader', alignment: 'left' },
             recipe.organoleptics?.taste || '—'],
            [{ text: 'Запах', style: 'tableHeader', alignment: 'left' },
             recipe.organoleptics?.smell || '—'],
            [{ text: 'Консистенция', style: 'tableHeader', alignment: 'left' },
             recipe.organoleptics?.texture || '—'],
          ],
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 12],
      },

      // ── 6. ПИЩЕВАЯ ЦЕННОСТЬ ───────────────────────────────────
      { text: '6. ПИЩЕВАЯ И ЭНЕРГЕТИЧЕСКАЯ ЦЕННОСТЬ', style: 'h2' },
      {
        table: {
          headerRows: 1,
          widths: ['*', 60, 60, 60, 75],
          body: [
            [
              { text: 'Показатель', style: 'tableHeader', alignment: 'left' },
              { text: 'Белки, г', style: 'tableHeader' },
              { text: 'Жиры, г', style: 'tableHeader' },
              { text: 'Углеводы, г', style: 'tableHeader' },
              { text: 'Калорийность, ккал', style: 'tableHeader' },
            ],
            [
              { text: `На порцию (${totals.totalYield} г)`, fontSize: 9 },
              { text: String(totals.totalProteins), style: 'cell' },
              { text: String(totals.totalFats), style: 'cell' },
              { text: String(totals.totalCarbs), style: 'cell' },
              { text: String(totals.totalCalories), style: 'cell' },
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
      {
        text: '* Суточные нормы по МР 2.3.1.2432-08 для взрослых (18–59 лет): белки 75 г, жиры 90 г, углеводы 365 г, 2500 ккал.',
        style: 'small', margin: [0, 0, 0, 6],
      },
      {
        text: `Аллергены (ТР ТС 022/2011): ${allergenStr}`,
        fontSize: 9, margin: [0, 0, 0, 20],
      },

      // ── ПОДПИСИ ───────────────────────────────────────────────
      {
        columns: [
          {
            stack: [
              { text: 'Ответственный за разработку:', fontSize: 9 },
              {
                text: author.techDirector || recipe.approvedBy || '_________________________',
                fontSize: 9, margin: [0, 18, 0, 0],
              },
              { text: '(подпись, ФИО, должность)', style: 'small' },
            ],
            width: '60%',
          },
          {
            stack: [
              { text: 'М.П.', fontSize: 9, color: '#ccc', alignment: 'center', margin: [0, 8, 0, 0] },
            ],
            width: '*',
            alignment: 'right',
          },
        ],
      },
    ],
  }
}
