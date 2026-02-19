import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({ subsets: ['latin', 'cyrillic'] })

export const metadata: Metadata = {
  title: 'ТТК Эксперт — Технико-технологические карты',
  description: 'Бесплатный сервис для создания ТТК, калькуляционных карт и актов проработки по ГОСТ',
  keywords: ['ТТК', 'технико-технологическая карта', 'калькуляционная карта', 'ГОСТ', 'общепит'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}
