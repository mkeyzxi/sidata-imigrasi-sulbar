// Data dummy untuk Kanwil Sulbar
export const kanwilBidang = [
  {
    id: "bidang-1",
    name: "Bagian Tata Usaha dan Umum",
    slug: "tata-usaha-dan-umum",
    description: "Mengelola administrasi, kepegawaian, keuangan, dan rumah tangga kantor"
  },
  {
    id: "bidang-2",
    name: "Bidang Doklanintaltus",
    slug: "doklanintaltus",
    description: "Bidang Dokumen Perjalanan, Izin Tinggal dan Sistem Informasi Keimigrasian"
  },
  {
    id: "bidang-3",
    name: "Bidang Gakkumpatnal",
    slug: "gakkumpatnal",
    description: "Bidang Intelijen dan Penindakan Keimigrasian"
  }
];

export const kanwilKegiatan = [
  {
    id: "1",
    title: "Rapat Koordinasi Internal",
    date: "2026-09-12",
    bidang: "Bagian Tata Usaha dan Umum",
    location: "Mamuju",
    description: "Rapat rutin koordinasi administrasi dan kepegawaian",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=600&q=80"
  },
  {
    id: "2",
    title: "Pelayanan Paspor Kolektif",
    date: "2026-09-18",
    bidang: "Bidang Doklanintaltus",
    location: "Mamuju",
    description: "Kegiatan jemput bola pelayanan paspor kepada masyarakat",
    image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&q=80"
  },
  {
    id: "3",
    title: "Operasi Gabungan Pengawasan",
    date: "2026-09-23",
    bidang: "Bidang Gakkumpatnal",
    location: "Sulawesi Barat",
    description: "Kegiatan pengawasan orang asing bersama instansi terkait",
    image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=600&q=80"
  },
  {
    id: "4",
    title: "Evaluasi Serapan Anggaran",
    date: "2026-09-28",
    bidang: "Bagian Tata Usaha dan Umum",
    location: "Mamuju",
    description: "Evaluasi pelaksanaan anggaran triwulan III",
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&q=80"
  }
];

export type KanwilBidangAnggaran = {
  bidangId: string
  kode: string
  pagu: number
  realisasi: number
  persentaseRealisasi: number
  sisa: number
  persentaseSisa: number
  alokasiAnggaran: number
}

export type KanwilAnggaranSummary = {
  pagu: number
  realisasi: number
  persentaseRealisasi: number
  sisa: number
  persentaseSisa: number
}

export const defaultKanwilAnggaranByBidang: Record<string, KanwilBidangAnggaran> = {
  'bidang-1': {
    bidangId: 'bidang-1',
    kode: 'TUM',
    pagu: 6895703000,
    realisasi: 6255551155,
    persentaseRealisasi: 90.72,
    sisa: 640151845,
    persentaseSisa: 9.28,
    alokasiAnggaran: 73.2,
  },
  'bidang-2': {
    bidangId: 'bidang-2',
    kode: 'DOKLAN',
    pagu: 754060000,
    realisasi: 717032000,
    persentaseRealisasi: 95.09,
    sisa: 37028000,
    persentaseSisa: 4.91,
    alokasiAnggaran: 8.0,
  },
  'bidang-3': {
    bidangId: 'bidang-3',
    kode: 'GAKKUM',
    pagu: 1770989000,
    realisasi: 1465011000,
    persentaseRealisasi: 82.72,
    sisa: 305978000,
    persentaseSisa: 17.28,
    alokasiAnggaran: 18.8,
  },
}

export const defaultKanwilAnggaranTotal: KanwilAnggaranSummary = {
  pagu: 9420752000,
  realisasi: 8437594155,
  persentaseRealisasi: 89.56,
  sisa: 983157845,
  persentaseSisa: 10.44,
}

export type KanwilRoItem = {
  kode: string
  bidang_id: string
  nama: string
  target: number
  satuan: string
  output_realisasi: number
  pagu: number
  realisasi: number
  sisa: number
  persentase: number
}

export type KanwilJenisBelanjaItem = {
  sub_kategori: string
  label: string
  pagu: number
  realisasi: number
  sisa: number
  persentase: number
}

export const defaultKanwilRoList: KanwilRoItem[] = [
  { kode: '6161.BHB.U01', bidang_id: 'bidang-3', nama: 'Operasi Intelijen Keimigrasian di Wilayah', target: 9, satuan: 'Operasi', output_realisasi: 3, pagu: 618787000, realisasi: 385590000, sisa: 233197000, persentase: 62.31 },
  { kode: '6161.BHB.U03', bidang_id: 'bidang-3', nama: 'Operasi Gabungan di Wilayah', target: 1, satuan: 'Operasi', output_realisasi: 0, pagu: 90949000, realisasi: 90949000, sisa: 0, persentase: 100.0 },
  { kode: '6161.BHB.U04', bidang_id: 'bidang-3', nama: 'Penyidikan Tindak Pidana Keimigrasian di Wilayah', target: 2, satuan: 'Operasi', output_realisasi: 0, pagu: 9709000, realisasi: 0, sisa: 9709000, persentase: 0.0 },
  { kode: '6161.QHB.U02', bidang_id: 'bidang-3', nama: 'Operasi Mandiri di Wilayah', target: 4, satuan: 'Operasi', output_realisasi: 1, pagu: 161924000, realisasi: 161924000, sisa: 0, persentase: 100.0 },
  { kode: '6161.BIB.001', bidang_id: 'bidang-3', nama: 'Tindakan Administratif Keimigrasian', target: 6, satuan: 'Orang', output_realisasi: 0, pagu: 14298000, realisasi: 9258000, sisa: 5040000, persentase: 64.75 },
  { kode: '6161.BKA.001', bidang_id: 'bidang-3', nama: 'Pengawasan Keimigrasian', target: 14, satuan: 'Orang', output_realisasi: 2, pagu: 253097000, realisasi: 215732000, sisa: 37365000, persentase: 85.24 },
  { kode: '6161.EBD.002', bidang_id: 'bidang-3', nama: 'Pembinaan dan Koordinasi Bidang Intelijen, Penegakan Hukum dan Kepatuhan Internal Keimigrasian', target: 6, satuan: 'Kegiatan', output_realisasi: 3, pagu: 622225000, realisasi: 601558000, sisa: 20667000, persentase: 96.68 },
  { kode: '6161.EBD.001', bidang_id: 'bidang-2', nama: 'Pembinaan dan Koordinasi Bidang Layanan Keimigrasian', target: 6, satuan: 'Kegiatan', output_realisasi: 3, pagu: 754060000, realisasi: 717032000, sisa: 37028000, persentase: 95.09 },
  { kode: '6163.EBA.962', bidang_id: 'bidang-1', nama: 'Layanan Umum', target: 1, satuan: 'Layanan', output_realisasi: 1, pagu: 177598000, realisasi: 157133000, sisa: 20465000, persentase: 88.48 },
  { kode: '6163.EBA.963', bidang_id: 'bidang-1', nama: 'Layanan Data dan Informasi', target: 1, satuan: 'Layanan', output_realisasi: 1, pagu: 94214000, realisasi: 83172000, sisa: 11042000, persentase: 88.28 },
  { kode: '6163.EBA.207', bidang_id: 'bidang-1', nama: 'Layanan BMN', target: 1, satuan: 'Layanan', output_realisasi: 1, pagu: 10000000, realisasi: 10000000, sisa: 0, persentase: 100.0 },
  { kode: '6163.EBA.994', bidang_id: 'bidang-1', nama: 'Layanan Perkantoran', target: 1, satuan: 'Layanan', output_realisasi: 1, pagu: 5920254000, realisasi: 5494731515, sisa: 425522485, persentase: 92.81 },
  { kode: '6163.EBB.951', bidang_id: 'bidang-1', nama: 'Layanan Sarana Internal', target: 1, satuan: 'Layanan', output_realisasi: 1, pagu: 302187000, realisasi: 201824640, sisa: 100362360, persentase: 66.79 },
  { kode: '6163.EBC.954', bidang_id: 'bidang-1', nama: 'Layanan Manajemen SDM Internal', target: 1, satuan: 'Layanan', output_realisasi: 1, pagu: 155041000, realisasi: 105157000, sisa: 49884000, persentase: 67.83 },
  { kode: '6163.EBD.001', bidang_id: 'bidang-1', nama: 'Koordinasi dan Konsultasi Perencanaan dan Pelaksanaan Anggaran', target: 2, satuan: 'Kegiatan', output_realisasi: 1, pagu: 187245000, realisasi: 173698000, sisa: 13547000, persentase: 92.77 },
  { kode: '6163.EBD.Z27', bidang_id: 'bidang-1', nama: 'Layanan Manajemen Keuangan', target: 1, satuan: 'Layanan', output_realisasi: 1, pagu: 19000000, realisasi: 18819000, sisa: 181000, persentase: 99.05 },
  { kode: '6163.EBD.Z32', bidang_id: 'bidang-1', nama: 'Layanan Reformasi Kinerja', target: 1, satuan: 'Layanan', output_realisasi: 1, pagu: 30164000, realisasi: 11016000, sisa: 19148000, persentase: 36.52 },
]

export const defaultKanwilJenisBelanja: KanwilJenisBelanjaItem[] = [
  { sub_kategori: 'belanja_pegawai', label: 'Belanja Pegawai', pagu: 3749684000, realisasi: 3535052967, sisa: 214631033, persentase: 94.28 },
  { sub_kategori: 'belanja_barang', label: 'Belanja Barang', pagu: 5645978000, realisasi: 3995892522, sisa: 1650085478, persentase: 70.77 },
  { sub_kategori: 'belanja_modal', label: 'Belanja Modal', pagu: 202680000, realisasi: 200126340, sisa: 2553660, persentase: 98.74 },
]

export const kanwilSerapanBidang = {
  "bidang-1": [
    { bulan: "Januari", jumlah: 0 },
    { bulan: "Februari", jumlah: 0 },
    { bulan: "Maret", jumlah: 1644996997 },
    { bulan: "April", jumlah: 522358383 },
    { bulan: "Mei", jumlah: 670717944 },
    { bulan: "Juni", jumlah: 455416174 },
    { bulan: "Juli", jumlah: 507347944 },
    { bulan: "Agustus", jumlah: 474936208 },
    { bulan: "September", jumlah: 444673802 },
    { bulan: "Oktober", jumlah: 447474546 },
    { bulan: "November", jumlah: 473490157 },
    { bulan: "Desember", jumlah: 614139000 },
  ],
  "bidang-2": [
    { bulan: "Januari", jumlah: 0 },
    { bulan: "Februari", jumlah: 0 },
    { bulan: "Maret", jumlah: 132967000 },
    { bulan: "April", jumlah: 20700000 },
    { bulan: "Mei", jumlah: 107297000 },
    { bulan: "Juni", jumlah: 25876000 },
    { bulan: "Juli", jumlah: 114792000 },
    { bulan: "Agustus", jumlah: 63926000 },
    { bulan: "September", jumlah: 144752000 },
    { bulan: "Oktober", jumlah: 29961000 },
    { bulan: "November", jumlah: 75761000 },
    { bulan: "Desember", jumlah: 1000000 },
  ],
  "bidang-3": [
    { bulan: "Januari", jumlah: 0 },
    { bulan: "Februari", jumlah: 0 },
    { bulan: "Maret", jumlah: 319337000 },
    { bulan: "April", jumlah: 126466000 },
    { bulan: "Mei", jumlah: 172682000 },
    { bulan: "Juni", jumlah: 120026000 },
    { bulan: "Juli", jumlah: 124409000 },
    { bulan: "Agustus", jumlah: 228002000 },
    { bulan: "September", jumlah: 230455000 },
    { bulan: "Oktober", jumlah: 132196000 },
    { bulan: "November", jumlah: 200000 },
    { bulan: "Desember", jumlah: 11238000 },
  ]
};
