import { Metadata } from 'next'
import { createPageMetadata } from '@/lib/seo'
import HubungiClient from './hubungi-client'

export const metadata: Metadata = createPageMetadata({
  title: 'Hubungi Kami',
  description:
    'Hubungi kantor terkait untuk pertanyaan, saran, dan laporan seputar layanan keimigrasian di Sulawesi Barat.',
  path: '/hubungi',
})

export default function Page() {
  return <HubungiClient />
}
