-- Migration 013: Update data Pagu, Realisasi, dan Sisa Anggaran Kanwil Sulbar (TA 2026)
-- Sumber data: WhatsApp Image 2026-12-11 at 15.06.24.jpeg
-- Mengganti data anggaran Kanwil Sulbar tahun 2026 jika sudah ada, atau menambahkan jika belum ada.

DELETE FROM public.statistik_pendaftaran
WHERE unit_id = 'kanwil-sulbar'
  AND tahun = 2026
  AND kategori = 'anggaran';

INSERT INTO public.statistik_pendaftaran (unit_id, kategori, sub_kategori, label, nilai, detail, tahun)
VALUES
  (
    'kanwil-sulbar',
    'anggaran',
    'bidang-1',
    'Bagian Tata Usaha dan Umum (TUM)',
    6255551155,
    '{"kode":"TUM","bidang_id":"bidang-1","pagu":6895703000,"realisasi":6255551155,"persentase_realisasi":90.72,"sisa":640151845,"persentase_sisa":9.28,"alokasi_anggaran":73.20}',
    2026
  ),
  (
    'kanwil-sulbar',
    'anggaran',
    'bidang-2',
    'Bidang Doklanintaltus (DOKLAN)',
    717032000,
    '{"kode":"DOKLAN","bidang_id":"bidang-2","pagu":754060000,"realisasi":717032000,"persentase_realisasi":95.09,"sisa":37028000,"persentase_sisa":4.91,"alokasi_anggaran":8.00}',
    2026
  ),
  (
    'kanwil-sulbar',
    'anggaran',
    'bidang-3',
    'Bidang Gakkumpatnal (GAKKUM)',
    1465011000,
    '{"kode":"GAKKUM","bidang_id":"bidang-3","pagu":1770989000,"realisasi":1465011000,"persentase_realisasi":82.72,"sisa":305978000,"persentase_sisa":17.28,"alokasi_anggaran":18.80}',
    2026
  ),
  (
    'kanwil-sulbar',
    'anggaran',
    'pagu',
    'Total Pagu Anggaran',
    9420752000,
    '{"tahun":2026}',
    2026
  ),
  (
    'kanwil-sulbar',
    'anggaran',
    'realisasi',
    'Total Realisasi Anggaran',
    8437594155,
    '{"persentase":89.56}',
    2026
  ),
  (
    'kanwil-sulbar',
    'anggaran',
    'sisa',
    'Total Sisa Anggaran',
    983157845,
    '{"persentase":10.44}',
    2026
  );

