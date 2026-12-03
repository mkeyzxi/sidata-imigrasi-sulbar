import {Metadata} from 'next'
import Link from 'next/link'
import Image from 'next/image'
import {notFound} from 'next/navigation'
import {ArrowLeft, CalendarDays, MapPin, Building2, Tag, ChevronRight, Share2} from 'lucide-react'
import {getKegiatanDetail} from '@/lib/supabase/data-service'
import {createPageMetadata, SITE_NAME, SITE_URL} from '@/lib/seo'
import {formatDate} from '@/lib/utils/format'
import SliderGaleri from '@/components/kegiatan/SliderGaleri'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{id: string}>
}): Promise<Metadata> {
  const {id} = await params
  const kegiatan = await getKegiatanDetail(id)

  if (!kegiatan) {
    return createPageMetadata({
      title: 'Kegiatan Tidak Ditemukan',
      description: 'Dokumentasi kegiatan keimigrasian tidak ditemukan.',
      path: `/kegiatan/${id}`,
      noIndex: true,
    })
  }

  const desc = (kegiatan.description || '').trim()
  const summary =
    desc.length > 160
      ? `${desc.slice(0, 157).trimEnd()}...`
      : desc || `${kegiatan.title} — ${kegiatan.unit} (${kegiatan.location || 'Sulawesi Barat'}).`

  return createPageMetadata({
    title: kegiatan.title,
    description: summary,
    path: `/kegiatan/${id}`,
    type: 'article',
    images: kegiatan.image
      ? [{url: kegiatan.image, alt: kegiatan.title}]
      : undefined,
  })
}

export default async function ActivityDetailPage({params}: {params: Promise<{id: string}>}) {
  const {id} = await params
  const kegiatan = await getKegiatanDetail(id)

  if (!kegiatan) {
    notFound()
  }

  const gallery =
    (kegiatan as {gallery?: string[]}).gallery &&
    (kegiatan as {gallery?: string[]}).gallery!.length > 1
      ? (kegiatan as {gallery?: string[]}).gallery!.slice(0, 3)
      : undefined

  const captions = gallery
    ? kegiatan.id === 'statis-1'
      ? [
          '[Image 1] — Suasana rapat koordinasi di BKN',
          '[Image 2] — Diskusi bersama Panitia Pusat',
          '[Image 3] — Penutupan dan foto bersama',
        ].slice(0, gallery.length)
      : gallery.map((_, idx) => `Dokumentasi ${idx + 1}`)
    : undefined

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: kegiatan.title,
    description: kegiatan.description || kegiatan.title,
    datePublished: kegiatan.date,
    image: kegiatan.image
      ? kegiatan.image.startsWith('http')
        ? kegiatan.image
        : `${SITE_URL}${kegiatan.image.startsWith('/') ? '' : '/'}${kegiatan.image}`
      : `${SITE_URL}/og-image.png`,
    author: {
      '@type': 'GovernmentOrganization',
      name: kegiatan.unit || SITE_NAME,
    },
    publisher: {
      '@type': 'GovernmentOrganization',
      name: 'Kantor Wilayah Direktorat Jenderal Imigrasi Sulawesi Barat',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/icon.png`,
      },
    },
    mainEntityOfPage: `${SITE_URL}/kegiatan/${id}`,
  }

  return (
    <main className="min-h-screen bg-background text-text pb-28 selection:bg-accent selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {/* Breadcrumbs & Navigation */}
      <nav className="max-w-5xl mx-auto px-6 pt-8 mb-8">
        <Link
          href="/kegiatan"
          className="inline-flex items-center text-sm font-bold text-text/60 hover:text-primary-dark transition-colors tracking-wider uppercase group mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
          Kembali ke Direktori
        </Link>

        {/* <div className="flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-text/40 overflow-x-auto whitespace-nowrap hide-scrollbar">
          <Link href="/" className="hover:text-primary-dark transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/kegiatan" className="hover:text-primary-dark transition-colors">
            Kegiatan
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-primary-dark truncate">{kegiatan.title}</span>
        </div> */}
      </nav>

      <article className="max-w-5xl mx-auto px-6">
        {/* Header Content */}
        <header className="mb-10">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="px-3 py-1 rounded-full bg-accent/10 text-accent font-bold text-xs tracking-wider uppercase">
              {kegiatan.type}
            </span>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface shadow-xs border border-border/50">
              <Building2 className="w-3.5 h-3.5 text-primary-dark" />
              <span className="text-xs font-bold text-text/70 uppercase tracking-wider">
                {kegiatan.unit}
              </span>
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-primary-dark tracking-tight leading-[1.1] mb-8">
            {kegiatan.title}
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 border-y border-border/60 py-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-text/50">
                <CalendarDays className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-text/40 uppercase tracking-widest leading-none mb-1">
                  Tanggal Kegiatan
                </p>
                <p className="text-sm font-bold text-heading">{formatDate(kegiatan.date)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-text/50">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-text/40 uppercase tracking-widest leading-none mb-1">
                  Lokasi Pelaksanaan
                </p>
                <p className="text-sm font-bold text-heading">{kegiatan.location || 'Sulawesi Barat'}</p>
              </div>
            </div>

            {kegiatan.bidang && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-text/50">
                  <Tag className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-text/40 uppercase tracking-widest leading-none mb-1">
                    Bidang Terkait
                  </p>
                  <p className="text-sm font-bold text-heading">{kegiatan.bidang}</p>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Featured Image / Galeri Dokumentasi */}
        {gallery ? (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-0.5 bg-accent" />
              <h3 className="font-black text-heading uppercase tracking-widest text-sm">
                Galeri Dokumentasi ({gallery.length} Foto)
              </h3>
            </div>
            <SliderGaleri
              images={gallery}
              alt={kegiatan.title}
              captions={captions}
            />
          </div>
        ) : (
          <figure className="relative aspect-[21/9] w-full rounded-3xl overflow-hidden bg-muted mb-12 shadow-sm">
            <Image
              src={kegiatan.image || 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200&q=80'}
              alt={kegiatan.title}
              fill
              className="object-cover"
              priority
            />
          </figure>
        )}

        {/* Content Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8">
            <div className="prose prose-lg max-w-none text-text/80 leading-relaxed">
              {kegiatan.description ? (
                kegiatan.description.split('\n').map((para: string, i: number) => (
                  <p key={i} className="mb-6">
                    {para}
                  </p>
                ))
              ) : (
                <p className="italic text-text/40">Tidak ada deskripsi detail untuk kegiatan ini.</p>
              )}
            </div>
            
            <div className="mt-12 pt-8 border-t border-border/60 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button className="flex items-center gap-2 text-sm font-bold text-text/60 hover:text-primary-dark transition-colors">
                  <Share2 className="w-4 h-4" />
                  Bagikan
                </button>
              </div>
              <p className="text-xs font-medium text-text/40">
                Terakhir diperbarui: {kegiatan.date}
              </p>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-8">
            <div className="bg-surface rounded-2xl p-6 border border-border/40 shadow-xs">
              <h3 className="font-black text-heading mb-4 uppercase tracking-wider text-sm">Informasi Unit</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-bold text-text/40 uppercase tracking-widest mb-1.5">Penyelenggara</p>
                  <p className="text-sm font-bold text-primary-dark leading-tight">{kegiatan.unit}</p>
                </div>
                <Link 
                  href={`/${kegiatan.unit_id}`}
                  className="inline-flex items-center text-xs font-bold text-accent hover:underline uppercase tracking-widest pt-2"
                >
                  Lihat Profil Unit <ChevronRight className="w-3 h-3 ml-1" />
                </Link>
              </div>
            </div>

            <div className="bg-primary-dark text-white rounded-2xl p-6 shadow-md">
              <h3 className="font-black mb-3 uppercase tracking-wider text-sm">Butuh Informasi?</h3>
              <p className="text-white/70 text-sm mb-6 leading-relaxed">
                Hubungi layanan informasi resmi Kantor Wilayah Direktorat Jenderal Imigrasi Sulawesi Barat untuk pertanyaan lebih lanjut.
              </p>
              <Link href="/hubungi"><button className="w-full py-3 bg-accent hover:bg-accent/90 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-colors">
                Kontak Kami
              </button></Link>
            </div>
          </aside>
        </div>
      </article>
    </main>
  )
}
