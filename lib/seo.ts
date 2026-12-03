import type { Metadata } from 'next'

/**
 * URL produksi kanonik — memakai subdomain www sesuai konfigurasi Google Search Console
 * dan domain utama https://www.data-imigrasi-sulbar.my.id
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://www.data-imigrasi-sulbar.my.id'
).replace(/\/+$/, '')

export const SITE_NAME = 'SI Data Imigrasi Sulbar'

export const DEFAULT_TITLE =
  'SI Data Imigrasi Sulbar — Sistem Informasi Data Keimigrasian Terintegrasi'

export const DEFAULT_DESCRIPTION =
  'Portal informasi dan data keimigrasian terintegrasi di wilayah Sulawesi Barat meliputi Kantor Wilayah, Kantor Imigrasi Mamuju, dan Kantor Imigrasi Polewali Mandar.'

export const DEFAULT_OG_IMAGES = [
  {
    url: '/icon.png',
    width: 512,
    height: 512,
    alt: 'SI Data Imigrasi Sulbar',
  },
  {
    url: '/og-image.png',
    width: 1200,
    height: 630,
    alt: 'SI Data Imigrasi Sulbar',
  },
]

interface PageMetadataOptions {
  title: string
  /** Gunakan judul persis tanpa template `%s | SI Data Imigrasi Sulbar` (cocok untuk beranda). */
  absoluteTitle?: boolean
  description: string
  /** Path relatif dengan diawali `/` (mis. `/data`, `/tentang`, atau `/`). */
  path: string
  keywords?: string[]
  images?: Array<{ url: string; width?: number; height?: number; alt?: string }> | string[]
  type?: 'website' | 'article'
  noIndex?: boolean
}

/**
 * Membangun objek `Metadata` Next.js per-halaman secara konsisten agar setiap route
 * memiliki `canonical`, `openGraph.url`, `openGraph.title`, dan `twitter` masing-masing.
 */
export function createPageMetadata({
  title,
  absoluteTitle = false,
  description,
  path,
  keywords,
  images,
  type = 'website',
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const normalizedPath = path === '/' ? '/' : path.startsWith('/') ? path : `/${path}`
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`
  const ogImages = images && images.length > 0 ? images : DEFAULT_OG_IMAGES

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: normalizedPath,
    },
    openGraph: {
      type,
      locale: 'id_ID',
      url: normalizedPath,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      creator: '@imigrasisulbar',
      title: fullTitle,
      description,
      images: ogImages.map((img) => (typeof img === 'string' ? img : img.url)),
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
            googleBot: { index: false, follow: false },
          },
        }
      : {}),
  }
}

