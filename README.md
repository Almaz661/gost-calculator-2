# ТТК Эксперт — Open Source

Бесплатный аналог ChefExpert.Cloud для создания технико-технологических карт по ГОСТ/ТР ТС.
EU-хостинг, GDPR-совместимый.

## Стек
- **Frontend**: Next.js 15 (App Router) + Tailwind CSS + shadcn/ui + TanStack Query + Zustand
- **Backend**: Next.js API Routes + Prisma ORM
- **БД**: PostgreSQL 16
- **Авторизация**: NextAuth.js (email + Google OAuth)
- **PDF**: pdfmake

## Быстрый старт

```bash
git clone https://github.com/your-org/ttk-expert
cd ttk-expert
cp .env.example .env
docker-compose up -d
npm install
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

## Деплой (production)

```bash
docker-compose -f docker-compose.prod.yml up -d
```
