import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  experimental: {
    serverComponentsExternalPackages: ['pdfmake', '@prisma/client'],
  },
  images: {
    domains: ['lh3.googleusercontent.com'],
  },
}

export default nextConfig
