import Link from 'next/link'
import Image from 'next/image'
import {ArrowLeft, ArrowRight, Building2, Calendar, FileText, Network, Activity} from 'lucide-react'
import { getKanwilData, getKegiatanList } from '@/lib/supabase/data-service'
import KanwilKegiatanTabs from '@/components/kanwil/KanwilKegiatanTabs'
import {formatCurrency} from '@/lib/utils/format'
import { Metadata } from 'next'
import { createPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = createPageMetadata({
  title: 'Kantor Wilayah Imigrasi Sulawesi Barat',
  description:
    'Pusat koordinasi, administrasi, struktur bidang, dan informasi data keimigrasian di lingkungan Kantor Wilayah Direktorat Jenderal Imigrasi Sulawesi Barat.',
  path: '/kanwil-sulbar',
})

export default async function KanwilSulbarPage() {
  const [kanwilData, kanwilKegiatan] = await Promise.all([
    getKanwilData(),
    getKegiatanList({ unit_id: 'kanwil-sulbar' }),
  ])
  const kanwilBidang = kanwilData.bidang
  const kanwilSerapanBidang = kanwilData.serapanByBidang

  const totalKegiatan = kanwilKegiatan.length

  // Hitung jumlah kegiatan per bidang dari daftar kegiatan Kanwil
  const kegiatanCountByBidang = kanwilKegiatan.reduce<Record<string, number>>((acc, item) => {
    if (item.bidang_id) {
      acc[item.bidang_id] = (acc[item.bidang_id] || 0) + 1
    }
    return acc
  }, {})

  // Total serapan = akumulasi dari SEMUA bidang (bukan hanya satu)
  const totalAnggaranTerserap = Object.values(kanwilSerapanBidang).reduce(
    (grandSum, daftarBulanan) =>
      grandSum + (daftarBulanan || []).reduce((sum, item) => sum + item.jumlah, 0),
    0,
  )

  return (
    <main className="min-h-screen bg-background text-text pb-28 selection:bg-accent selection:text-white">
      {/* Contextual Back Navigation */}
      <nav className="max-w-7xl mx-auto px-6 pt-8 mb-8">
        <Link
          href="/"
          className="inline-flex items-center text-sm font-bold text-text/60 hover:text-primary-dark transition-colors tracking-wider uppercase group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
          Kembali ke Halaman Utama
        </Link>
      </nav>

      {/* Hero Section - Clean Editorial Split */}
      <header className="max-w-7xl mx-auto px-6 mb-16 lg:flex lg:items-center lg:gap-16">
        <div className="lg:w-1/2 mb-10 lg:mb-0">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-accent/10 text-accent font-semibold text-sm tracking-wider uppercase mb-6">
            <Building2 className="w-3.5 h-3.5" />
            Unit Kerja Utama
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-black text-primary-dark tracking-tight leading-[1.08] mb-6">
            Kantor Wilayah <br /> Direktorat Jenderal Imigrasi Sulawesi Barat
          </h1>

          <p className="text-lg sm:text-lg text-text/75 leading-relaxed max-w-lg font-normal">
            Pusat koordinasi, administrasi, dan informasi data keimigrasian di lingkungan
            Kantor Wilayah Direktorat Jenderal Imigrasi Sulawesi Barat.
          </p>
        </div>

        {/* Foto Gedung - Seamless Elevated Card */}
        <div className="lg:w-1/2 relative h-[320px] sm:h-[400px] w-full bg-surface rounded-2xl overflow-hidden shadow-md group">
          <Image
            src="/hero-image/kanwil-sulbar.webp"
            alt="Gedung Kantor Wilayah Direktorat Jenderal Imigrasi Sulawesi Barat"
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary-dark/30 via-transparent to-transparent" />
        </div>
      </header>

      {/* Executive Stats Data - Floating Cards Grid */}
      <section className="max-w-7xl mx-auto px-6 mb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 text-text/50 mb-3">
              <Building2 className="w-4 h-4 text-accent" />
              <span className="text-sm font-bold uppercase tracking-widest">Total Bidang</span>
            </div>
            <div className="text-4xl font-black text-primary-dark tracking-tight">
              {String(totalBidang).padStart(2, '0')}
            </div>
          </div> */}

          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 text-text/50 mb-3">
              <Calendar className="w-4 h-4 text-accent" />
              <span className="text-sm font-bold uppercase tracking-widest">Total Semua Kegiatan Kanwil</span>
            </div>
            <div className="text-4xl font-black text-primary-dark tracking-tight mb-4">
              {String(totalKegiatan).padStart(2, '0')}
            </div>
            <div className="flex flex-wrap gap-2">
              {kanwilBidang.map((bidang) => (
                <Link
                  key={bidang.id}
                  href={`/kanwil-sulbar/${bidang.slug}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-background hover:bg-accent/10 text-xs font-semibold text-text/75 hover:text-primary-dark transition-colors"
                >
                  <span>{bidang.name}:</span>
                  <span className="font-black text-accent">
                    {kegiatanCountByBidang[bidang.id] || 0}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 text-text/50 mb-3">
              <FileText className="w-4 h-4 text-accent" />
              <span className="text-sm font-bold uppercase tracking-widest">
                TOTAL SERAPAN KANTOR WILAYAH
              </span>
            </div>
            <div className="text-3xl font-black text-primary-dark tracking-tight">
              {formatCurrency(totalAnggaranTerserap)}
            </div>
          </div>
        </div>
      </section>

      {/* Direktori Bidang - Modern Interactive List */}
      <section className="max-w-7xl mx-auto px-6 mb-20">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-accent mb-2">
            <Network className="w-3.5 h-3.5" />
            Struktur Organisasi
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-heading tracking-tight">
            Struktur Bidang
          </h2>
          <p className="text-text/70 mt-2 text-base sm:text-lg">
            Pilih bidang untuk menelusuri data kegiatan dan serapan anggaran secara rinci.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {kanwilBidang.map((bidang, index) => {
            const countBidang = kegiatanCountByBidang[bidang.id] || 0
            return (
              <Link
                key={bidang.id}
                href={`/kanwil-sulbar/${bidang.slug}`}
                className="group flex flex-col md:flex-row md:items-center justify-between p-6 sm:p-7 bg-surface rounded-2xl shadow-sm hover:shadow-xl hover:shadow-primary-dark/15 transition-all duration-300 cursor-pointer focus-visible:ring-4 focus-visible:ring-accent/60 focus-visible:ring-offset-2 outline-none hover:bg-primary-dark hover:-translate-y-0.5"
              >
                <div className="flex items-start md:items-center gap-6">
                  <span className="font-black text-accent text-lg md:text-xl transition-transform duration-300 group-hover:scale-110">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-lg font-bold text-heading group-hover:text-accent transition-colors">
                        {bidang.name}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-accent/10 text-accent group-hover:bg-white/15 group-hover:text-white text-xs font-bold transition-colors">
                        {countBidang} Kegiatan
                      </span>
                    </div>
                    <p className="text-base text-text/70 group-hover:text-white/90 mt-1 max-w-2xl transition-colors">
                      {bidang.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4 md:mt-0 flex items-center text-sm font-bold uppercase tracking-wider text-accent md:opacity-0 md:-translate-x-3 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 group-hover:text-white shrink-0">
                  Lihat Detail <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Timeline / Grid Kegiatan per Bidang */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-accent mb-2">
              <Activity className="w-3.5 h-3.5" />
              Aktivitas Terbaru
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-heading tracking-tight">
              Kegiatan Kanwil per Bidang
            </h2>
            <p className="text-text/70 mt-2 text-base sm:text-lg">
              Telusuri seluruh arsip kegiatan tingkat Kanwil secara menyeluruh atau berdasarkan masing-masing bidang.
            </p>
          </div>
          <Link
            href="/kegiatan"
            className="hidden sm:inline-flex items-center text-sm font-bold uppercase tracking-wider text-accent hover:text-primary-dark transition-colors group"
          >
            Lihat Semua Kegiatan{' '}
            <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <KanwilKegiatanTabs bidangList={kanwilBidang} kegiatan={kanwilKegiatan} />

        <div className="mt-8 sm:hidden">
          <Link
            href="/kegiatan"
            className="flex items-center justify-center w-full py-3.5 bg-surface text-primary-dark font-bold text-sm uppercase tracking-wider rounded-xl shadow-sm hover:shadow-md transition-all"
          >
            Lihat Semua Kegiatan
          </Link>
        </div>
      </section>
    </main>
  )
}
