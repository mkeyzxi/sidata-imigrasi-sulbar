import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'
import { getKanwilData, getKegiatanList } from '@/lib/supabase/data-service'
import { kanwilBidang as fallbackBidang } from '@/lib/data/kanwil'

// Cache sitemap di CDN selama 1 jam agar respons instan (<100ms) untuk Googlebot
// dan tidak terkena timeout cold-start serverless saat GSC mengambil peta situs.
export const revalidate = 3600

function toValidDate(value?: string | null): Date {
  if (!value) return new Date()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/kanwil-sulbar`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/imigrasi-mamuju`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/imigrasi-polman`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/data`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/kegiatan`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/tentang`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/hubungi`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ]

  // Muat bidang & kegiatan secara paralel agar generasi sitemap jauh lebih cepat
  const [kanwilResult, kegiatanResult] = await Promise.allSettled([
    getKanwilData(),
    getKegiatanList(),
  ])

  const bidangList =
    kanwilResult.status === 'fulfilled' && kanwilResult.value?.bidang?.length
      ? kanwilResult.value.bidang
      : fallbackBidang

  if (kanwilResult.status === 'rejected') {
    console.warn('Sitemap: gagal memuat daftar bidang:', kanwilResult.reason)
  }

  const bidangEntries: MetadataRoute.Sitemap = bidangList
    .filter((b) => Boolean(b.slug))
    .map((b) => ({
      url: `${SITE_URL}/kanwil-sulbar/${encodeURIComponent(b.slug)}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    }))

  let kegiatanEntries: MetadataRoute.Sitemap = []
  if (kegiatanResult.status === 'fulfilled') {
    kegiatanEntries = kegiatanResult.value.map((k) => ({
      url: `${SITE_URL}/kegiatan/${encodeURIComponent(k.slug || String(k.id))}`,
      lastModified: toValidDate(k.date),
      changeFrequency: 'weekly',
      priority: 0.7,
    }))
  } else {
    console.warn('Sitemap: gagal memuat daftar kegiatan:', kegiatanResult.reason)
  }

  // Deduplikasi berdasarkan URL agar sitemap tetap valid
  const seen = new Set<string>()
  return [...staticEntries, ...bidangEntries, ...kegiatanEntries].filter((entry) => {
    if (seen.has(entry.url)) return false
    seen.add(entry.url)
    return true
  })
}
