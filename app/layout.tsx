import type {Metadata} from 'next'
import {Inter} from 'next/font/google'
import './globals.css'
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGES,
} from '@/lib/seo'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  // ---- Basic tags ----
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    'imigrasi',
    'keimigrasian',
    'sulawesi barat',
    'kanwil',
    'direktorat jenderal imigrasi',
    'data imigrasi',
    'kanwil sulbar',
    'kantor imigrasi mamuju',
    'kantor imigrasi polman',
  ],
  applicationName: SITE_NAME,
  authors: [{ name: 'Kantor Wilayah Direktorat Jenderal Imigrasi Sulawesi Barat' }],
  creator: 'Kantor Wilayah Direktorat Jenderal Imigrasi Sulawesi Barat',
  publisher: 'Kantor Wilayah Direktorat Jenderal Imigrasi Sulawesi Barat',
  formatDetection: {
    email: false,
    address: false,
    telephone: true,
  },
  category: 'government',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },

  // ---- Icons (favicon, apple-touch, etc.) ----
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      {
        url: '/apple-touch-icon.png',
        sizes: '180x180',
      },
      {
        url: '/icon.png',
        sizes: '512x512',
      },
    ],
  },
  manifest: '/manifest.json',

  // ---- Open Graph (Facebook, LinkedIn, WhatsApp, Slack, …) ----
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: '/',
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: DEFAULT_OG_IMAGES,
  },

  // ---- Twitter (X) card ----
  twitter: {
    card: 'summary_large_image',
    creator: '@imigrasisulbar',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ['/icon.png', '/og-image.png'],
  },

  // ---- Google Search Console verification ----
  verification: {
    google: '_eMtffMwiTmfRCP4-KtSuAreuEhmd6Y-gLvWvtWhAWU',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id">
      <body className={`${inter.variable} antialiased`}>{children}</body>
    </html>
  )
}
