'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import {
  ArrowLeft,
  Loader2,
  Database,
  Coins,
  Save,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Info,
} from 'lucide-react'
import {
  roleLabel,
  effectiveAccess,
  syncOfficialProfile,
} from '@/lib/utils/access'
import {
  useToasts,
  ToastViewport,
} from '@/components/admin/feedback'

type Profile = {
  id: string
  email: string | null
  full_name: string | null
  role: string
  unit_slug: string | null
  is_active: boolean
}

type Bidang = {
  id: string
  unit_id: string
  name: string
  slug: string
  description: string | null
}

type SerapanRow = {
  bidang_id: string
  bulan: number
  tahun: number
  jumlah: number
}

type AnggaranStatRow = {
  id: number
  unit_id: string
  kategori: string
  sub_kategori: string | null
  label: string | null
  nilai: number
  detail: Record<string, unknown> | null
  tahun: number
}

const TAHUN = 2026
const BULAN_LIST = [
  { no: 1, nama: 'Januari' },
  { no: 2, nama: 'Februari' },
  { no: 3, nama: 'Maret' },
  { no: 4, nama: 'April' },
  { no: 5, nama: 'Mei' },
  { no: 6, nama: 'Juni' },
  { no: 7, nama: 'Juli' },
  { no: 8, nama: 'Agustus' },
  { no: 9, nama: 'September' },
  { no: 10, nama: 'Oktober' },
  { no: 11, nama: 'November' },
  { no: 12, nama: 'Desember' },
]

function formatRupiah(n: number) {
  return 'Rp ' + Math.round(n || 0).toLocaleString('id-ID')
}

function round2(n: number) {
  return Math.round(n * 100) / 100
}

export default function AdminSerapanPage() {
  const router = useRouter()
  const supabaseRef = useRef<ReturnType<typeof createSupabaseBrowserClient> | null>(null)
  const getSupabase = () => {
    if (!supabaseRef.current) {
      supabaseRef.current = createSupabaseBrowserClient()
    }
    return supabaseRef.current
  }

  const [user, setUser] = useState<Profile | null>(null)
  const [bidangList, setBidangList] = useState<Bidang[]>([])
  const [anggaranStats, setAnggaranStats] = useState<AnggaranStatRow[]>([])
  // Matrix: { [bidang_id]: { [bulan]: string } }
  const [grid, setGrid] = useState<Record<string, Record<number, string>>>({})
  const [syncToStatistik, setSyncToStatistik] = useState(true)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savingBidang, setSavingBidang] = useState<string | null>(null)

  const { toasts, push, dismiss } = useToasts()

  const fetchAnggaranStats = async (token?: string) => {
    const supabase = getSupabase()
    try {
      const res = await fetch(
        `/api/admin/data?unit_id=kanwil-sulbar&kategori=anggaran&tahun=${TAHUN}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} },
      )
      if (res.ok) {
        const json = await res.json()
        setAnggaranStats((json.statistik || []) as AnggaranStatRow[])
        return
      }
    } catch {
      // Fallback
    }

    const { data } = await supabase
      .from('statistik_pendaftaran')
      .select('*')
      .eq('unit_id', 'kanwil-sulbar')
      .eq('kategori', 'anggaran')
      .eq('tahun', TAHUN)
    setAnggaranStats((data || []) as AnggaranStatRow[])
  }

  useEffect(() => {
    const supabase = getSupabase()
    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        router.push('/login')
        return
      }

      let resolved: Profile | null = null
      try {
        const res = await fetch('/api/auth/profile')
        if (res.ok) {
          const json = await res.json()
          resolved = json.profile as Profile
        }
      } catch {
        // fallback
      }

      if (!resolved) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
        resolved = (profile as Profile) || null
        if (resolved?.email) {
          const synced = await syncOfficialProfile(supabase, resolved)
          if (synced) resolved = synced as unknown as Profile
        }
      }

      setUser(resolved)

      const acc = effectiveAccess(resolved)
      const allowed =
        acc.role === 'superadmin' ||
        ((acc.role === 'admin_kanwil' || acc.role === 'admin') &&
          acc.unit_slug === 'kanwil-sulbar')
      if (!allowed) {
        setLoading(false)
        return
      }

      const [{ data: bidang }, { data: serapanRows }] = await Promise.all([
        supabase
          .from('bidang')
          .select('*')
          .eq('unit_id', 'kanwil-sulbar')
          .order('id'),
        supabase
          .from('serapan_anggaran')
          .select('*')
          .eq('tahun', TAHUN),
      ])

      const loadedBidang = (bidang as Bidang[]) || []
      setBidangList(loadedBidang)
      const rows = (serapanRows || []) as SerapanRow[]

      const initial: Record<string, Record<number, string>> = {}
      for (const b of loadedBidang) {
        initial[b.id] = {}
      }
      for (const r of rows) {
        if (initial[r.bidang_id]) {
          initial[r.bidang_id][r.bulan] = String(r.jumlah ?? 0)
        }
      }
      setGrid(initial)

      await fetchAnggaranStats(session.access_token)
      setLoading(false)
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router])

  const access = useMemo(() => effectiveAccess(user), [user])

  const canEdit =
    access.role === 'superadmin' ||
    ((access.role === 'admin_kanwil' || access.role === 'admin') &&
      access.unit_slug === 'kanwil-sulbar')

  const setCell = (bidangId: string, bulan: number, value: string) => {
    setGrid((prev) => ({
      ...prev,
      [bidangId]: { ...prev[bidangId], [bulan]: value },
    }))
  }

  const totalBidang = (bidangId: string) => {
    const cells = grid[bidangId] || {}
    return BULAN_LIST.reduce((sum, b) => {
      const v = parseFloat(cells[b.no])
      return sum + (isNaN(v) ? 0 : v)
    }, 0)
  }

  const totalSemua = bidangList.reduce((sum, b) => sum + totalBidang(b.id), 0)

  const paguByBidang = useMemo(() => {
    const map: Record<string, number> = {}
    for (const row of anggaranStats) {
      if (row.sub_kategori && row.sub_kategori.startsWith('bidang-')) {
        const d = (row.detail || {}) as Record<string, unknown>
        map[row.sub_kategori] = Number(d.pagu ?? 0)
      }
    }
    return map
  }, [anggaranStats])

  const totalPaguKanwil = useMemo(() => {
    const paguRow = anggaranStats.find((r) => r.sub_kategori === 'pagu')
    if (paguRow && Number(paguRow.nilai) > 0) return Number(paguRow.nilai)
    return Object.values(paguByBidang).reduce((acc, v) => acc + v, 0)
  }, [anggaranStats, paguByBidang])

  const totalPersentase =
    totalPaguKanwil > 0 ? round2((totalSemua / totalPaguKanwil) * 100) : 0
  const totalSisa = Math.max(totalPaguKanwil - totalSemua, 0)

  /**
   * Menyinkronkan total serapan tiap bidang & total Kanwil ke tabel `statistik_pendaftaran`
   * agar angka di /admin/data dan /kanwil-sulbar selalu cocok dengan input bulanan.
   */
  const syncAnggaranSummary = async (token?: string) => {
    if (!syncToStatistik) return true

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }

    const requests: Promise<Response>[] = []
    let grandPagu = totalPaguKanwil
    if (grandPagu <= 0) {
      grandPagu = bidangList.reduce((sum, b) => sum + (paguByBidang[b.id] || 0), 0)
    }

    for (const b of bidangList) {
      const existing = anggaranStats.find((r) => r.sub_kategori === b.id)
      const realisasi = totalBidang(b.id)
      const pagu = paguByBidang[b.id] || 0
      const sisa = Math.max(pagu - realisasi, 0)
      const pctReal = pagu > 0 ? round2((realisasi / pagu) * 100) : 0
      const pctSisa = pagu > 0 ? round2(100 - pctReal) : 0
      const prevDetail = (existing?.detail || {}) as Record<string, unknown>

      const nextDetail = {
        ...prevDetail,
        kode: prevDetail.kode || b.id.toUpperCase(),
        pagu,
        realisasi,
        sisa,
        persentase_realisasi: pctReal,
        persentase_sisa: pctSisa,
      }

      if (existing) {
        requests.push(
          fetch('/api/admin/data', {
            method: 'PATCH',
            headers,
            body: JSON.stringify({
              id: existing.id,
              nilai: realisasi,
              detail: nextDetail,
            }),
          }),
        )
      }
    }

    const realisasiRow = anggaranStats.find((r) => r.sub_kategori === 'realisasi')
    const sisaRow = anggaranStats.find((r) => r.sub_kategori === 'sisa')
    const pctAllReal = grandPagu > 0 ? round2((totalSemua / grandPagu) * 100) : 0
    const pctAllSisa = grandPagu > 0 ? round2(100 - pctAllReal) : 0
    const grandSisa = Math.max(grandPagu - totalSemua, 0)

    if (realisasiRow) {
      requests.push(
        fetch('/api/admin/data', {
          method: 'PATCH',
          headers,
          body: JSON.stringify({
            id: realisasiRow.id,
            nilai: totalSemua,
            detail: {
              ...((realisasiRow.detail || {}) as Record<string, unknown>),
              persentase: pctAllReal,
            },
          }),
        }),
      )
    }

    if (sisaRow) {
      requests.push(
        fetch('/api/admin/data', {
          method: 'PATCH',
          headers,
          body: JSON.stringify({
            id: sisaRow.id,
            nilai: grandSisa,
            detail: {
              ...((sisaRow.detail || {}) as Record<string, unknown>),
              persentase: pctAllSisa,
            },
          }),
        }),
      )
    }

    if (requests.length === 0) return true
    const responses = await Promise.all(requests)
    await fetchAnggaranStats(token)
    return responses.every((r) => r.ok)
  }

  const saveBidang = async (bidang: Bidang) => {
    setSavingBidang(bidang.id)
    const supabase = getSupabase()
    const cells = grid[bidang.id] || {}

    const payload = BULAN_LIST.map((b) => ({
      bidang_id: bidang.id,
      bulan: b.no,
      tahun: TAHUN,
      jumlah: parseFloat(cells[b.no]) || 0,
    }))

    const { error } = await supabase.from('serapan_anggaran').upsert(payload, {
      onConflict: 'bidang_id,bulan,tahun',
    })

    if (error) {
      push('error', 'Gagal menyimpan ' + bidang.name + ': ' + error.message)
      setSavingBidang(null)
      return
    }

    const { data: { session } } = await supabase.auth.getSession()
    const synced = await syncAnggaranSummary(session?.access_token)
    if (syncToStatistik && !synced) {
      push('info', `${bidang.name} tersimpan, namun sinkronisasi ringkasan anggaran gagal`)
    } else {
      push(
        'success',
        syncToStatistik
          ? `${bidang.name} tersimpan & disinkronkan ke ringkasan Anggaran Kanwil`
          : `${bidang.name} berhasil disimpan`,
      )
    }
    setSavingBidang(null)
  }

  const saveSemua = async () => {
    setSaving(true)
    const supabase = getSupabase()
    let okCount = 0
    for (const b of bidangList) {
      const cells = grid[b.id] || {}
      const payload = BULAN_LIST.map((bl) => ({
        bidang_id: b.id,
        bulan: bl.no,
        tahun: TAHUN,
        jumlah: parseFloat(cells[bl.no]) || 0,
      }))
      const { error } = await supabase.from('serapan_anggaran').upsert(payload, {
        onConflict: 'bidang_id,bulan,tahun',
      })
      if (!error) okCount++
    }

    const { data: { session } } = await supabase.auth.getSession()
    const synced = await syncAnggaranSummary(session?.access_token)
    setSaving(false)

    if (okCount === bidangList.length) {
      push(
        'success',
        syncToStatistik && synced
          ? `Semua bidang (${okCount}/${bidangList.length}) tersimpan & disinkronkan ke Anggaran Kanwil`
          : `Semua bidang berhasil disimpan (${okCount}/${bidangList.length})`,
      )
    } else {
      push('error', `Sebagian bidang gagal disimpan (${okCount}/${bidangList.length})`)
    }
  }

  if (loading) {
    return (
      <main className="min-h-[calc(100dvh-5rem)] bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-primary-dark" />
          <p className="text-text/60">Memuat serapan anggaran...</p>
        </div>
      </main>
    )
  }

  if (!user) return null

  return (
    <main className="min-h-[calc(100dvh-5rem)] bg-background py-12 px-6">
      <div className="max-w-5xl mx-auto">
        <ToastViewport toasts={toasts} onDismiss={dismiss} />

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center text-sm font-bold text-text/60 hover:text-primary-dark transition-colors tracking-wider uppercase"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Admin
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/data?unit=kanwil-sulbar&kategori=anggaran"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-bold text-heading hover:border-primary-dark/40 transition-colors"
            >
              <Database className="w-3.5 h-3.5 text-primary-dark" />
              Kelola Pagu &amp; RO di Data Statistik
            </Link>
            <Link
              href="/kanwil-sulbar"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-bold text-primary-dark hover:bg-primary-dark hover:text-white transition-colors"
            >
              Lihat Halaman Kanwil Sulbar
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-black text-primary-dark tracking-tight">
            Kelola Serapan Anggaran Kanwil Sulbar
          </h1>
          <p className="text-text/70 mt-1 text-sm">
            {roleLabel(access.role)} · Input realisasi anggaran per bidang dan bulan (TA {TAHUN})
          </p>
        </div>

        {!canEdit ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-amber-800 text-sm">
                <strong>Anda tidak memiliki akses</strong> untuk mengelola serapan anggaran
                Kanwil Sulbar. Halaman ini hanya untuk <em>Admin Kanwil Sulbar</em> atau{' '}
                <em>Super Admin</em>.
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Catatan Struktur FA 2026 */}
            <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-4 mb-6 flex items-start gap-3 text-xs text-blue-900">
              <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <strong>Keterkaitan Data:</strong> Pagu DIPA Kanwil diambil dari{' '}
                <em>Data Statistik → Ringkasan Anggaran</em>. Saat Anda menyimpan realisasi bulanan di
                bawah, total per bidang &amp; keseluruhan dapat otomatis disinkronkan ke ringkasan Pagu
                &amp; Realisasi pada halaman{' '}
                <Link href="/kanwil-sulbar" className="underline font-bold">
                  /kanwil-sulbar
                </Link>
                . (Untuk FA TW I 2026, realisasi Januari–Maret tercakup di kolom Maret).
              </div>
            </div>

            {/* Ringkasan Pagu vs Serapan */}
            <div className="bg-surface rounded-2xl shadow-sm border border-border/60 p-5 mb-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div className="bg-background rounded-xl p-3.5 border border-border/60">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-text/50">
                    Total Pagu DIPA {TAHUN}
                  </div>
                  <div className="text-lg font-black text-heading mt-1">
                    {formatRupiah(totalPaguKanwil)}
                  </div>
                </div>

                <div className="bg-background rounded-xl p-3.5 border border-border/60">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-text/50">
                    Total Serapan (Jan–Des)
                  </div>
                  <div className="text-lg font-black text-primary-dark mt-1">
                    {formatRupiah(totalSemua)}
                  </div>
                </div>

                <div className="bg-background rounded-xl p-3.5 border border-border/60">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-text/50">
                    Persentase Serapan
                  </div>
                  <div className="text-lg font-black text-accent mt-1">
                    {totalPersentase.toLocaleString('id-ID')}%
                  </div>
                </div>

                <div className="bg-background rounded-xl p-3.5 border border-border/60">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-text/50">
                    Sisa Pagu Anggaran
                  </div>
                  <div className="text-lg font-black text-heading mt-1">
                    {formatRupiah(totalSisa)}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-border/60">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-heading cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={syncToStatistik}
                    onChange={(e) => setSyncToStatistik(e.target.checked)}
                    className="w-4 h-4 rounded border-border accent-primary-dark"
                  />
                  <span>
                    Sinkronkan otomatis total ke Ringkasan Anggaran (<code>/admin/data</code> &amp;{' '}
                    <code>/kanwil-sulbar</code>)
                  </span>
                </label>

                <button
                  onClick={saveSemua}
                  disabled={saving}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-primary-dark text-white font-bold text-sm rounded-xl hover:bg-primary transition-colors disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Simpan Semua Bidang
                </button>
              </div>
            </div>

            {bidangList.length === 0 ? (
              <div className="bg-surface rounded-xl shadow-sm p-12 text-center">
                <Database className="w-12 h-12 mx-auto text-text/20 mb-3" />
                <p className="text-text/60 font-medium">Belum ada bidang terdaftar</p>
              </div>
            ) : (
              <div className="space-y-8">
                {bidangList.map((bidang) => {
                  const realisasiBidang = totalBidang(bidang.id)
                  const paguBidang = paguByBidang[bidang.id] || 0
                  const pctBidang =
                    paguBidang > 0 ? round2((realisasiBidang / paguBidang) * 100) : 0
                  const sisaBidang = Math.max(paguBidang - realisasiBidang, 0)

                  return (
                    <div
                      key={bidang.id}
                      className="bg-surface rounded-2xl shadow-sm border border-border/60 p-5 md:p-6"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4 pb-4 border-b border-border/60">
                        <div>
                          <div className="flex items-center gap-2">
                            <Coins className="w-4 h-4 text-accent" />
                            <h3 className="text-lg font-bold text-heading">{bidang.name}</h3>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-text/65">
                            <span>
                              Pagu: <strong className="text-heading">{formatRupiah(paguBidang)}</strong>
                            </span>
                            <span>·</span>
                            <span>
                              Sisa: <strong className="text-heading">{formatRupiah(sisaBidang)}</strong>
                            </span>
                            <span>·</span>
                            <span>
                              Capaian:{' '}
                              <strong className="text-accent">
                                {pctBidang.toLocaleString('id-ID')}%
                              </strong>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-text/50">
                              Total Realisasi Bidang
                            </div>
                            <div className="text-lg font-black text-primary-dark">
                              {formatRupiah(realisasiBidang)}
                            </div>
                          </div>
                          <button
                            onClick={() => saveBidang(bidang)}
                            disabled={savingBidang === bidang.id}
                            className="flex items-center gap-2 px-4 py-2 bg-accent text-white font-bold text-sm rounded-xl hover:opacity-90 transition disabled:opacity-50"
                          >
                            {savingBidang === bidang.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle className="w-4 h-4" />
                            )}
                            Simpan
                          </button>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="text-[11px] font-bold uppercase tracking-wider text-text/50">
                              <th className="pb-2 pr-3">Bulan</th>
                              {BULAN_LIST.map((b) => (
                                <th key={b.no} className="pb-2 pr-3 min-w-[115px]">
                                  {b.nama}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="py-2 pr-3 text-sm font-semibold text-text/60">
                                Realisasi
                              </td>
                              {BULAN_LIST.map((b) => (
                                <td key={b.no} className="py-2 pr-3">
                                  <input
                                    type="number"
                                    min={0}
                                    step="any"
                                    value={grid[bidang.id]?.[b.no] ?? ''}
                                    onChange={(e) =>
                                      setCell(bidang.id, b.no, e.target.value)
                                    }
                                    placeholder="0"
                                    className="w-full px-3 py-2 bg-background rounded-lg text-sm text-right font-bold text-primary-dark focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                                  />
                                </td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            <p className="text-xs text-text/50 mt-6 leading-relaxed">
              <RefreshCw className="inline w-3 h-3 mr-1" />
              Nilai yang disimpan otomatis ditampilkan pada halaman{' '}
              <Link href="/kanwil-sulbar" className="text-accent underline">
                /kanwil-sulbar
              </Link>{' '}
              (Total Serapan Kantor Wilayah) dan grafik realisasi bulanan per bidang.
            </p>
          </>
        )}
      </div>
    </main>
  )
}
