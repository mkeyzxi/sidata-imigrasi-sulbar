import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'
import { getKanwilData, getKegiatanList } from '@/lib/supabase/data-service'
import { kanwilBidang as fallbackBidang } from '@/lib/data/kanwil'

export const dynamic = 'force-dynamic'

function toValidDate(value?: string | null): Date {
  if (!value) return new Date()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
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

  // Halaman detail bidang Kanwil Sulbar
  let bidangList = fallbackBidang
  try {
    const kanwilData = await getKanwilData()
    if (kanwilData?.bidang?.length) {
      bidangList = kanwilData.bidang
    }
  } catch (err) {
    console.warn('Sitemap: gagal memuat daftar bidang:', err)
  }

  const bidangEntries: MetadataRoute.Sitemap = bidangList
    .filter((b) => Boolean(b.slug))
    .map((b) => ({
      url: `${SITE_URL}/kanwil-sulbar/${encodeURIComponent(b.slug)}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    }))

  // Halaman detail kegiatan (statis + Supabase terbit)
  let kegiatanEntries: MetadataRoute.Sitemap = []
  try {
    const kegiatanList = await getKegiatanList()
    kegiatanEntries = kegiatanList.map((k) => ({
      url: `${SITE_URL}/kegiatan/${encodeURIComponent(String(k.id))}`,
      lastModified: toValidDate(k.date),
      changeFrequency: 'weekly',
      priority: 0.7,
    }))
  } catch (err) {
    console.warn('Sitemap: gagal memuat daftar kegiatan:', err)
  }

  // Deduplikasi berdasarkan URL agar sitemap tetap valid
  const seen = new Set<string>()
  return [...staticEntries, ...bidangEntries, ...kegiatanEntries].filter((entry) => {
    if (seen.has(entry.url)) return false
    seen.add(entry.url)
    return true
  })
}
