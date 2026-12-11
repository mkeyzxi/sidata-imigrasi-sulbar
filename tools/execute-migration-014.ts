/**
 * Script untuk sinkronisasi penuh data Kanwil Sulbar TA 2026
 * Sumber: Realisasi Berdasarkan FA.xlsx (Desember 2026, TW I s.d. November 2026, Per Jenis Belanja, Rekap LHI)
 *
 * Mengganti data lama jika sudah ada atau menyisipkan jika belum ada pada:
 *  1) serapan_anggaran (36 baris: 3 bidang x 12 bulan tahun 2026, total = Rp 8.437.594.155)
 *  2) statistik_pendaftaran (unit_id = 'kanwil-sulbar', tahun = 2026):
 *     - kategori 'anggaran' (ringkasan per bidang & total)
 *     - kategori 'anggaran_ro' (17 Rincian Output / RO dari sheet Desember 2026)
 *     - kategori 'jenis_belanja' (Belanja Pegawai, Barang, Modal)
 *     - kategori 'rekap_lhi' (rekap LHI Januari-Juni)
 *
 * Cara pakai:
 *   pnpm exec tsx tools/execute-migration-014.ts
 */

import {createClient} from '@supabase/supabase-js'
import {readFileSync} from 'fs'
import {resolve} from 'path'

function loadEnv() {
  try {
    const envPath = resolve(process.cwd(), '.env.local')
    const content = readFileSync(envPath, 'utf8')
    for (const line of content.split('\n')) {
      if (line.startsWith('#') || !line.includes('=')) continue
      const [key, ...values] = line.split('=')
      const value = values.join('=').trim()
      if (value && !process.env[key.trim()]) {
        process.env[key.trim()] = value
      }
    }
  } catch (err) {
    console.warn('Gagal membaca .env.local:', err)
  }
}

loadEnv()

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    'ERROR: NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY tidak ada di .env.local',
  )
  process.exit(1)
}

async function main() {
  console.log('=== MIGRATION 014: Sinkronisasi Lengkap FA.xlsx Kanwil Sulbar (TA 2026) ===')
  const supabase = createClient(SUPABASE_URL!, SERVICE_ROLE_KEY!)

  // ------------------------------------------------------------------
  // 1. SERAPAN ANGGARAN BULANAN (TW I s/d Desember 2026)
  //    Bulan 1 & 2 = 0, Bulan 3 = kumulatif Triwulan I, Bulan 4-12 = delta bulanan
  // ------------------------------------------------------------------
  const serapanRows = [
    // bidang-1: Bagian Tata Usaha dan Umum (Total = 6.255.551.155)
    {bidang_id: 'bidang-1', bulan: 1, tahun: 2026, jumlah: 0},
    {bidang_id: 'bidang-1', bulan: 2, tahun: 2026, jumlah: 0},
    {bidang_id: 'bidang-1', bulan: 3, tahun: 2026, jumlah: 1644996997},
    {bidang_id: 'bidang-1', bulan: 4, tahun: 2026, jumlah: 522358383},
    {bidang_id: 'bidang-1', bulan: 5, tahun: 2026, jumlah: 670717944},
    {bidang_id: 'bidang-1', bulan: 6, tahun: 2026, jumlah: 455416174},
    {bidang_id: 'bidang-1', bulan: 7, tahun: 2026, jumlah: 507347944},
    {bidang_id: 'bidang-1', bulan: 8, tahun: 2026, jumlah: 474936208},
    {bidang_id: 'bidang-1', bulan: 9, tahun: 2026, jumlah: 444673802},
    {bidang_id: 'bidang-1', bulan: 10, tahun: 2026, jumlah: 447474546},
    {bidang_id: 'bidang-1', bulan: 11, tahun: 2026, jumlah: 473490157},
    {bidang_id: 'bidang-1', bulan: 12, tahun: 2026, jumlah: 614139000},

    // bidang-2: Bidang Doklanintaltus (Total = 717.032.000)
    {bidang_id: 'bidang-2', bulan: 1, tahun: 2026, jumlah: 0},
    {bidang_id: 'bidang-2', bulan: 2, tahun: 2026, jumlah: 0},
    {bidang_id: 'bidang-2', bulan: 3, tahun: 2026, jumlah: 132967000},
    {bidang_id: 'bidang-2', bulan: 4, tahun: 2026, jumlah: 20700000},
    {bidang_id: 'bidang-2', bulan: 5, tahun: 2026, jumlah: 107297000},
    {bidang_id: 'bidang-2', bulan: 6, tahun: 2026, jumlah: 25876000},
    {bidang_id: 'bidang-2', bulan: 7, tahun: 2026, jumlah: 114792000},
    {bidang_id: 'bidang-2', bulan: 8, tahun: 2026, jumlah: 63926000},
    {bidang_id: 'bidang-2', bulan: 9, tahun: 2026, jumlah: 144752000},
    {bidang_id: 'bidang-2', bulan: 10, tahun: 2026, jumlah: 29961000},
    {bidang_id: 'bidang-2', bulan: 11, tahun: 2026, jumlah: 75761000},
    {bidang_id: 'bidang-2', bulan: 12, tahun: 2026, jumlah: 1000000},

    // bidang-3: Bidang Gakkumpatnal (Total = 1.465.011.000)
    {bidang_id: 'bidang-3', bulan: 1, tahun: 2026, jumlah: 0},
    {bidang_id: 'bidang-3', bulan: 2, tahun: 2026, jumlah: 0},
    {bidang_id: 'bidang-3', bulan: 3, tahun: 2026, jumlah: 319337000},
    {bidang_id: 'bidang-3', bulan: 4, tahun: 2026, jumlah: 126466000},
    {bidang_id: 'bidang-3', bulan: 5, tahun: 2026, jumlah: 172682000},
    {bidang_id: 'bidang-3', bulan: 6, tahun: 2026, jumlah: 120026000},
    {bidang_id: 'bidang-3', bulan: 7, tahun: 2026, jumlah: 124409000},
    {bidang_id: 'bidang-3', bulan: 8, tahun: 2026, jumlah: 228002000},
    {bidang_id: 'bidang-3', bulan: 9, tahun: 2026, jumlah: 230455000},
    {bidang_id: 'bidang-3', bulan: 10, tahun: 2026, jumlah: 132196000},
    {bidang_id: 'bidang-3', bulan: 11, tahun: 2026, jumlah: 200000},
    {bidang_id: 'bidang-3', bulan: 12, tahun: 2026, jumlah: 11238000},
  ]

  const {error: delSerapanErr} = await supabase
    .from('serapan_anggaran')
    .delete()
    .eq('tahun', 2026)
    .in('bidang_id', ['bidang-1', 'bidang-2', 'bidang-3'])

  if (delSerapanErr) {
    console.error('ERROR hapus serapan_anggaran:', delSerapanErr.message)
    process.exit(1)
  }

  const {error: insSerapanErr} = await supabase.from('serapan_anggaran').insert(serapanRows)

  if (insSerapanErr) {
    console.error('ERROR insert serapan_anggaran:', insSerapanErr.message)
    process.exit(1)
  }
  console.log(`✓ serapan_anggaran diperbarui (${serapanRows.length} baris, total Rp 8.437.594.155)`)

  // ------------------------------------------------------------------
  // 2. STATISTIK_PENDAFTARAN KANWIL SULBAR (TA 2026)
  //    (anggaran, anggaran_ro, jenis_belanja, rekap_lhi)
  // ------------------------------------------------------------------
  const {error: delStatErr} = await supabase
    .from('statistik_pendaftaran')
    .delete()
    .eq('unit_id', 'kanwil-sulbar')
    .eq('tahun', 2026)
    .in('kategori', ['anggaran', 'anggaran_ro', 'jenis_belanja', 'rekap_lhi'])

  if (delStatErr) {
    console.error('ERROR hapus statistik_pendaftaran kanwil:', delStatErr.message)
    process.exit(1)
  }

  const roItems = [
    // GAKKUM (bidang-3) — Total Pagu 1.770.989.000 | Realisasi 1.465.011.000
    {
      kode: '6161.BHB.U01',
      bidang_id: 'bidang-3',
      nama: 'Operasi Intelijen Keimigrasian di Wilayah',
      target: 9,
      satuan: 'Operasi',
      output_realisasi: 3,
      pagu: 618787000,
      realisasi: 385590000,
      sisa: 233197000,
      persentase: 62.31,
    },
    {
      kode: '6161.BHB.U03',
      bidang_id: 'bidang-3',
      nama: 'Operasi Gabungan di Wilayah',
      target: 1,
      satuan: 'Operasi',
      output_realisasi: 0,
      pagu: 90949000,
      realisasi: 90949000,
      sisa: 0,
      persentase: 100.0,
    },
    {
      kode: '6161.BHB.U04',
      bidang_id: 'bidang-3',
      nama: 'Penyidikan Tindak Pidana Keimigrasian di Wilayah',
      target: 2,
      satuan: 'Operasi',
      output_realisasi: 0,
      pagu: 9709000,
      realisasi: 0,
      sisa: 9709000,
      persentase: 0.0,
    },
    {
      kode: '6161.QHB.U02',
      bidang_id: 'bidang-3',
      nama: 'Operasi Mandiri di Wilayah',
      target: 4,
      satuan: 'Operasi',
      output_realisasi: 1,
      pagu: 161924000,
      realisasi: 161924000,
      sisa: 0,
      persentase: 100.0,
    },
    {
      kode: '6161.BIB.001',
      bidang_id: 'bidang-3',
      nama: 'Tindakan Administratif Keimigrasian',
      target: 6,
      satuan: 'Orang',
      output_realisasi: 0,
      pagu: 14298000,
      realisasi: 9258000,
      sisa: 5040000,
      persentase: 64.75,
    },
    {
      kode: '6161.BKA.001',
      bidang_id: 'bidang-3',
      nama: 'Pengawasan Keimigrasian',
      target: 14,
      satuan: 'Orang',
      output_realisasi: 2,
      pagu: 253097000,
      realisasi: 215732000,
      sisa: 37365000,
      persentase: 85.24,
    },
    {
      kode: '6161.EBD.002',
      bidang_id: 'bidang-3',
      nama: 'Pembinaan dan Koordinasi Bidang Intelijen, Penegakan Hukum dan Kepatuhan Internal Keimigrasian',
      target: 6,
      satuan: 'Kegiatan',
      output_realisasi: 3,
      pagu: 622225000,
      realisasi: 601558000,
      sisa: 20667000,
      persentase: 96.68,
    },

    // DOKLAN (bidang-2) — Total Pagu 754.060.000 | Realisasi 717.032.000
    {
      kode: '6161.EBD.001',
      bidang_id: 'bidang-2',
      nama: 'Pembinaan dan Koordinasi Bidang Layanan Keimigrasian',
      target: 6,
      satuan: 'Kegiatan',
      output_realisasi: 3,
      pagu: 754060000,
      realisasi: 717032000,
      sisa: 37028000,
      persentase: 95.09,
    },

    // TUM (bidang-1) — Total Pagu 6.895.703.000 | Realisasi 6.255.551.155
    {
      kode: '6163.EBA.962',
      bidang_id: 'bidang-1',
      nama: 'Layanan Umum',
      target: 1,
      satuan: 'Layanan',
      output_realisasi: 1,
      pagu: 177598000,
      realisasi: 157133000,
      sisa: 20465000,
      persentase: 88.48,
    },
    {
      kode: '6163.EBA.963',
      bidang_id: 'bidang-1',
      nama: 'Layanan Data dan Informasi',
      target: 1,
      satuan: 'Layanan',
      output_realisasi: 1,
      pagu: 94214000,
      realisasi: 83172000,
      sisa: 11042000,
      persentase: 88.28,
    },
    {
      kode: '6163.EBA.207',
      bidang_id: 'bidang-1',
      nama: 'Layanan BMN',
      target: 1,
      satuan: 'Layanan',
      output_realisasi: 1,
      pagu: 10000000,
      realisasi: 10000000,
      sisa: 0,
      persentase: 100.0,
    },
    {
      kode: '6163.EBA.994',
      bidang_id: 'bidang-1',
      nama: 'Layanan Perkantoran',
      target: 1,
      satuan: 'Layanan',
      output_realisasi: 1,
      pagu: 5920254000,
      realisasi: 5494731515,
      sisa: 425522485,
      persentase: 92.81,
    },
    {
      kode: '6163.EBB.951',
      bidang_id: 'bidang-1',
      nama: 'Layanan Sarana Internal',
      target: 1,
      satuan: 'Layanan',
      output_realisasi: 1,
      pagu: 302187000,
      realisasi: 201824640,
      sisa: 100362360,
      persentase: 66.79,
    },
    {
      kode: '6163.EBC.954',
      bidang_id: 'bidang-1',
      nama: 'Layanan Manajemen SDM Internal',
      target: 1,
      satuan: 'Layanan',
      output_realisasi: 1,
      pagu: 155041000,
      realisasi: 105157000,
      sisa: 49884000,
      persentase: 67.83,
    },
    {
      kode: '6163.EBD.001',
      bidang_id: 'bidang-1',
      nama: 'Koordinasi dan Konsultasi Perencanaan dan Pelaksanaan Anggaran',
      target: 2,
      satuan: 'Kegiatan',
      output_realisasi: 1,
      pagu: 187245000,
      realisasi: 173698000,
      sisa: 13547000,
      persentase: 92.77,
    },
    {
      kode: '6163.EBD.Z27',
      bidang_id: 'bidang-1',
      nama: 'Layanan Manajemen Keuangan',
      target: 1,
      satuan: 'Layanan',
      output_realisasi: 1,
      pagu: 19000000,
      realisasi: 18819000,
      sisa: 181000,
      persentase: 99.05,
    },
    {
      kode: '6163.EBD.Z32',
      bidang_id: 'bidang-1',
      nama: 'Layanan Reformasi Kinerja',
      target: 1,
      satuan: 'Layanan',
      output_realisasi: 1,
      pagu: 30164000,
      realisasi: 11016000,
      sisa: 19148000,
      persentase: 36.52,
    },
  ]

  const statRows = [
    // Ringkasan Anggaran per Bidang & Total (Desember 2026)
    {
      unit_id: 'kanwil-sulbar',
      kategori: 'anggaran',
      sub_kategori: 'bidang-1',
      label: 'Bagian Tata Usaha dan Umum (TUM)',
      nilai: 6255551155,
      detail: {
        kode: 'TUM',
        bidang_id: 'bidang-1',
        pagu: 6895703000,
        realisasi: 6255551155,
        persentase_realisasi: 90.72,
        sisa: 640151845,
        persentase_sisa: 9.28,
        alokasi_anggaran: 73.2,
      },
      tahun: 2026,
    },
    {
      unit_id: 'kanwil-sulbar',
      kategori: 'anggaran',
      sub_kategori: 'bidang-2',
      label: 'Bidang Doklanintaltus (DOKLAN)',
      nilai: 717032000,
      detail: {
        kode: 'DOKLAN',
        bidang_id: 'bidang-2',
        pagu: 754060000,
        realisasi: 717032000,
        persentase_realisasi: 95.09,
        sisa: 37028000,
        persentase_sisa: 4.91,
        alokasi_anggaran: 8.0,
      },
      tahun: 2026,
    },
    {
      unit_id: 'kanwil-sulbar',
      kategori: 'anggaran',
      sub_kategori: 'bidang-3',
      label: 'Bidang Gakkumpatnal (GAKKUM)',
      nilai: 1465011000,
      detail: {
        kode: 'GAKKUM',
        bidang_id: 'bidang-3',
        pagu: 1770989000,
        realisasi: 1465011000,
        persentase_realisasi: 82.72,
        sisa: 305978000,
        persentase_sisa: 17.28,
        alokasi_anggaran: 18.8,
      },
      tahun: 2026,
    },
    {
      unit_id: 'kanwil-sulbar',
      kategori: 'anggaran',
      sub_kategori: 'pagu',
      label: 'Total Pagu Anggaran',
      nilai: 9420752000,
      detail: {tahun: 2026},
      tahun: 2026,
    },
    {
      unit_id: 'kanwil-sulbar',
      kategori: 'anggaran',
      sub_kategori: 'realisasi',
      label: 'Total Realisasi Anggaran',
      nilai: 8437594155,
      detail: {persentase: 89.56},
      tahun: 2026,
    },
    {
      unit_id: 'kanwil-sulbar',
      kategori: 'anggaran',
      sub_kategori: 'sisa',
      label: 'Total Sisa Anggaran',
      nilai: 983157845,
      detail: {persentase: 10.44},
      tahun: 2026,
    },

    // Rincian Output (RO)
    ...roItems.map((ro) => ({
      unit_id: 'kanwil-sulbar',
      kategori: 'anggaran_ro',
      sub_kategori: ro.kode,
      label: ro.nama,
      nilai: ro.realisasi,
      detail: ro,
      tahun: 2026,
    })),

    // Per Jenis Belanja (dari sheet Per Jenis Belanja - myintress.kemenkeu.go.id)
    {
      unit_id: 'kanwil-sulbar',
      kategori: 'jenis_belanja',
      sub_kategori: 'belanja_pegawai',
      label: 'Belanja Pegawai',
      nilai: 3535052967,
      detail: {pagu: 3749684000, realisasi: 3535052967, sisa: 214631033, persentase: 94.28},
      tahun: 2026,
    },
    {
      unit_id: 'kanwil-sulbar',
      kategori: 'jenis_belanja',
      sub_kategori: 'belanja_barang',
      label: 'Belanja Barang',
      nilai: 3995892522,
      detail: {pagu: 5645978000, realisasi: 3995892522, sisa: 1650085478, persentase: 70.77},
      tahun: 2026,
    },
    {
      unit_id: 'kanwil-sulbar',
      kategori: 'jenis_belanja',
      sub_kategori: 'belanja_modal',
      label: 'Belanja Modal',
      nilai: 200126340,
      detail: {pagu: 202680000, realisasi: 200126340, sisa: 2553660, persentase: 98.74},
      tahun: 2026,
    },

    // Rekap LHI (dari sheet Rekap LHI: total 39)
    {
      unit_id: 'kanwil-sulbar',
      kategori: 'rekap_lhi',
      sub_kategori: 'total',
      label: 'Rekap LHI (Januari - Juni 2026)',
      nilai: 39,
      detail: {JANUARI: 1, FEBRUARI: 3, MARET: 0, APRIL: 0, MEI: 17, JUNI: 18},
      tahun: 2026,
    },
  ]

  const {data: insertedStat, error: insStatErr} = await supabase
    .from('statistik_pendaftaran')
    .insert(statRows)
    .select('id, kategori, sub_kategori')

  if (insStatErr) {
    console.error('ERROR insert statistik_pendaftaran:', insStatErr.message)
    process.exit(1)
  }
  console.log(
    `✓ statistik_pendaftaran Kanwil Sulbar diperbarui (${insertedStat?.length || 0} baris)`,
  )
}

main()
