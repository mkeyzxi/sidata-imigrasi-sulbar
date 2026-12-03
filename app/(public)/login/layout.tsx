import { Metadata } from 'next'
import { createPageMetadata } from '@/lib/seo'

export const metadata: Metadata = createPageMetadata({
  title: 'Masuk Portal Admin',
  description: 'Halaman autentikasi administrator SI Data Imigrasi Sulbar.',
  path: '/login',
  noIndex: true,
})

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

