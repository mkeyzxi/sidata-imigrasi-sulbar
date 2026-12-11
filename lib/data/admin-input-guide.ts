export type UnitId = 'kanwil-sulbar' | 'imigrasi-mamuju' | 'imigrasi-polman'

export type DetailFieldType = 'number' | 'text' | 'bidang'

export interface DetailFieldSpec {
  key: string
  label: string
  type: DetailFieldType
  placeholder?: string
  helper?: string
}

export interface PresetOption {
  label: string
  sub_kategori: string | null
  hint?: string
}

export interface CategoryGuide {
  key: string
  title: string
  description: string
  publicSection: string
  nilaiLabel: string
  nilaiFormat: 'currency' | 'count'
  unitNote?: string
  presets: PresetOption[]
  detailFields: DetailFieldSpec[]
}

export interface UnitGuide {
  unitId: UnitId
  title: string
  shortName: string
  publicHref: string
  publicLabel: string
  summary: string
  hasSerapan: boolean
  hasBidang: boolean
  workflowSteps: {
    step: string
    title: string
    description: string
    href: string
    actionLabel: string
  }[]
  categories: CategoryGuide[]
}

export const KANWIL_BIDANG_OPTIONS = [
  {value: 'bidang-1', label: 'Bagian Tata Usaha dan Umum'},
  {value: 'bidang-2', label: 'Bidang Doklanintaltus'},
  {value: 'bidang-3', label: 'Bidang Gakkumpatnal'},
]

export const UNIT_GUIDES: Record<UnitId, UnitGuide> = {
  'kanwil-sulbar': {
    unitId: 'kanwil-sulbar',
    title: 'Kantor Wilayah Direktorat Jenderal Imigrasi Sulawesi Barat',
    shortName: 'Kanwil Sulbar',
    publicHref: '/kanwil-sulbar',
    publicLabel: 'Lihat Halaman Kanwil Sulbar',
    summary:
      'Mengelola anggaran per bidang & Rincian Output (RO), realisasi serapan bulanan, jenis belanja, dan berita kegiatan per bidang.',
    hasSerapan: true,
    hasBidang: true,
    workflowSteps: [
      {
        step: '1',
        title: 'Input Serapan Bulanan (Jan–Des)',
        description:
          'Isi realisasi anggaran bulanan tiap bidang. Total otomatis bisa disinkronkan ke ringkasan Pagu & Realisasi Kanwil.',
        href: '/admin/serapan',
        actionLabel: 'Buka Serapan Bulanan',
      },
      {
        step: '2',
        title: 'Kelola Data Anggaran, RO & Belanja',
        description:
          'Perbarui Pagu total, Realisasi per Bidang, Rincian Output (RO), dan Jenis Belanja (51/52/53).',
        href: '/admin/data?unit=kanwil-sulbar',
        actionLabel: 'Kelola Data Kanwil',
      },
      {
        step: '3',
        title: 'Input Kegiatan per Bidang',
        description:
          'Publikasikan kegiatan untuk Tata Usaha & Umum, Doklanintaltus, atau Gakkumpatnal agar tampil di /kanwil-sulbar.',
        href: '/admin/kegiatan?unit=kanwil-sulbar',
        actionLabel: 'Kelola Kegiatan Kanwil',
      },
    ],
    categories: [
      {
        key: 'anggaran',
        title: 'Ringkasan Anggaran Kanwil & per Bidang',
        description:
          'Menampilkan Pagu total, Realisasi total, Sisa anggaran, serta breakdown masing-masing 3 bidang.',
        publicSection: 'Halaman Kanwil Sulbar → Ringkasan Anggaran & Kartu Bidang',
        nilaiLabel: 'Nilai Utama (Rp)',
        nilaiFormat: 'currency',
        unitNote:
          'Untuk total realisasi per bidang, Anda juga bisa mengisi lewat menu Serapan Anggaran lalu klik Sinkronkan.',
        presets: [
          {label: 'Pagu Anggaran Total', sub_kategori: 'pagu', hint: 'Total DIPA Kanwil (Rp)'},
          {
            label: 'Realisasi Anggaran Total',
            sub_kategori: 'realisasi',
            hint: 'Total terserap (Rp)',
          },
          {
            label: 'Sisa Anggaran Total',
            sub_kategori: 'sisa',
            hint: 'Pagu dikurangi Realisasi (Rp)',
          },
          {
            label: 'Bagian Tata Usaha dan Umum',
            sub_kategori: 'bidang-1',
            hint: 'Anggaran bidang-1 (nilai utama = Realisasi)',
          },
          {
            label: 'Bidang Doklanintaltus',
            sub_kategori: 'bidang-2',
            hint: 'Anggaran bidang-2 (nilai utama = Realisasi)',
          },
          {
            label: 'Bidang Gakkumpatnal',
            sub_kategori: 'bidang-3',
            hint: 'Anggaran bidang-3 (nilai utama = Realisasi)',
          },
        ],
        detailFields: [
          {key: 'kode', label: 'Kode Bidang/Item', type: 'text', placeholder: 'Contoh: 7606 / EBA'},
          {key: 'pagu', label: 'Pagu (Rp)', type: 'number', placeholder: '0'},
          {key: 'realisasi', label: 'Realisasi (Rp)', type: 'number', placeholder: '0'},
          {key: 'sisa', label: 'Sisa (Rp)', type: 'number', placeholder: '0'},
          {key: 'persentase', label: 'Persentase (%)', type: 'number', placeholder: '0'},
          {
            key: 'persentase_realisasi',
            label: 'Persentase Realisasi Bidang (%)',
            type: 'number',
            placeholder: '0',
          },
          {key: 'persentase_sisa', label: 'Persentase Sisa (%)', type: 'number', placeholder: '0'},
          {
            key: 'alokasi_anggaran',
            label: 'Porsi Alokasi Anggaran (%)',
            type: 'number',
            placeholder: '0',
          },
        ],
      },
      {
        key: 'anggaran_ro',
        title: 'Rincian Output (RO) FA',
        description:
          'Daftar realisasi per kode RO (seperti EBA.956, EBA.994, QDB.001, dll) lengkap dengan target dan satuan output.',
        publicSection: 'Halaman Kanwil Sulbar → Tabel Rincian Output (RO)',
        nilaiLabel: 'Realisasi RO (Rp)',
        nilaiFormat: 'currency',
        presets: [
          {
            label: 'Layanan Umum dan Dukungan Perkantoran',
            sub_kategori: 'EBA.994.001',
            hint: 'Contoh kode RO di bidang-1',
          },
          {
            label: 'Layanan Pengawasan Keimigrasian',
            sub_kategori: 'QDB.001.001',
            hint: 'Contoh kode RO di bidang-3',
          },
        ],
        detailFields: [
          {key: 'kode', label: 'Kode RO', type: 'text', placeholder: 'Contoh: EBA.994.001'},
          {key: 'bidang_id', label: 'Bidang Penanggung Jawab', type: 'bidang'},
          {key: 'nama', label: 'Nama Rincian Output', type: 'text', placeholder: 'Uraian RO'},
          {key: 'target', label: 'Target Volume', type: 'number', placeholder: '1'},
          {
            key: 'satuan',
            label: 'Satuan Output',
            type: 'text',
            placeholder: 'Layanan / Dokumen / Orang',
          },
          {key: 'output_realisasi', label: 'Realisasi Output', type: 'number', placeholder: '0'},
          {key: 'pagu', label: 'Pagu RO (Rp)', type: 'number', placeholder: '0'},
          {key: 'realisasi', label: 'Realisasi RO (Rp)', type: 'number', placeholder: '0'},
          {key: 'sisa', label: 'Sisa RO (Rp)', type: 'number', placeholder: '0'},
          {key: 'persentase', label: 'Persentase (%)', type: 'number', placeholder: '0'},
        ],
      },
      {
        key: 'jenis_belanja',
        title: 'Realisasi per Jenis Belanja',
        description:
          'Pagu dan realisasi Belanja Pegawai (51), Belanja Barang (52), dan Belanja Modal (53).',
        publicSection: 'Halaman Kanwil Sulbar → Ringkasan Jenis Belanja',
        nilaiLabel: 'Realisasi Belanja (Rp)',
        nilaiFormat: 'currency',
        presets: [
          {label: 'Belanja Pegawai (51)', sub_kategori: '51_pegawai', hint: 'Kode akun 51'},
          {label: 'Belanja Barang (52)', sub_kategori: '52_barang', hint: 'Kode akun 52'},
          {label: 'Belanja Modal (53)', sub_kategori: '53_modal', hint: 'Kode akun 53'},
        ],
        detailFields: [
          {key: 'pagu', label: 'Pagu (Rp)', type: 'number', placeholder: '0'},
          {key: 'realisasi', label: 'Realisasi (Rp)', type: 'number', placeholder: '0'},
          {key: 'sisa', label: 'Sisa (Rp)', type: 'number', placeholder: '0'},
          {key: 'persentase', label: 'Persentase (%)', type: 'number', placeholder: '0'},
        ],
      },
      {
        key: 'rekap_lhi',
        title: 'Rekap LHI / Catatan Keuangan',
        description:
          'Catatan rekapitulasi Lembar Hasil Inventarisasi atau ringkasan evaluasi FA Kanwil.',
        publicSection: 'Arsip / Rekapitulasi FA Kanwil',
        nilaiLabel: 'Nilai Rekap (Rp / Jumlah)',
        nilaiFormat: 'currency',
        presets: [
          {label: 'Rekap LHI Kanwil Sulbar', sub_kategori: 'rekap_lhi', hint: 'Rekapitulasi utama'},
        ],
        detailFields: [
          {
            key: 'sumber',
            label: 'Sumber Dokumen',
            type: 'text',
            placeholder: 'Contoh: Realisasi FA 2026',
          },
          {
            key: 'periode',
            label: 'Periode',
            type: 'text',
            placeholder: 'Contoh: TW I / Jan–Mar 2026',
          },
          {key: 'catatan', label: 'Catatan', type: 'text', placeholder: 'Keterangan singkat'},
        ],
      },
    ],
  },
  'imigrasi-mamuju': {
    unitId: 'imigrasi-mamuju',
    title: 'Kantor Imigrasi Kelas II Non TPI Mamuju',
    shortName: 'Imigrasi Mamuju',
    publicHref: '/imigrasi-mamuju',
    publicLabel: 'Lihat Halaman Imigrasi Mamuju',
    summary:
      'Mengelola statistik layanan Paspor, Izin Tinggal, Perlintasan, BAP, Intel-Was, TAK, Anggaran, PNBP, serta berita kegiatan Mamuju.',
    hasSerapan: false,
    hasBidang: false,
    workflowSteps: [
      {
        step: '1',
        title: 'Input Statistik Layanan Keimigrasian',
        description:
          'Lengkapi data Paspor, Izin Tinggal, Perlintasan, BAP, Intel-Was, dan TAK agar grafik di /imigrasi-mamuju terupdate.',
        href: '/admin/data?unit=imigrasi-mamuju',
        actionLabel: 'Input Data Mamuju',
      },
      {
        step: '2',
        title: 'Input Anggaran & Realisasi PNBP',
        description:
          'Masukkan Pagu & Realisasi Anggaran serta Target & Realisasi PNBP Kanim Mamuju.',
        href: '/admin/data?unit=imigrasi-mamuju&kategori=anggaran',
        actionLabel: 'Input Anggaran & PNBP',
      },
      {
        step: '3',
        title: 'Publikasi Berita / Kegiatan Mamuju',
        description: 'Tambahkan dokumentasi kegiatan Kanim Mamuju (maksimal 3 foto per kegiatan).',
        href: '/admin/kegiatan?unit=imigrasi-mamuju',
        actionLabel: 'Kelola Kegiatan Mamuju',
      },
    ],
    categories: [
      {
        key: 'paspor',
        title: 'Penerbitan Paspor',
        description: 'Total penerbitan paspor serta rincian Paspor Biasa / Elektronik 48 Halaman.',
        publicSection: 'Halaman Imigrasi Mamuju → Grafik & Kartu Paspor',
        nilaiLabel: 'Jumlah Paspor (Dokumen)',
        nilaiFormat: 'count',
        presets: [
          {label: 'Total Paspor', sub_kategori: null, hint: 'Wajib diisi untuk total kartu utama'},
          {label: 'Paspor Biasa 48 Halaman', sub_kategori: 'biasa'},
          {label: 'Paspor Elektronik 48 Halaman', sub_kategori: 'elektronik'},
          {label: 'Baru', sub_kategori: 'baru'},
          {label: 'Baru Percepatan', sub_kategori: 'baru_percepatan'},
          {label: 'Ganti Masa Berlaku', sub_kategori: 'ganti_masa_berlaku'},
          {label: 'Ganti Hilang', sub_kategori: 'ganti_hilang'},
          {label: 'Ganti Rusak', sub_kategori: 'ganti_rusak'},
        ],
        detailFields: [
          {key: 'jenis', label: 'Jenis Paspor', type: 'text', placeholder: 'biasa / elektronik'},
          {key: 'halaman', label: 'Jumlah Halaman', type: 'number', placeholder: '48'},
        ],
      },
      {
        key: 'izin_tinggal',
        title: 'Izin Tinggal WNA',
        description:
          'Jumlah layanan Izin Tinggal Kunjungan (ITK), Terbatas (ITAS), dan Tetap (ITAP).',
        publicSection: 'Halaman Imigrasi Mamuju → Grafik Izin Tinggal',
        nilaiLabel: 'Jumlah Layanan (Permohonan)',
        nilaiFormat: 'count',
        presets: [
          {label: 'Total Izin Tinggal', sub_kategori: null, hint: 'Akumulasi ITK + ITAS + ITAP'},
          {label: 'ITK', sub_kategori: 'ITK', hint: 'Izin Tinggal Kunjungan'},
          {label: 'ITAS', sub_kategori: 'ITAS', hint: 'Izin Tinggal Terbatas'},
          {label: 'ITAP', sub_kategori: 'ITAP', hint: 'Izin Tinggal Tetap'},
        ],
        detailFields: [
          {key: 'ITK', label: 'Rincian ITK', type: 'number', placeholder: '0'},
          {key: 'ITAS', label: 'Rincian ITAS', type: 'number', placeholder: '0'},
          {key: 'ITAP', label: 'Rincian ITAP', type: 'number', placeholder: '0'},
        ],
      },
      {
        key: 'perlintasan',
        title: 'Data Perlintasan',
        description: 'Jumlah perlintasan Kedatangan dan Keberangkatan orang.',
        publicSection: 'Halaman Imigrasi Mamuju → Bagian Perlintasan',
        nilaiLabel: 'Jumlah Perlintasan (Orang)',
        nilaiFormat: 'count',
        presets: [
          {label: 'Total Perlintasan', sub_kategori: null},
          {label: 'Kedatangan', sub_kategori: 'kedatangan'},
          {label: 'Keberangkatan', sub_kategori: 'keberangkatan'},
        ],
        detailFields: [
          {key: 'kedatangan', label: 'Jumlah Kedatangan', type: 'number', placeholder: '0'},
          {key: 'keberangkatan', label: 'Jumlah Keberangkatan', type: 'number', placeholder: '0'},
        ],
      },
      {
        key: 'BAP',
        title: 'Berita Acara Pemeriksaan (BAP)',
        description: 'Rekap BAP Paspor Hilang dan BAP Paspor Rusak.',
        publicSection: 'Halaman Imigrasi Mamuju → Bagian Penindakan / BAP',
        nilaiLabel: 'Jumlah BAP (Berkas)',
        nilaiFormat: 'count',
        presets: [
          {label: 'Total BAP', sub_kategori: null},
          {label: 'BAP Hilang', sub_kategori: 'hilang'},
          {label: 'BAP Rusak', sub_kategori: 'rusak'},
        ],
        detailFields: [
          {key: 'hilang', label: 'Jumlah Hilang', type: 'number', placeholder: '0'},
          {key: 'rusak', label: 'Jumlah Rusak', type: 'number', placeholder: '0'},
        ],
      },
      {
        key: 'intel_was',
        title: 'Intelijen & Pengawasan (Intel-Was)',
        description:
          'Jumlah kegiatan operasi intelijen, patroli pengawasan orang asing, Timpora, dan desa binaan.',
        publicSection: 'Halaman Imigrasi Mamuju → Bagian Intel-Was',
        nilaiLabel: 'Jumlah Kegiatan',
        nilaiFormat: 'count',
        presets: [
          {label: 'Total Kegiatan Intel-WAS', sub_kategori: null},
          {label: 'Operasi Intelijen', sub_kategori: 'ops_intelijen'},
          {label: 'Operasi Mandiri/Pengawasan', sub_kategori: 'ops_mandiri'},
          {label: 'Patroli Pengawasan Orang Asing', sub_kategori: 'patroli'},
          {label: 'Operasi Gabungan', sub_kategori: 'ops_gabungan'},
          {label: 'Rapat Timpora', sub_kategori: 'timpora'},
          {label: 'Desa Binaan', sub_kategori: 'desa_binaan'},
        ],
        detailFields: [
          {key: 'petugas', label: 'Jumlah Petugas Terlibat', type: 'number', placeholder: '0'},
        ],
      },
      {
        key: 'TAK',
        title: 'Tindakan Administratif Keimigrasian (TAK)',
        description:
          'Jumlah kasus dan jumlah orang yang dikenai Tindakan Administratif Keimigrasian.',
        publicSection: 'Halaman Imigrasi Mamuju → Bagian TAK',
        nilaiLabel: 'Jumlah Kasus TAK',
        nilaiFormat: 'count',
        presets: [
          {label: 'Total TAK', sub_kategori: null, hint: 'Isi jumlah orang di rincian bawah'},
        ],
        detailFields: [{key: 'orang', label: 'Jumlah Orang', type: 'number', placeholder: '0'}],
      },
      {
        key: 'WNA',
        title: 'Data Orang Asing (WNA)',
        description: 'Total warga negara asing terdaftar di wilayah kerja Kanim Mamuju.',
        publicSection: 'Halaman Imigrasi Mamuju → Ringkasan WNA',
        nilaiLabel: 'Jumlah WNA (Orang)',
        nilaiFormat: 'count',
        presets: [{label: 'Total WNA', sub_kategori: null}],
        detailFields: [],
      },
      {
        key: 'anggaran',
        title: 'Anggaran Kanim Mamuju',
        description: 'Total Pagu DIPA dan Realisasi serapan anggaran Kanim Mamuju.',
        publicSection: 'Halaman Imigrasi Mamuju → Kartu Anggaran',
        nilaiLabel: 'Nilai Anggaran (Rp)',
        nilaiFormat: 'currency',
        presets: [
          {label: 'Pagu Anggaran', sub_kategori: 'pagu'},
          {label: 'Realisasi Anggaran', sub_kategori: 'realisasi'},
        ],
        detailFields: [
          {key: 'persentase', label: 'Persentase Serapan (%)', type: 'number', placeholder: '0'},
        ],
      },
      {
        key: 'pnbp',
        title: 'PNBP Kanim Mamuju',
        description: 'Target dan Realisasi Penerimaan Negara Bukan Pajak (PNBP) Kanim Mamuju.',
        publicSection: 'Halaman Imigrasi Mamuju → Kartu PNBP',
        nilaiLabel: 'Nilai PNBP (Rp)',
        nilaiFormat: 'currency',
        presets: [
          {label: 'Target PNBP', sub_kategori: 'target'},
          {label: 'Realisasi PNBP', sub_kategori: 'realisasi'},
        ],
        detailFields: [
          {key: 'persentase', label: 'Persentase Capaian (%)', type: 'number', placeholder: '0'},
        ],
      },
    ],
  },
  'imigrasi-polman': {
    unitId: 'imigrasi-polman',
    title: 'Kantor Imigrasi Kelas II Non TPI Polewali Mandar',
    shortName: 'Imigrasi Polman',
    publicHref: '/imigrasi-polman',
    publicLabel: 'Lihat Halaman Imigrasi Polman',
    summary:
      'Mengelola statistik Paspor, Izin Tinggal, Anggaran per jenis belanja (Pegawai/Barang/Modal), PNBP, serta kegiatan Polman.',
    hasSerapan: false,
    hasBidang: false,
    workflowSteps: [
      {
        step: '1',
        title: 'Input Statistik Paspor & Izin Tinggal',
        description:
          'Perbarui Total Paspor (Baru & Penggantian) serta ITK, ITAS, ITAP untuk Kanim Polewali Mandar.',
        href: '/admin/data?unit=imigrasi-polman&kategori=paspor',
        actionLabel: 'Input Paspor & Izin Tinggal',
      },
      {
        step: '2',
        title: 'Input Anggaran & PNBP Polman',
        description:
          'Isi Pagu & Realisasi Total maupun per Jenis Belanja (Pegawai, Barang, Modal) serta Target & Realisasi PNBP.',
        href: '/admin/data?unit=imigrasi-polman&kategori=anggaran',
        actionLabel: 'Input Anggaran & PNBP',
      },
      {
        step: '3',
        title: 'Publikasi Berita / Kegiatan Polman',
        description:
          'Tambahkan dokumentasi kegiatan Kanim Polewali Mandar agar muncul di halaman publik.',
        href: '/admin/kegiatan?unit=imigrasi-polman',
        actionLabel: 'Kelola Kegiatan Polman',
      },
    ],
    categories: [
      {
        key: 'paspor',
        title: 'Penerbitan Paspor',
        description: 'Total penerbitan paspor, Paspor Baru, dan Paspor Penggantian.',
        publicSection: 'Halaman Imigrasi Polman → Grafik & Kartu Paspor',
        nilaiLabel: 'Jumlah Paspor (Dokumen)',
        nilaiFormat: 'count',
        presets: [
          {label: 'Total Paspor', sub_kategori: null, hint: 'Wajib untuk angka total utama'},
          {label: 'Paspor Baru', sub_kategori: 'baru'},
          {label: 'Paspor Penggantian', sub_kategori: 'penggantian'},
        ],
        detailFields: [
          {
            key: 'catatan',
            label: 'Catatan Sumber',
            type: 'text',
            placeholder: 'Contoh: Rekap Jan–Nov 2026',
          },
        ],
      },
      {
        key: 'izin_tinggal',
        title: 'Izin Tinggal WNA',
        description: 'Rekap layanan ITK, ITAS, dan ITAP pada Kanim Polewali Mandar.',
        publicSection: 'Halaman Imigrasi Polman → Grafik Izin Tinggal',
        nilaiLabel: 'Jumlah Layanan (Permohonan)',
        nilaiFormat: 'count',
        presets: [
          {label: 'Total Izin Tinggal', sub_kategori: null},
          {label: 'ITK', sub_kategori: 'ITK'},
          {label: 'ITAS', sub_kategori: 'ITAS'},
          {label: 'ITAP', sub_kategori: 'ITAP'},
        ],
        detailFields: [
          {key: 'ITK', label: 'Rincian ITK', type: 'number', placeholder: '0'},
          {key: 'ITAS', label: 'Rincian ITAS', type: 'number', placeholder: '0'},
          {key: 'ITAP', label: 'Rincian ITAP', type: 'number', placeholder: '0'},
        ],
      },
      {
        key: 'anggaran',
        title: 'Anggaran & Rincian Belanja Polman',
        description:
          'Pagu & Realisasi Anggaran Total serta breakdown Belanja Pegawai, Belanja Barang, dan Belanja Modal.',
        publicSection: 'Halaman Imigrasi Polman → Kartu Anggaran & Rincian Belanja',
        nilaiLabel: 'Nilai Anggaran (Rp)',
        nilaiFormat: 'currency',
        presets: [
          {label: 'Pagu Anggaran', sub_kategori: 'pagu'},
          {label: 'Realisasi Anggaran', sub_kategori: 'realisasi'},
          {label: 'Pagu Pegawai', sub_kategori: 'pegawai'},
          {label: 'Realisasi Pegawai', sub_kategori: 'realisasi_pegawai'},
          {label: 'Pagu Barang', sub_kategori: 'barang'},
          {label: 'Realisasi Barang', sub_kategori: 'realisasi_barang'},
          {label: 'Pagu Modal', sub_kategori: 'modal'},
          {label: 'Realisasi Modal', sub_kategori: 'realisasi_modal'},
        ],
        detailFields: [
          {key: 'persentase', label: 'Persentase Serapan (%)', type: 'number', placeholder: '0'},
          {key: 'sisa', label: 'Sisa Anggaran (Rp)', type: 'number', placeholder: '0'},
        ],
      },
      {
        key: 'pnbp',
        title: 'PNBP Kanim Polman',
        description: 'Target dan Realisasi Penerimaan Negara Bukan Pajak (PNBP) Kanim Polman.',
        publicSection: 'Halaman Imigrasi Polman → Kartu PNBP',
        nilaiLabel: 'Nilai PNBP (Rp)',
        nilaiFormat: 'currency',
        presets: [
          {label: 'Target PNBP', sub_kategori: 'target'},
          {label: 'Realisasi PNBP', sub_kategori: 'realisasi'},
        ],
        detailFields: [
          {key: 'persentase', label: 'Persentase Capaian (%)', type: 'number', placeholder: '0'},
        ],
      },
    ],
  },
}

export const ALL_UNIT_IDS: UnitId[] = ['kanwil-sulbar', 'imigrasi-mamuju', 'imigrasi-polman']

export function isKnownUnitId(value: string | null | undefined): value is UnitId {
  return value === 'kanwil-sulbar' || value === 'imigrasi-mamuju' || value === 'imigrasi-polman'
}

export function getUnitGuide(unitId: string | null | undefined): UnitGuide | null {
  if (!isKnownUnitId(unitId)) return null
  return UNIT_GUIDES[unitId]
}

export function getCategoryGuide(
  unitId: string | null | undefined,
  kategori: string | null | undefined,
): CategoryGuide | null {
  const unit = getUnitGuide(unitId)
  if (!unit || !kategori) return null
  return unit.categories.find((c) => c.key === kategori) ?? null
}

/** Format nilai statistik secara rapi (Rupiah untuk anggaran/PNBP/RO, pemisah ribuan untuk jumlah) */
export function formatStatValue(nilai: number, format: 'currency' | 'count' = 'count'): string {
  const num = Number(nilai || 0)
  if (format === 'currency') {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(num)
  }
  return new Intl.NumberFormat('id-ID').format(num)
}

const DETAIL_KEY_LABELS: Record<string, string> = {
  kode: 'Kode',
  bidang_id: 'Bidang',
  nama: 'Uraian',
  pagu: 'Pagu',
  realisasi: 'Realisasi',
  sisa: 'Sisa',
  persentase: 'Serapan',
  persentase_realisasi: 'Serapan',
  persentase_sisa: 'Sisa %',
  alokasi_anggaran: 'Alokasi',
  target: 'Target',
  satuan: 'Satuan',
  output_realisasi: 'Output',
  orang: 'Orang',
  petugas: 'Petugas',
  catatan: 'Catatan',
  sumber: 'Sumber',
  periode: 'Periode',
}

const CURRENCY_DETAIL_KEYS = new Set(['pagu', 'realisasi', 'sisa'])
const PERCENT_DETAIL_KEYS = new Set([
  'persentase',
  'persentase_realisasi',
  'persentase_sisa',
  'alokasi_anggaran',
])

const BIDANG_SHORT_NAMES: Record<string, string> = {
  'bidang-1': 'TU & Umum',
  'bidang-2': 'Doklanintaltus',
  'bidang-3': 'Gakkumpatnal',
}

/** Mengubah objek detail JSONB menjadi badge teks yang mudah dibaca manusia */
export function formatDetailBadges(
  detail: Record<string, unknown> | null | undefined,
): {key: string; label: string; value: string}[] {
  if (!detail || typeof detail !== 'object') return []
  const badges: {key: string; label: string; value: string}[] = []

  for (const [k, rawVal] of Object.entries(detail)) {
    if (rawVal === null || rawVal === undefined || rawVal === '') continue
    const label = DETAIL_KEY_LABELS[k] || k

    let formatted = String(rawVal)
    if (k === 'bidang_id' && typeof rawVal === 'string') {
      formatted = BIDANG_SHORT_NAMES[rawVal] || rawVal
    } else if (typeof rawVal === 'number') {
      if (CURRENCY_DETAIL_KEYS.has(k)) {
        formatted = formatStatValue(rawVal, 'currency')
      } else if (PERCENT_DETAIL_KEYS.has(k)) {
        formatted = `${rawVal}%`
      } else {
        formatted = new Intl.NumberFormat('id-ID').format(rawVal)
      }
    }

    badges.push({key: k, label, value: formatted})
  }

  return badges
}
