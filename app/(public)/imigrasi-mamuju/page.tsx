import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowLeft,
  ChevronRight,
  Building2,
 
  ShieldAlert,
 
  MapPin,

  BarChart3,
  UserCheck,
  Coins,
} from 'lucide-react'
import { getMamujuData, getKegiatanList, type MamujuData } from '@/lib/supabase/data-service'
import { formatNumber, formatCurrency } from '@/lib/utils/format'
import ActivityCard from '@/components/activities/ActivityCard'
import { Metadata } from 'next'
import { createPageMetadata } from '@/lib/seo'

export const metadata: Metadata = createPageMetadata({
  title: 'Kantor Imigrasi Kelas II Non TPI Mamuju',
  description:
    'Pusat pelayanan keimigrasian terpadu meliputi penerbitan dokumen perjalanan, pengelolaan izin tinggal orang asing, serta operasi intelijen dan penegakan hukum di wilayah Mamuju.',
  path: '/imigrasi-mamuju',
})

export default async function ImigasiMamujuPage() {
  const data: MamujuData = await getMamujuData(2026)
  const mamujuKegiatan = await getKegiatanList({ unit_id: 'imigrasi-mamuju', limit: 4 })

  const mamujuPassportData = data.passportData
  const mamujuIzinTinggal = data.izinTinggal
  const mamujuIntelWas = data.intelWas
  const mamujuWNA = data.wna
  const mamujuTAK = data.tak
  const mamujuBAP = data.bap
  const mamujuPerlintasan = data.perlintasan
  const mamujuAnggaran = data.anggaran
  const mamujuPNBP = data.pnbp
  const mamujuSerapanBulanan = data.serapanBulanan

  const totalGantiPaspor =
    mamujuPassportData.breakdown.gantiMasaBerlaku.total +
    mamujuPassportData.breakdown.gantiHilang.total +
    mamujuPassportData.breakdown.gantiRusak.total

  const totalAnggaranTerserap = mamujuSerapanBulanan.reduce((sum, item) => sum + item.jumlah, 0)

  return (
    <main className="min-h-screen bg-background text-text pb-28 selection:bg-accent selection:text-white">
      {/* Contextual Nav & Clean Breadcrumbs */}
      <nav className="max-w-7xl mx-auto px-6 pt-8 mb-8">
        <Link
          href="/"
          className="inline-flex items-center text-sm font-bold text-text/60 hover:text-primary-dark transition-colors tracking-wider uppercase mb-4 group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
          Kembali ke Halaman Utama
        </Link>

        <div className="flex items-center gap-2 text-sm font-semibold tracking-wider uppercase text-text/40">
          <Link href="/" className="hover:text-primary transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3 h-3 text-text/30" />
          <span className="text-primary-dark font-bold">Imigrasi Mamuju</span>
        </div>
      </nav>

      {/* Hero Section - Soft Editorial Banner */}
      <header className="max-w-7xl mx-auto px-6 mb-20 lg:flex lg:items-center lg:gap-16">
        <div className="lg:w-1/2 mb-10 lg:mb-0">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-accent/10 text-accent font-semibold text-sm tracking-wider uppercase mb-6">
            <Building2 className="w-3.5 h-3.5" />
            Kantor Imigrasi Kelas II Non TPI
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-primary-dark tracking-tight leading-[1.08] mb-6">
            Imigrasi <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-dark via-primary to-accent">
              Mamuju
            </span>
          </h1>

          <p className="text-lg sm:text-lg text-text/75 leading-relaxed max-w-lg font-normal">
            Pusat pelayanan keimigrasian terpadu meliputi penerbitan dokumen perjalanan, pengelolaan
            izin tinggal orang asing, serta operasi intelijen dan penegakan hukum di wilayah Mamuju.
          </p>
        </div>

        {/* Foto Gedung - Floating Modern Card */}
        <div className="lg:w-1/2 relative h-[320px] md:h-[420px] w-full bg-surface overflow-hidden rounded-3xl shadow-xl transition-all duration-500 hover:shadow-2xl">
          <Image
            src="/hero-image/kanwil-mamuju.webp"
            alt="Gedung Kantor Imigrasi Mamuju"
            fill
            className="object-cover transition-transform duration-700 hover:scale-105"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          {/* Glass Badge */}
          <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between z-10">
            <span className="px-4 py-2 rounded-full text-sm font-semibold tracking-wider bg-white/20 backdrop-blur-md text-white shadow-sm">
              WILAYAH SULAWESI BARAT
            </span>
          </div>
        </div>
      </header>

      {/* SECTION 1: PELAYANAN PASPOR */}
      <section className="max-w-7xl mx-auto px-6 mb-20">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-accent mb-2">
            <BarChart3 className="w-3.5 h-3.5" />
            Statistik Pelayanan
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-heading tracking-tight">Data Penerbitan Paspor</h2>
        </div>

        {/* 3 Main Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-sm font-bold uppercase tracking-widest text-text/50 block mb-3">
              Total Penerbitan
            </span>
            <div className="text-4xl font-black text-primary-dark tracking-tight">
              {formatNumber(mamujuPassportData.total)}
            </div>
            <span className="text-sm text-text/50 mt-2 block font-medium">Akumulasi Tahun 2026</span>
          </div>

          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-sm font-bold uppercase tracking-widest text-text/50 block mb-3">
              Paspor Elektronik
            </span>
            <div className="text-4xl font-black text-heading tracking-tight">
              {formatNumber(mamujuPassportData.breakdown.pasporElektronik?.total ?? 0)}
            </div>
            <span className="text-sm text-text/50 mt-2 block font-medium">48 Halaman</span>
          </div>

          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-sm font-bold uppercase tracking-widest text-text/50 block mb-3">
              Paspor Biasa
            </span>
            <div className="text-4xl font-black text-heading tracking-tight">
              {formatNumber(mamujuPassportData.breakdown.pasporBiasa?.total ?? 0)}
            </div>
            <span className="text-sm text-text/50 mt-2 block font-medium">48 Halaman</span>
          </div>
        </div>

        {/* Tabel Rincian Permohonan Paspor (Seamless Borderless Table) */}
        <div className="bg-surface rounded-2xl shadow-sm p-4 md:p-6">
          <div className="px-4 py-2 mb-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text/50">
              Rincian Jenis Paspor
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <tbody className="text-base">
                <tr className="hover:bg-muted/40 transition-colors rounded-xl">
                  <td className="px-4 py-3.5 font-medium text-heading rounded-l-xl">Paspor Biasa 48 Halaman</td>
                  <td className="px-4 py-3.5 text-right font-bold text-primary-dark rounded-r-xl">
                    {formatNumber(mamujuPassportData.breakdown.pasporBiasa?.total ?? 0)}
                  </td>
                </tr>
                <tr className="hover:bg-muted/40 transition-colors rounded-xl">
                  <td className="px-4 py-3.5 font-medium text-heading rounded-l-xl">Paspor Elektronik 48 Halaman</td>
                  <td className="px-4 py-3.5 text-right font-bold text-primary-dark rounded-r-xl">
                    {formatNumber(mamujuPassportData.breakdown.pasporElektronik?.total ?? 0)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 1.5: PERLINTASAN */}
      {mamujuPerlintasan.total > 0 && (
        <section className="max-w-7xl mx-auto px-6 mb-20">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-accent mb-2">
              <MapPin className="w-3.5 h-3.5" />
              Perlintasan
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-heading tracking-tight">Data Perlintasan Imigrasi</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
              <span className="text-sm font-bold uppercase tracking-widest text-text/50 mb-2 block">
                Kedatangan
              </span>
              <div className="text-3xl font-black text-primary-dark mb-1 tracking-tight">
                {formatNumber(mamujuPerlintasan.kedatangan)}
              </div>
              <span className="text-sm text-text/50 font-medium">Orang masuk</span>
            </div>

            <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
              <span className="text-sm font-bold uppercase tracking-widest text-text/50 mb-2 block">
                Keberangkatan
              </span>
              <div className="text-3xl font-black text-primary-dark mb-1 tracking-tight">
                {formatNumber(mamujuPerlintasan.keberangkatan)}
              </div>
              <span className="text-sm text-text/50 font-medium">Orang keluar</span>
            </div>

            <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
              <span className="text-sm font-bold uppercase tracking-widest text-text/50 mb-2 block">
                Total Perlintasan
              </span>
              <div className="text-3xl font-black text-accent mb-1 tracking-tight">
                {formatNumber(mamujuPerlintasan.total)}
              </div>
              <span className="text-sm text-text/50 font-medium">Akumulasi 2026</span>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 2: IZIN TINGGAL */}
      <section className="max-w-7xl mx-auto px-6 mb-20">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-accent mb-2">
            <UserCheck className="w-3.5 h-3.5" />
            Keimigrasian Orang Asing
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-heading tracking-tight">Data Izin Tinggal (ITAS · ITAP · ITK)</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-sm font-bold uppercase tracking-widest text-text/50 mb-2 block">
              Total Aktif
            </span>
            <div className="text-4xl font-black text-primary-dark mb-1 tracking-tight">
              {formatNumber(mamujuIzinTinggal.total)}
            </div>
            <span className="text-sm text-text/50 font-medium">Seluruh izin tinggal tercatat</span>
          </div>

          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-sm font-bold uppercase tracking-widest text-text/50 mb-2 block">
              ITK
            </span>
            <div className="text-3xl font-black text-heading mb-1 tracking-tight">
              {formatNumber(mamujuIzinTinggal.itk)}
            </div>
            <span className="text-sm text-text/50 font-medium">Izin Tinggal Kunjungan</span>
          </div>

          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-sm font-bold uppercase tracking-widest text-text/50 mb-2 block">
              ITAP
            </span>
            <div className="text-3xl font-black text-heading mb-1 tracking-tight">
              {formatNumber(mamujuIzinTinggal.itap)}
            </div>
            <span className="text-sm text-text/50 font-medium">Izin Tinggal Tetap</span>
          </div>

          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-sm font-bold uppercase tracking-widest text-text/50 mb-2 block">
              ITAS
            </span>
            <div className="text-3xl font-black text-heading mb-1 tracking-tight">
              {formatNumber(mamujuIzinTinggal.itas)}
            </div>
            <span className="text-sm text-text/50 font-medium">Izin Tinggal Terbatas</span>
          </div>
        </div>
      </section>

      {/* SECTION 3: GIAT INTEL-WAS */}
      <section className="max-w-7xl mx-auto px-6 mb-20">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-accent mb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            Pengawasan & Intelijen
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-heading tracking-tight">GIAT Intel-WAS</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-sm font-bold uppercase tracking-widest text-text/50 mb-2 block">
              Total Operasi
            </span>
            <div className="text-4xl font-black text-primary-dark mb-1 tracking-tight">
              {formatNumber(mamujuIntelWas.total)}
            </div>
            <span className="text-sm text-text/50 font-medium">
              {formatNumber(mamujuIntelWas.totalPetugas)} total personel terlibat
            </span>
          </div>

          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-sm font-bold uppercase tracking-widest text-text/50 mb-2 block">
              Operasi Intelijen
            </span>
            <div className="text-4xl font-black text-heading mb-1 tracking-tight">
              {formatNumber(mamujuIntelWas.breakdown.operasiIntelijen.kegiatan)}
            </div>
            <span className="text-sm text-text/50 font-medium">
              {formatNumber(mamujuIntelWas.breakdown.operasiIntelijen.petugas)} personel bertugas
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-sm font-bold uppercase tracking-widest text-text/50 mb-2 block">
              Operasi Mandiri
            </span>
            <div className="text-3xl font-black text-heading mb-1 tracking-tight">
              {formatNumber(mamujuIntelWas.breakdown.operasiMandiri.kegiatan)}
            </div>
            <span className="text-sm text-text/50 font-medium">
              {formatNumber(mamujuIntelWas.breakdown.operasiMandiri.petugas)} personel
            </span>
          </div>

          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-sm font-bold uppercase tracking-widest text-text/50 mb-2 block">
              Patroli Keimigrasian
            </span>
            <div className="text-3xl font-black text-heading mb-1 tracking-tight">
              {formatNumber(mamujuIntelWas.breakdown.patroli.kegiatan)}
            </div>
            <span className="text-sm text-text/50 font-medium">
              {formatNumber(mamujuIntelWas.breakdown.patroli.petugas)} personel
            </span>
          </div>

          <div className="bg-surface p-7 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-sm font-bold uppercase tracking-widest text-text/50 mb-2 block">
              Operasi Gabungan
            </span>
            <div className="text-3xl font-black text-heading mb-1 tracking-tight">
              {formatNumber(mamujuIntelWas.breakdown.opGabungan.kegiatan)}
            </div>
            <span className="text-sm text-text/50 font-medium">
              {formatNumber(mamujuIntelWas.breakdown.opGabungan.petugas)} personel
            </span>
          </div>
        </div>
      </section>

      {/* SECTION 4: DOKUMENTASI KEGIATAN */}
      <section className="max-w-7xl mx-auto px-6 mb-20">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-black text-heading tracking-tight">Dokumentasi Kegiatan</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {mamujuKegiatan.map((kegiatan) => (
            <ActivityCard key={kegiatan.id} {...kegiatan} />
          ))}
        </div>
      </section>

      {/* SECTION 5: KEUANGAN, ANGGARAN & PNBP */}
      <section className="max-w-7xl mx-auto px-6 mb-20">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-accent mb-2">
            <Coins className="w-3.5 h-3.5" />
            Pengelolaan Keuangan
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-heading tracking-tight">Anggaran & PNBP 2026</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Anggaran Card */}
          <div className="bg-surface p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <h3 className="font-extrabold text-lg text-heading mb-6">Realisasi Anggaran</h3>
            <div className="mb-4">
              <span className="text-sm font-bold uppercase tracking-widest text-text/50 block mb-1">
                Pagu Anggaran
              </span>
              <div className="text-2xl font-black text-heading tracking-tight">
                {formatCurrency(mamujuAnggaran.pagu)}
              </div>
            </div>
            <div className="mb-6">
              <span className="text-sm font-bold uppercase tracking-widest text-text/50 block mb-1">
                Realisasi Keuangan
              </span>
              <div className="text-3xl font-black text-primary-dark tracking-tight">
                {formatCurrency(mamujuAnggaran.realisasi)}
              </div>
            </div>
            <div className="w-full bg-muted/30 rounded-full h-2 flex items-center mb-2 overflow-hidden">
              <div
                className="bg-secondary h-2 rounded-full transition-all duration-500"
                style={{ width: `${mamujuAnggaran.persentase}%` }}
              />
            </div>
            <span className="text-sm font-semibold text-text/60">
              Tingkat Serapan: {mamujuAnggaran.persentase}%
            </span>
          </div>

          {/* PNBP Card */}
          <div className="bg-surface p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <h3 className="font-extrabold text-lg text-heading mb-6">Realisasi PNBP</h3>
            <div className="mb-4">
              <span className="text-sm font-bold uppercase tracking-widest text-text/50 block mb-1">
                Target PNBP
              </span>
              <div className="text-2xl font-black text-heading tracking-tight">
                {formatCurrency(mamujuPNBP.target)}
              </div>
            </div>
            <div className="mb-6">
              <span className="text-sm font-bold uppercase tracking-widest text-text/50 block mb-1">
                Realisasi Pendapatan
              </span>
              <div className="text-3xl font-black text-success tracking-tight">
                {formatCurrency(mamujuPNBP.realisasi)}
              </div>
            </div>
            <div className="w-full bg-muted/30 rounded-full h-2 flex items-center mb-2 overflow-hidden">
              <div
                className="bg-success h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(mamujuPNBP.persentase, 100)}%` }}
              />
            </div>
            <span className="text-sm font-semibold text-text/60">
              Pencapaian Target: {mamujuPNBP.persentase}%
            </span>
          </div>
        </div>

        {/* Serapan Bulanan Table */}
        <div className="bg-surface rounded-2xl shadow-sm p-6 md:p-8">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-heading">Serapan Anggaran Bulanan 2026</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-sm font-bold uppercase tracking-wider text-text/50">
                  <th className="pb-4 px-4 w-1/3">Bulan</th>
                  <th className="pb-4 px-4 text-right w-1/3">Realisasi (Rp)</th>
                  <th className="pb-4 px-4 w-1/3">Proporsi</th>
                </tr>
              </thead>
              <tbody className="text-base">
                {mamujuSerapanBulanan.map((item, index) => {
                  const maxValue = Math.max(...mamujuSerapanBulanan.map((d) => d.jumlah))
                  const percentage = maxValue > 0 ? (item.jumlah / maxValue) * 100 : 0

                  return (
                    <tr key={index} className="hover:bg-muted/40 transition-colors rounded-xl">
                      <td className="px-4 py-4 font-semibold text-heading rounded-l-xl">{item.bulan}</td>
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
                    {formatCurrency(totalAnggaranTerserap)}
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