import { Metadata } from 'next'
import { createPageMetadata } from '@/lib/seo'
import { getKanwilData, getKegiatanList } from '@/lib/supabase/data-service'
import KegiatanClient from './kegiatan-client'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = createPageMetadata({
  title: 'Data Kegiatan Keimigrasian',
  description:
    'Arsip dan jadwal operasional dari Kantor Wilayah Direktorat Jenderal Imigrasi Sulawesi Barat, Imigrasi Mamuju, dan Imigrasi Polman.',
  path: '/kegiatan',
})

export default async function Page() {
  const [initialKegiatan, kanwilData] = await Promise.all([
    getKegiatanList(),
    getKanwilData(),
  ])
  const bidangOptions = kanwilData.bidang.map((b) => ({
    id: b.id,
    name: b.name,
  }))
  return (
    <KegiatanClient
      initialKegiatan={initialKegiatan}
      bidangOptions={bidangOptions}
    />
  )
}
