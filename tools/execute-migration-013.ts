/**
 * Script untuk menjalankan migration 013_update_kanwil_anggaran.sql ke Supabase
 * Sumber data: WhatsApp Image 2026-12-11 at 15.06.24.jpeg
 *
 * Cara pakai:
 *   pnpm exec tsx tools/execute-migration-013.ts
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve } from 'path'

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
  console.error('ERROR: NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY tidak ada di .env.local')
  process.exit(1)
}

async function main() {
  console.log('=== MIGRATION 013: Update Data Anggaran Kanwil Sulbar (TA 2026) ===')
  console.log('Target:', SUPABASE_URL)

  const supabase = createClient(SUPABASE_URL!, SERVICE_ROLE_KEY!)

  // 1. Hapus data anggaran Kanwil Sulbar tahun 2026 jika sudah ada
  const { error: delError } = await supabase
    .from('statistik_pendaftaran')
    .delete()
    .eq('unit_id', 'kanwil-sulbar')
    .eq('tahun', 2026)
    .eq('kategori', 'anggaran')

  if (delError) {
    console.error('ERROR saat menghapus data lama:', delError.message)
    process.exit(1)
  }
  console.log('✓ Data anggaran Kanwil Sulbar 2026 lama dibersihkan (jika ada)')

  // 2. Sisipkan data terbaru dari gambar
  const rows = [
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
      detail: { tahun: 2026 },
      tahun: 2026,
    },
    {
      unit_id: 'kanwil-sulbar',
      kategori: 'anggaran',
      sub_kategori: 'realisasi',
      label: 'Total Realisasi Anggaran',
      nilai: 8437594155,
      detail: { persentase: 89.56 },
      tahun: 2026,
    },
    {
      unit_id: 'kanwil-sulbar',
      kategori: 'anggaran',
      sub_kategori: 'sisa',
      label: 'Total Sisa Anggaran',
      nilai: 983157845,
      detail: { persentase: 10.44 },
      tahun: 2026,
    },
  ]

  const { data, error: insError } = await supabase
    .from('statistik_pendaftaran')
    .insert(rows)
    .select('id, sub_kategori, label, nilai')

  if (insError) {
    console.error('ERROR saat menyisipkan data baru:', insError.message)
    process.exit(1)
  }

  console.log(`✓ Berhasil push ${data?.length || 0} baris anggaran Kanwil Sulbar ke Supabase:`)
  for (const row of data || []) {
    console.log(`  - [${row.id}] ${row.sub_kategori}: ${row.label} = ${row.nilai}`)
  }
}

main()

