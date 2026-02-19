import { PrismaClient, Unit } from '@prisma/client'

const prisma = new PrismaClient()

const ingredients = [
  // ── Мясо и птица ─────────────────────────────────────────────
  { name: 'Говядина (лопатка)',       unit: Unit.KG,  calories: 187, proteins: 18.9, fats: 12.4, carbs: 0,    coldLossPercent: 26, hotLossPercent: 37, pricePerUnit: 520 },
  { name: 'Говядина (вырезка)',       unit: Unit.KG,  calories: 218, proteins: 18.6, fats: 16.0, carbs: 0,    coldLossPercent: 10, hotLossPercent: 35, pricePerUnit: 900 },
  { name: 'Свинина (окорок)',         unit: Unit.KG,  calories: 316, proteins: 16.3, fats: 27.8, carbs: 0,    coldLossPercent: 14, hotLossPercent: 40, pricePerUnit: 380 },
  { name: 'Свинина (шейка)',          unit: Unit.KG,  calories: 343, proteins: 13.7, fats: 31.9, carbs: 0,    coldLossPercent: 5,  hotLossPercent: 37, pricePerUnit: 420 },
  { name: 'Баранина (лопатка)',       unit: Unit.KG,  calories: 209, proteins: 15.6, fats: 16.3, carbs: 0,    coldLossPercent: 28, hotLossPercent: 38, pricePerUnit: 650 },
  { name: 'Курица (грудка)',          unit: Unit.KG,  calories: 113, proteins: 23.6, fats: 1.9,  carbs: 0,    coldLossPercent: 12, hotLossPercent: 28, pricePerUnit: 290 },
  { name: 'Курица (бедро)',           unit: Unit.KG,  calories: 185, proteins: 21.3, fats: 11.0, carbs: 0,    coldLossPercent: 20, hotLossPercent: 32, pricePerUnit: 220 },
  { name: 'Курица (целая тушка)',     unit: Unit.KG,  calories: 165, proteins: 18.2, fats: 10.2, carbs: 0,    coldLossPercent: 30, hotLossPercent: 28, pricePerUnit: 180 },
  { name: 'Индейка (филе)',           unit: Unit.KG,  calories: 157, proteins: 21.6, fats: 8.1,  carbs: 0,    coldLossPercent: 10, hotLossPercent: 27, pricePerUnit: 470 },
  { name: 'Утка (тушка)',             unit: Unit.KG,  calories: 308, proteins: 16.5, fats: 27.0, carbs: 0,    coldLossPercent: 35, hotLossPercent: 30, pricePerUnit: 380 },
  { name: 'Кролик (тушка)',           unit: Unit.KG,  calories: 183, proteins: 21.1, fats: 11.0, carbs: 0,    coldLossPercent: 25, hotLossPercent: 30, pricePerUnit: 520 },
  // ── Колбасные изделия ────────────────────────────────────────
  { name: 'Колбаса варёная (Докторская)', unit: Unit.KG, calories: 257, proteins: 12.8, fats: 22.2, carbs: 1.5, coldLossPercent: 0, hotLossPercent: 0, pricePerUnit: 380 },
  { name: 'Сосиски молочные',         unit: Unit.KG,  calories: 266, proteins: 11.4, fats: 23.9, carbs: 1.6,  coldLossPercent: 0,  hotLossPercent: 8,  pricePerUnit: 360 },
  // ── Рыба и морепродукты ──────────────────────────────────────
  { name: 'Лосось (филе)',            unit: Unit.KG,  calories: 208, proteins: 20.0, fats: 13.6, carbs: 0,    coldLossPercent: 8,  hotLossPercent: 18, pricePerUnit: 980 },
  { name: 'Треска (филе)',            unit: Unit.KG,  calories: 76,  proteins: 17.5, fats: 0.6,  carbs: 0,    coldLossPercent: 5,  hotLossPercent: 17, pricePerUnit: 340 },
  { name: 'Минтай (тушка)',           unit: Unit.KG,  calories: 72,  proteins: 15.9, fats: 0.9,  carbs: 0,    coldLossPercent: 40, hotLossPercent: 16, pricePerUnit: 160 },
  { name: 'Судак (тушка)',            unit: Unit.KG,  calories: 84,  proteins: 18.4, fats: 1.1,  carbs: 0,    coldLossPercent: 45, hotLossPercent: 18, pricePerUnit: 280 },
  { name: 'Сельдь солёная (филе)',    unit: Unit.KG,  calories: 217, proteins: 17.5, fats: 16.3, carbs: 0,    coldLossPercent: 20, hotLossPercent: 0,  pricePerUnit: 220 },
  { name: 'Горбуша (филе)',           unit: Unit.KG,  calories: 147, proteins: 21.0, fats: 7.0,  carbs: 0,    coldLossPercent: 7,  hotLossPercent: 16, pricePerUnit: 480 },
  { name: 'Кальмар (тушка)',          unit: Unit.KG,  calories: 92,  proteins: 18.0, fats: 2.2,  carbs: 2.0,  coldLossPercent: 10, hotLossPercent: 12, pricePerUnit: 320 },
  { name: 'Креветки (варёно-мороженые)', unit: Unit.KG, calories: 95, proteins: 20.5, fats: 1.3, carbs: 0,   coldLossPercent: 30, hotLossPercent: 0,  pricePerUnit: 650 },
  // ── Яйца ─────────────────────────────────────────────────────
  { name: 'Яйцо куриное',            unit: Unit.PCS, calories: 157, proteins: 12.7, fats: 11.5, carbs: 0.7,  coldLossPercent: 12, hotLossPercent: 0,  pricePerUnit: 9   },
  // ── Молочные продукты ────────────────────────────────────────
  { name: 'Молоко (2,5%)',           unit: Unit.L,   calories: 52,  proteins: 2.8,  fats: 2.5,  carbs: 4.7,  coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 75  },
  { name: 'Сливки (10%)',            unit: Unit.L,   calories: 115, proteins: 3.0,  fats: 10.0, carbs: 4.0,  coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 140 },
  { name: 'Сметана (20%)',           unit: Unit.KG,  calories: 204, proteins: 2.8,  fats: 20.0, carbs: 3.2,  coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 190 },
  { name: 'Масло сливочное (82,5%)', unit: Unit.KG,  calories: 748, proteins: 0.8,  fats: 82.5, carbs: 0.8,  coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 900 },
  { name: 'Творог (9%)',             unit: Unit.KG,  calories: 169, proteins: 16.7, fats: 9.0,  carbs: 2.0,  coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 280 },
  { name: 'Сыр (Российский)',        unit: Unit.KG,  calories: 364, proteins: 23.2, fats: 29.5, carbs: 0,    coldLossPercent: 3,  hotLossPercent: 0,  pricePerUnit: 600 },
  { name: 'Сыр (Пармезан)',          unit: Unit.KG,  calories: 431, proteins: 38.0, fats: 29.0, carbs: 0,    coldLossPercent: 2,  hotLossPercent: 0,  pricePerUnit: 1800 },
  // ── Овощи ────────────────────────────────────────────────────
  { name: 'Картофель',               unit: Unit.KG,  calories: 77,  proteins: 2.0,  fats: 0.4,  carbs: 16.3, coldLossPercent: 25, hotLossPercent: 3,  pricePerUnit: 35  },
  { name: 'Морковь',                 unit: Unit.KG,  calories: 35,  proteins: 1.3,  fats: 0.1,  carbs: 6.9,  coldLossPercent: 20, hotLossPercent: 5,  pricePerUnit: 45  },
  { name: 'Лук репчатый',            unit: Unit.KG,  calories: 41,  proteins: 1.4,  fats: 0.0,  carbs: 8.2,  coldLossPercent: 16, hotLossPercent: 26, pricePerUnit: 30  },
  { name: 'Лук зелёный',             unit: Unit.KG,  calories: 19,  proteins: 1.3,  fats: 0.1,  carbs: 2.6,  coldLossPercent: 20, hotLossPercent: 0,  pricePerUnit: 180 },
  { name: 'Свёкла столовая',         unit: Unit.KG,  calories: 43,  proteins: 1.5,  fats: 0.1,  carbs: 8.8,  coldLossPercent: 20, hotLossPercent: 2,  pricePerUnit: 40  },
  { name: 'Капуста белокочанная',    unit: Unit.KG,  calories: 27,  proteins: 1.8,  fats: 0.1,  carbs: 4.7,  coldLossPercent: 20, hotLossPercent: 8,  pricePerUnit: 28  },
  { name: 'Капуста цветная',         unit: Unit.KG,  calories: 30,  proteins: 2.5,  fats: 0.3,  carbs: 4.2,  coldLossPercent: 30, hotLossPercent: 5,  pricePerUnit: 120 },
  { name: 'Капуста пекинская',       unit: Unit.KG,  calories: 16,  proteins: 1.2,  fats: 0.1,  carbs: 2.0,  coldLossPercent: 15, hotLossPercent: 0,  pricePerUnit: 90  },
  { name: 'Томаты свежие',           unit: Unit.KG,  calories: 20,  proteins: 1.1,  fats: 0.2,  carbs: 3.7,  coldLossPercent: 6,  hotLossPercent: 0,  pricePerUnit: 120 },
  { name: 'Томаты черри',            unit: Unit.KG,  calories: 18,  proteins: 0.9,  fats: 0.2,  carbs: 3.2,  coldLossPercent: 3,  hotLossPercent: 0,  pricePerUnit: 200 },
  { name: 'Паста томатная',          unit: Unit.KG,  calories: 99,  proteins: 5.6,  fats: 0.5,  carbs: 19.0, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 120 },
  { name: 'Огурцы свежие',           unit: Unit.KG,  calories: 15,  proteins: 0.8,  fats: 0.1,  carbs: 2.8,  coldLossPercent: 5,  hotLossPercent: 0,  pricePerUnit: 90  },
  { name: 'Перец болгарский',        unit: Unit.KG,  calories: 27,  proteins: 1.3,  fats: 0.0,  carbs: 5.3,  coldLossPercent: 25, hotLossPercent: 5,  pricePerUnit: 150 },
  { name: 'Баклажаны',               unit: Unit.KG,  calories: 24,  proteins: 1.2,  fats: 0.1,  carbs: 4.5,  coldLossPercent: 15, hotLossPercent: 10, pricePerUnit: 110 },
  { name: 'Кабачки',                 unit: Unit.KG,  calories: 24,  proteins: 0.6,  fats: 0.3,  carbs: 4.6,  coldLossPercent: 10, hotLossPercent: 8,  pricePerUnit: 80  },
  { name: 'Тыква',                   unit: Unit.KG,  calories: 22,  proteins: 1.0,  fats: 0.1,  carbs: 4.4,  coldLossPercent: 30, hotLossPercent: 5,  pricePerUnit: 60  },
  { name: 'Чеснок',                  unit: Unit.KG,  calories: 149, proteins: 6.5,  fats: 0.5,  carbs: 29.9, coldLossPercent: 22, hotLossPercent: 0,  pricePerUnit: 200 },
  { name: 'Редис',                   unit: Unit.KG,  calories: 20,  proteins: 1.2,  fats: 0.1,  carbs: 3.4,  coldLossPercent: 15, hotLossPercent: 0,  pricePerUnit: 120 },
  { name: 'Сельдерей (корень)',      unit: Unit.KG,  calories: 42,  proteins: 1.3,  fats: 0.3,  carbs: 7.4,  coldLossPercent: 25, hotLossPercent: 5,  pricePerUnit: 150 },
  // ── Зелень ───────────────────────────────────────────────────
  { name: 'Петрушка (зелень)',       unit: Unit.KG,  calories: 49,  proteins: 3.7,  fats: 0.4,  carbs: 6.3,  coldLossPercent: 26, hotLossPercent: 0,  pricePerUnit: 300 },
  { name: 'Укроп',                   unit: Unit.KG,  calories: 38,  proteins: 2.5,  fats: 0.5,  carbs: 4.1,  coldLossPercent: 26, hotLossPercent: 0,  pricePerUnit: 280 },
  { name: 'Базилик свежий',         unit: Unit.KG,  calories: 27,  proteins: 3.1,  fats: 0.6,  carbs: 2.7,  coldLossPercent: 20, hotLossPercent: 0,  pricePerUnit: 500 },
  { name: 'Кинза',                   unit: Unit.KG,  calories: 23,  proteins: 2.1,  fats: 0.5,  carbs: 2.1,  coldLossPercent: 20, hotLossPercent: 0,  pricePerUnit: 400 },
  { name: 'Шпинат',                  unit: Unit.KG,  calories: 23,  proteins: 2.9,  fats: 0.4,  carbs: 2.0,  coldLossPercent: 22, hotLossPercent: 0,  pricePerUnit: 250 },
  { name: 'Салат листовой',          unit: Unit.KG,  calories: 15,  proteins: 1.5,  fats: 0.2,  carbs: 1.8,  coldLossPercent: 20, hotLossPercent: 0,  pricePerUnit: 200 },
  // ── Крупы и макароны ─────────────────────────────────────────
  { name: 'Рис длиннозёрный',       unit: Unit.KG,  calories: 344, proteins: 6.7,  fats: 0.7,  carbs: 78.9, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 85  },
  { name: 'Гречка ядрица',          unit: Unit.KG,  calories: 313, proteins: 12.6, fats: 3.3,  carbs: 57.1, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 120 },
  { name: 'Перловая крупа',         unit: Unit.KG,  calories: 324, proteins: 9.3,  fats: 1.1,  carbs: 66.9, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 55  },
  { name: 'Пшено',                   unit: Unit.KG,  calories: 348, proteins: 11.5, fats: 3.3,  carbs: 66.5, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 65  },
  { name: 'Манная крупа',            unit: Unit.KG,  calories: 333, proteins: 10.3, fats: 1.0,  carbs: 70.6, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 70  },
  { name: 'Овсяные хлопья',         unit: Unit.KG,  calories: 366, proteins: 11.9, fats: 7.2,  carbs: 61.8, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 80  },
  { name: 'Макароны',                unit: Unit.KG,  calories: 338, proteins: 10.4, fats: 1.1,  carbs: 69.7, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 75  },
  { name: 'Спагетти',                unit: Unit.KG,  calories: 344, proteins: 11.0, fats: 1.3,  carbs: 70.0, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 95  },
  // ── Бобовые ──────────────────────────────────────────────────
  { name: 'Фасоль красная (сухая)', unit: Unit.KG,  calories: 298, proteins: 21.4, fats: 2.0,  carbs: 46.6, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 140 },
  { name: 'Горох сухой',            unit: Unit.KG,  calories: 298, proteins: 20.5, fats: 2.0,  carbs: 49.5, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 90  },
  { name: 'Чечевица красная',       unit: Unit.KG,  calories: 316, proteins: 24.0, fats: 1.5,  carbs: 46.3, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 130 },
  // ── Грибы ────────────────────────────────────────────────────
  { name: 'Шампиньоны свежие',      unit: Unit.KG,  calories: 27,  proteins: 4.3,  fats: 1.0,  carbs: 1.0,  coldLossPercent: 20, hotLossPercent: 25, pricePerUnit: 180 },
  { name: 'Грибы белые сушёные',    unit: Unit.KG,  calories: 282, proteins: 30.3, fats: 3.8,  carbs: 31.5, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 1800 },
  // ── Мука и выпечка ───────────────────────────────────────────
  { name: 'Мука пшеничная (в/с)',   unit: Unit.KG,  calories: 364, proteins: 10.3, fats: 1.1,  carbs: 74.9, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 55  },
  { name: 'Крахмал картофельный',   unit: Unit.KG,  calories: 299, proteins: 0.1,  fats: 0.0,  carbs: 79.6, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 90  },
  { name: 'Хлеб белый пшеничный',   unit: Unit.KG,  calories: 265, proteins: 7.7,  fats: 3.2,  carbs: 52.8, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 90  },
  // ── Масла и жиры ─────────────────────────────────────────────
  { name: 'Масло растительное (подсолнечное)', unit: Unit.L, calories: 899, proteins: 0.0, fats: 99.9, carbs: 0, coldLossPercent: 0, hotLossPercent: 0, pricePerUnit: 130 },
  { name: 'Масло оливковое (extra virgin)',    unit: Unit.L, calories: 898, proteins: 0.0, fats: 99.8, carbs: 0, coldLossPercent: 0, hotLossPercent: 0, pricePerUnit: 700 },
  { name: 'Майонез (классический)',  unit: Unit.KG,  calories: 680, proteins: 1.4,  fats: 75.0, carbs: 3.3,  coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 160 },
  // ── Сахар, соль, специи ──────────────────────────────────────
  { name: 'Соль поваренная',        unit: Unit.KG,  calories: 0,   proteins: 0.0,  fats: 0.0,  carbs: 0,    coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 20  },
  { name: 'Сахар-песок',            unit: Unit.KG,  calories: 399, proteins: 0.0,  fats: 0.0,  carbs: 99.8, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 65  },
  { name: 'Перец чёрный молотый',   unit: Unit.KG,  calories: 251, proteins: 10.4, fats: 3.3,  carbs: 38.7, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 900 },
  { name: 'Лавровый лист',          unit: Unit.KG,  calories: 313, proteins: 7.6,  fats: 8.4,  carbs: 48.7, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 500 },
  { name: 'Паприка молотая',        unit: Unit.KG,  calories: 289, proteins: 14.1, fats: 12.9, carbs: 53.9, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 600 },
  { name: 'Куркума',                 unit: Unit.KG,  calories: 354, proteins: 7.8,  fats: 9.9,  carbs: 64.9, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 800 },
  { name: 'Горчица (готовая)',       unit: Unit.KG,  calories: 162, proteins: 9.9,  fats: 10.4, carbs: 5.3,  coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 120 },
  // ── Соусы и консервы ─────────────────────────────────────────
  { name: 'Соус соевый',            unit: Unit.L,   calories: 53,  proteins: 8.1,  fats: 0.0,  carbs: 4.9,  coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 200 },
  { name: 'Уксус столовый (9%)',    unit: Unit.L,   calories: 11,  proteins: 0.0,  fats: 0.0,  carbs: 3.0,  coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 50  },
  { name: 'Горошек зелёный (конс.)',unit: Unit.KG,  calories: 55,  proteins: 3.6,  fats: 0.2,  carbs: 8.3,  coldLossPercent: 30, hotLossPercent: 0,  pricePerUnit: 120 },
  { name: 'Кукуруза (консервирован.)',unit: Unit.KG, calories: 119, proteins: 2.2, fats: 1.2,  carbs: 25.0, coldLossPercent: 25, hotLossPercent: 0,  pricePerUnit: 110 },
  { name: 'Маслины (без косточки)', unit: Unit.KG,  calories: 166, proteins: 1.0,  fats: 17.1, carbs: 2.2,  coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 400 },
  // ── Фрукты ───────────────────────────────────────────────────
  { name: 'Яблоки',                  unit: Unit.KG,  calories: 47,  proteins: 0.4,  fats: 0.4,  carbs: 9.8,  coldLossPercent: 12, hotLossPercent: 0,  pricePerUnit: 80  },
  { name: 'Лимон',                   unit: Unit.KG,  calories: 34,  proteins: 0.9,  fats: 0.1,  carbs: 3.6,  coldLossPercent: 40, hotLossPercent: 0,  pricePerUnit: 150 },
  { name: 'Апельсин',                unit: Unit.KG,  calories: 43,  proteins: 0.9,  fats: 0.2,  carbs: 8.1,  coldLossPercent: 30, hotLossPercent: 0,  pricePerUnit: 120 },
  // ── Бульоны и основы ─────────────────────────────────────────
  { name: 'Бульон куриный',         unit: Unit.L,   calories: 15,  proteins: 1.5,  fats: 0.5,  carbs: 1.0,  coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 40  },
  { name: 'Бульон говяжий',         unit: Unit.L,   calories: 20,  proteins: 2.0,  fats: 0.8,  carbs: 0.5,  coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 50  },
  // ── Орехи ────────────────────────────────────────────────────
  { name: 'Грецкие орехи (ядра)',   unit: Unit.KG,  calories: 654, proteins: 15.2, fats: 65.2, carbs: 7.0,  coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 1200 },
  { name: 'Арахис жареный',         unit: Unit.KG,  calories: 611, proteins: 26.3, fats: 49.4, carbs: 13.4, coldLossPercent: 0,  hotLossPercent: 0,  pricePerUnit: 280 },
  // ── Алкоголь (для приготовления) ─────────────────────────────
  { name: 'Вино белое сухое',       unit: Unit.L,   calories: 66,  proteins: 0.1,  fats: 0.0,  carbs: 0.6,  coldLossPercent: 0,  hotLossPercent: 60, pricePerUnit: 350 },
  { name: 'Вино красное сухое',     unit: Unit.L,   calories: 68,  proteins: 0.2,  fats: 0.0,  carbs: 0.3,  coldLossPercent: 0,  hotLossPercent: 60, pricePerUnit: 350 },
]

async function main() {
  console.log('🌱 Заполнение базы ингредиентами...')
  let created = 0
  for (const ing of ingredients) {
    await prisma.ingredient.upsert({
      where: { id: ing.name }, // использует name как уникальный ключ при seed
      update: {},
      create: { ...ing, isPublic: true },
    }).catch(async () => {
      // fallback: просто создать
      await prisma.ingredient.create({ data: { ...ing, isPublic: true } })
    })
    created++
  }
  console.log(`✅ Готово: ${created} ингредиентов`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
