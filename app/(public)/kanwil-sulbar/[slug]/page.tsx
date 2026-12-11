import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Activity, PieChart, FolderOpen, Coins } from 'lucide-react'
import { getBidangDetail } from '@/lib/supabase/data-service'
import { createPageMetadata } from '@/lib/seo'
import { formatCurrency } from '@/lib/utils/format'
import ActivityCard from '@/components/activities/ActivityCard'
import KanwilRoTable from '@/components/kanwil/KanwilRoTable'

interface PageProps {
  params: Promise<{ slug: string }>
}

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const detail = await getBidangDetail(slug)

  if (!detail || !detail.bidang) {
    return createPageMetadata({
      title: 'Bidang Tidak Ditemukan',
      description: 'Informasi bidang tidak ditemukan di Kanwil Imigrasi Sulawesi Barat.',
      path: `/kanwil-sulbar/${slug}`,
      noIndex: true,
    })
  }

  return createPageMetadata({
    title: `${detail.bidang.name} — Kanwil Sulbar`,
    description:
      detail.bidang.description ||
      `Data kegiatan dan serapan anggaran ${detail.bidang.name} di Kantor Wilayah Direktorat Jenderal Imigrasi Sulawesi Barat.`,
    path: `/kanwil-sulbar/${detail.bidang.slug || slug}`,
  })
}

export default async function BidangDetailPage({ params }: PageProps) {
  const { slug } = await params
  const detail = await getBidangDetail(slug)

  if (!detail || !detail.bidang) {
    notFound()
  }

  const { bidang, kegiatan: kegiatanBidang, anggaran, roList, serapan: serapanData } = detail
  const totalSerapan = serapanData.reduce((sum, item) => sum + item.jumlah, 0)
  const hasCombinedTw1 =
    serapanData.some((s) => s.bulan === 'Januari' && s.jumlah === 0) &&
    serapanData.some((s) => s.bulan === 'Februari' && s.jumlah === 0) &&
    serapanData.some((s) => s.bulan === 'Maret' && s.jumlah > 0)
  const visibleSerapan = hasCombinedTw1
    ? serapanData
        .filter((s) => !(s.bulan === 'Januari' && s.jumlah === 0) && !(s.bulan === 'Februari' && s.jumlah === 0))
        .map((s) => (s.bulan === 'Maret' ? { ...s, bulan: 'TW I (Jan–Mar)' } : s))
    : serapanData
  const formatPercent = (val: number) =>
    `${val.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`

  return (
    <main className="min-h-screen bg-background text-text pb-28 selection:bg-accent selection:text-white">
      {/* Contextual Nav & Clean Breadcrumbs */}
      <nav className="max-w-7xl mx-auto px-6 pt-8 mb-8">
        <Link
          href="/kanwil-sulbar"
          className="inline-flex items-center text-sm font-bold text-text/60 hover:text-primary-dark transition-colors tracking-wider uppercase mb-4 group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
          Kembali ke Kanwil Sulbar
        </Link>

        {/* <div className="flex items-center gap-2 text-sm font-semibold tracking-wider uppercase text-text/40">
          <Link href="/" className="hover:text-primary transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3 h-3 text-text/30" />
          <Link href="/kanwil-sulbar" className="hover:text-primary transition-colors">
            Kanwil Sulbar
          </Link>
          <ChevronRight className="w-3 h-3 text-text/30" />
          <span className="text-primary-dark font-bold">{bidang.name}</span>
        </div> */}
      </nav>

      {/* Header - Editorial Style */}
      <header className="max-w-7xl mx-auto px-6 mb-16">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-accent/10 text-accent font-semibold text-sm tracking-wider uppercase mb-6">
            <FolderOpen className="w-3.5 h-3.5" />
            Bidang / Bagian Kanwil
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-primary-dark tracking-tight leading-[1.08] mb-6">
            {bidang.name}
          </h1>

          <p className="text-lg sm:text-lg text-text/75 leading-relaxed font-normal">
            {bidang.description}
          </p>
        </div>
      </header>

      {/* Executive Meta Stats - Floating Cards Grid */}
      <section className="max-w-7xl mx-auto px-6 mb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-2 text-text/50 mb-3">
              <Activity className="w-4 h-4 text-accent" />
              <span className="text-sm font-bold uppercase tracking-widest">Total Kegiatan</span>
            </div>
            <div className="text-4xl font-black text-primary-dark tracking-tight">
              {String(kegiatanBidang.length).padStart(2, '0')}
            </div>
          </div>

          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between gap-2 text-text/50 mb-3">
              <div className="flex items-center gap-2">
                <PieChart className="w-4 h-4 text-accent" />
                <span className="text-sm font-bold uppercase tracking-widest">Realisasi Anggaran</span>
              </div>
              {anggaran && (
                <span className="px-2.5 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-black">
                  {formatPercent(anggaran.persentaseRealisasi)}
                </span>
              )}
            </div>
            <div className="text-3xl font-black text-primary-dark tracking-tight">
              {formatCurrency(anggaran ? anggaran.realisasi : totalSerapan)}
            </div>
            {anggaran && (
              <p className="text-xs font-semibold text-text/60 mt-2">
                Pagu: {formatCurrency(anggaran.pagu)}
              </p>
            )}
          </div>

          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between gap-2 text-text/50 mb-3">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-accent" />
                <span className="text-sm font-bold uppercase tracking-widest">
                  {anggaran ? 'Sisa Anggaran' : 'Periode Data'}
                </span>
              </div>
              {anggaran && (
                <span className="px-2.5 py-0.5 rounded-full bg-primary-dark/10 text-primary-dark text-xs font-black">
                  {formatPercent(anggaran.persentaseSisa)}
                </span>
              )}
            </div>
            {anggaran ? (
              <>
                <div className="text-3xl font-black text-heading tracking-tight">
                  {formatCurrency(anggaran.sisa)}
                </div>
                <p className="text-xs font-semibold text-text/60 mt-2">
                  Alokasi Anggaran Kanwil: {formatPercent(anggaran.alokasiAnggaran)}
                </p>
              </>
            ) : (
              <div className="text-xl font-bold text-heading">
                Januari - September <br className="hidden md:block" /> 2026
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Kegiatan Section */}
      <section className="max-w-7xl mx-auto px-6 mb-20">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-accent mb-2">
              <FolderOpen className="w-3.5 h-3.5" />
              Dokumentasi
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-heading tracking-tight">
              Arsip Kegiatan {bidang.name}
            </h2>
          </div>
          <Link
            href="/kanwil-sulbar"
            className="inline-flex items-center text-sm font-bold uppercase tracking-wider text-accent hover:text-primary-dark transition-colors"
          >
            Semua Kegiatan Kanwil
          </Link>
        </div>
        {kegiatanBidang.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {kegiatanBidang.map((kegiatan) => (
              <ActivityCard key={kegiatan.id} {...kegiatan} />
            ))}
          </div>
        ) : (
          <div className="bg-surface rounded-2xl p-10 text-center shadow-xs">
            <p className="font-bold text-heading mb-1">Belum ada kegiatan untuk bidang ini</p>
            <p className="text-sm text-text/60">
              Kegiatan yang ditambahkan admin untuk {bidang.name} akan otomatis tampil di halaman ini.
            </p>
          </div>
        )}
      </section>

      {/* Rincian Output (RO) Bidang */}
      {roList.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 mb-20">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-accent mb-2">
              <PieChart className="w-3.5 h-3.5" />
              Matriks Output TA 2026
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-heading tracking-tight">
              Rincian Output (RO) {bidang.name}
            </h2>
            <p className="text-text/70 mt-2 text-base sm:text-lg">
              Daftar rincian kegiatan/layanan beserta pagu dan realisasi anggaran berdasarkan FA 2026.
            </p>
          </div>
          <div className="bg-surface rounded-2xl shadow-sm p-6 md:p-8">
            <KanwilRoTable roList={roList} />
          </div>
        </section>
      )}

      {/* Anggaran Section - Clean Seamless Financial Table */}
      <section className="max-w-7xl mx-auto px-6 mb-20">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-accent mb-2">
            <Coins className="w-3.5 h-3.5" />
            Pengelolaan Keuangan
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-heading tracking-tight">
            Laporan Serapan Anggaran Bulanan
          </h2>
          <p className="text-text/70 mt-2 text-base sm:text-lg">
            Detail realisasi keuangan Triwulan I hingga Desember 2026.
          </p>
        </div>

        <div className="bg-surface rounded-2xl shadow-sm p-6 md:p-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-sm font-bold uppercase tracking-wider text-text/50">
                  <th className="pb-4 px-4 w-1/3">Periode / Bulan</th>
                  <th className="pb-4 px-4 text-right w-1/3">Realisasi (Rp)</th>
                  <th className="pb-4 px-4 w-1/3">Proporsi</th>
                </tr>
              </thead>
              <tbody className="text-base">
                {visibleSerapan.map((item, index) => {
                  const maxValue = Math.max(...visibleSerapan.map((d) => d.jumlah))
                  const percentage = maxValue > 0 ? (item.jumlah / maxValue) * 100 : 0

                  return (
                    <tr key={index} className="hover:bg-muted/40 transition-colors rounded-xl">
                      <td className="px-4 py-4 font-semibold text-heading rounded-l-xl">
                        {item.bulan}
                      </td>
                      <td className="px-4 py-4 font-bold text-primary-dark text-right tracking-tight">
                        {formatCurrency(item.jumlah)}
                      </td>
                      <td className="px-4 py-4 rounded-r-xl">
                        <div className="w-full bg-muted/30 rounded-full h-2 flex items-center overflow-hidden">
                          <div
                            className="bg-secondary h-2 rounded-full transition-all duration-700"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td className="pt-6 px-4 font-black text-heading uppercase text-sm tracking-wider">
                    Total Realisasi
                  </td>
                  <td className="pt-6 px-4 font-black text-primary-dark text-right text-lg tracking-tight">
                    {formatCurrency(totalSerapan)}
                  </td>
                  <td className="pt-6 px-4"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>
    </main>
  )
}