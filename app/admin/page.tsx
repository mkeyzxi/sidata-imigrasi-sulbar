'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import {
  ArrowLeft,
  LogOut,
  Users,
  Database,
  LayoutDashboard,
  Building2,
  Shield,
  Newspaper,
  Coins,
  ExternalLink,
  CheckCircle2,
  ArrowRight,
  Layers,
} from 'lucide-react'
import {
  roleLabel,
  roleColor,
  UNIT_SLUG_MAP,
  effectiveAccess,
} from '@/lib/utils/access'
import {
  ALL_UNIT_IDS,
  UNIT_GUIDES,
  UnitId,
  formatStatValue,
  isKnownUnitId,
} from '@/lib/data/admin-input-guide'

type User = {
  id: string
  email: string | null
  full_name: string | null
  role: string
  unit_slug: string | null
  avatar_url: string | null
  is_active: boolean
  created_at: string | null
  updated_at: string | null
}

type StatSummaryRow = {
  unit_id: string
  kategori: string
  tahun: number
}

type KegiatanSummaryRow = {
  unit_id: string
  published: boolean
}

type UnitLiveStats = {
  dataRows: number
  coveredCategories: number
  totalCategories: number
  kegiatanCount: number
  publishedKegiatan: number
  serapanTotal?: number
}

export default function AdminPage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const supabaseRef = useRef<ReturnType<typeof createSupabaseBrowserClient> | null>(null)
  const getSupabase = () => {
    if (!supabaseRef.current) {
      supabaseRef.current = createSupabaseBrowserClient()
    }
    return supabaseRef.current
  }
  const [unitStats, setUnitStats] = useState<Partial<Record<UnitId, UnitLiveStats>>>({})
  const [selectedWorkspace, setSelectedWorkspace] = useState<UnitId>('kanwil-sulbar')

  useEffect(() => {
    const client = getSupabase()

    const loadSummary = async (token?: string, activeUnit?: string | null) => {
      try {
        const headers: Record<string, string> = token
          ? { Authorization: `Bearer ${token}` }
          : {}
        const [dataRes, kegRes, serapanRes] = await Promise.all([
          fetch('/api/admin/data', { headers }),
          fetch('/api/admin/kegiatan?scope=all', { headers }),
          client.from('serapan_anggaran').select('jumlah').eq('tahun', 2026),
        ])

        const statRows: StatSummaryRow[] = dataRes.ok
          ? ((await dataRes.json()).statistik ?? [])
          : []
        const kegRows: KegiatanSummaryRow[] = kegRes.ok
          ? ((await kegRes.json()).kegiatan ?? [])
          : []
        const serapanTotal = (serapanRes.data ?? []).reduce(
          (acc, r) => acc + Number((r as { jumlah: number }).jumlah || 0),
          0,
        )

        const computed: Partial<Record<UnitId, UnitLiveStats>> = {}
        for (const uid of ALL_UNIT_IDS) {
          const guide = UNIT_GUIDES[uid]
          const uStats = statRows.filter((s) => s.unit_id === uid && s.tahun === 2026)
          const uKeg = kegRows.filter((k) => k.unit_id === uid)
          const catsPresent = new Set(uStats.map((s) => s.kategori))
          const covered = guide.categories.filter((c) => catsPresent.has(c.key)).length

          computed[uid] = {
            dataRows: uStats.length,
            coveredCategories: covered,
            totalCategories: guide.categories.length,
            kegiatanCount: uKeg.length,
            publishedKegiatan: uKeg.filter((k) => k.published).length,
            serapanTotal: uid === 'kanwil-sulbar' ? serapanTotal : undefined,
          }
        }
        setUnitStats(computed)

        if (isKnownUnitId(activeUnit)) {
          setSelectedWorkspace(activeUnit)
        }
      } catch {
        // Ringkasan bersifat opsional agar tidak memblokir halaman
      }
    }

    const checkAuth = async () => {
      const { data: { session } } = await client.auth.getSession()

      if (!session?.user) {
        router.push('/login')
        return
      }

      let resolved: User | null = null
      try {
        const res = await fetch('/api/auth/profile')
        if (res.ok) {
          const json = await res.json()
          if (json.profile) {
            resolved = json.profile as User
          }
        }
      } catch {
        // Fallback ke browser client
      }

      if (!resolved) {
        const { data: profile } = await client
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
        if (profile) {
          resolved = profile as User
        }
      }

      setUser(resolved)
      setLoading(false)

      const acc = effectiveAccess(resolved)
      await loadSummary(session.access_token, acc.unit_slug)
    }
    checkAuth()
  }, [router])

  const handleLogout = async () => {
    await getSupabase().auth.signOut()
    router.push('/')
  }

  if (loading) {
    return (
      <main className="min-h-[calc(100dvh-5rem)] bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-primary-dark border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text/60 font-medium">Memuat data profil...</p>
        </div>
      </main>
    )
  }

  const access = effectiveAccess(user)
  const isSuperadmin = access.role === 'superadmin'
  const visibleUnits: UnitId[] = isSuperadmin
    ? ALL_UNIT_IDS
    : isKnownUnitId(access.unit_slug)
      ? [access.unit_slug]
      : ALL_UNIT_IDS

  const activeUnitId: UnitId = visibleUnits.includes(selectedWorkspace)
    ? selectedWorkspace
    : visibleUnits[0]
  const activeGuide = UNIT_GUIDES[activeUnitId]
  const activeStats = unitStats[activeUnitId]

  const canAccessSerapan =
    isSuperadmin ||
    ((access.role === 'admin_kanwil' || access.role === 'admin') &&
      access.unit_slug === 'kanwil-sulbar')

  return (
    <main className="min-h-[calc(100dvh-5rem)] bg-background py-12 px-6">
      <div className="max-w-5xl mx-auto">

        {/* Back Navigation */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center text-sm font-bold text-text/60 hover:text-primary-dark transition-colors tracking-wider uppercase"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Beranda
          </Link>
          <Link
            href={activeGuide.publicHref}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-dark hover:underline"
          >
            {activeGuide.publicLabel}
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* User Profile Card */}
        <div className="bg-surface rounded-2xl shadow-sm p-6 sm:p-8 mb-8 border border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-primary-dark rounded-2xl flex items-center justify-center text-2xl font-black text-white shrink-0">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <div>
                <h1 className="text-2xl font-black text-primary-dark tracking-tight">
                  {user?.full_name || 'Administrator'}
                </h1>
                <p className="text-text/60 font-medium text-sm">{user?.email}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${roleColor(access.role)}`}
                  >
                    {roleLabel(access.role)}
                  </span>
                  {access.unit_slug && (
                    <span className="text-xs text-text/60 font-semibold">
                      Unit: {UNIT_SLUG_MAP[access.unit_slug]?.label ?? access.unit_slug}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-red-50 text-red-700 font-bold text-sm uppercase tracking-wider rounded-xl hover:bg-red-100 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>

        {/* Alur Input per Unit Kerja */}
        <div className="bg-surface rounded-2xl shadow-sm p-6 sm:p-8 mb-8 border border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent mb-2">
                <Layers className="w-3.5 h-3.5" />
                Panduan &amp; Keterkaitan Data Unit
              </div>
              <h2 className="text-2xl font-black text-heading tracking-tight">
                {isSuperadmin
                  ? 'Ruang Kerja Pengelolaan per Satuan Kerja'
                  : `Alur Input Data ${activeGuide.shortName}`}
              </h2>
              <p className="text-sm text-text/70 mt-1">
                Pilih unit untuk melihat data yang perlu diisi beserta keterhubungannya ke halaman publik.
              </p>
            </div>

            {isSuperadmin && (
              <div className="flex flex-wrap gap-2">
                {ALL_UNIT_IDS.map((uid) => {
                  const g = UNIT_GUIDES[uid]
                  const active = uid === activeUnitId
                  return (
                    <button
                      key={uid}
                      type="button"
                      onClick={() => setSelectedWorkspace(uid)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                        active
                          ? 'bg-primary-dark text-white shadow-sm'
                          : 'bg-background text-text/70 hover:text-primary-dark border border-border'
                      }`}
                    >
                      {g.shortName}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Active Unit Overview + Metrics */}
          <div className="rounded-xl bg-background border border-border p-5 mb-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border/70">
              <div>
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary-dark" />
                  <h3 className="font-bold text-heading text-base">{activeGuide.title}</h3>
                </div>
                <p className="text-xs text-text/65 mt-1">{activeGuide.summary}</p>
              </div>
              <Link
                href={activeGuide.publicHref}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface border border-border text-xs font-bold text-primary-dark hover:bg-primary-dark hover:text-white transition-colors shrink-0"
              >
                {activeGuide.publicLabel}
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
              <div className="bg-surface rounded-lg p-3 border border-border/60">
                <div className="text-[11px] font-semibold text-text/60">Kategori Terisi (2026)</div>
                <div className="text-lg font-black text-primary-dark mt-0.5">
                  {activeStats
                    ? `${activeStats.coveredCategories} / ${activeStats.totalCategories}`
                    : '—'}
                </div>
              </div>
              <div className="bg-surface rounded-lg p-3 border border-border/60">
                <div className="text-[11px] font-semibold text-text/60">Baris Data Statistik</div>
                <div className="text-lg font-black text-heading mt-0.5">
                  {activeStats ? activeStats.dataRows : '—'}
                </div>
              </div>
              <div className="bg-surface rounded-lg p-3 border border-border/60">
                <div className="text-[11px] font-semibold text-text/60">Total Kegiatan</div>
                <div className="text-lg font-black text-heading mt-0.5">
                  {activeStats
                    ? `${activeStats.kegiatanCount} (${activeStats.publishedKegiatan} tayang)`
                    : '—'}
                </div>
              </div>
              <div className="bg-surface rounded-lg p-3 border border-border/60">
                <div className="text-[11px] font-semibold text-text/60">
                  {activeGuide.hasSerapan ? 'Serapan Bulanan 2026' : 'Jenis Data Khusus'}
                </div>
                <div className="text-sm font-black text-accent mt-1 truncate">
                  {activeGuide.hasSerapan
                    ? activeStats?.serapanTotal !== undefined
                      ? formatStatValue(activeStats.serapanTotal, 'currency')
                      : '—'
                    : activeGuide.categories.map((c) => c.key).slice(0, 3).join(', ')}
                </div>
              </div>
            </div>
          </div>

          {/* 3 Langkah Alur Kerja Unit */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeGuide.workflowSteps.map((ws) => (
              <Link
                key={ws.step}
                href={ws.href}
                className="group flex flex-col justify-between p-5 bg-background rounded-xl border border-border hover:border-primary-dark/40 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-primary-dark text-white text-xs font-black">
                      {ws.step}
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-accent/60 group-hover:text-accent transition-colors" />
                  </div>
                  <h4 className="font-bold text-heading text-sm mb-1.5 group-hover:text-primary-dark transition-colors">
                    {ws.title}
                  </h4>
                  <p className="text-xs text-text/70 leading-relaxed">{ws.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-bold text-primary-dark">
                  <span>{ws.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Modul Pengelolaan Konten */}
        <div className="bg-surface rounded-2xl shadow-sm p-6 sm:p-8 border border-border/60">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent mb-2">
              <LayoutDashboard className="w-3.5 h-3.5" />
              Pintasan Modul Admin
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-heading tracking-tight">
              Semua Modul Pengelolaan
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Kegiatan */}
            <Link
              href={`/admin/kegiatan?unit=${activeUnitId}`}
              className="group flex flex-col p-6 bg-background rounded-xl border border-border hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-accent/10 text-accent rounded-xl flex items-center justify-center">
                  <Newspaper className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-heading group-hover:text-primary-dark transition-colors">
                  Kegiatan &amp; Berita
                </h3>
              </div>
              <p className="text-sm text-text/70">
                Tambah, edit, dan hapus kegiatan per unit &amp; bidang (maks. 3 foto galeri) — tampil di
                halaman Kegiatan &amp; Kanwil/UPT.
              </p>
            </Link>

            {/* Data Statistik */}
            <Link
              href={`/admin/data?unit=${activeUnitId}`}
              className="group flex flex-col p-6 bg-background rounded-xl border border-border hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center">
                  <Database className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-heading group-hover:text-primary-dark transition-colors">
                  Data Statistik &amp; Anggaran
                </h3>
              </div>
              <p className="text-sm text-text/70">
                Input terpandu sesuai unit: Paspor, Izin Tinggal, Perlintasan, BAP, Intel-Was, TAK,
                PNBP, Anggaran &amp; Rincian Output (RO).
              </p>
            </Link>

            {/* Serapan Anggaran Kanwil */}
            {canAccessSerapan && (
              <Link
                href="/admin/serapan"
                className="group flex flex-col p-6 bg-background rounded-xl border border-border hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center">
                    <Coins className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-heading group-hover:text-primary-dark transition-colors">
                    Serapan Anggaran Bulanan Kanwil
                  </h3>
                </div>
                <p className="text-sm text-text/70">
                  Input realisasi per bidang &amp; bulan (Jan–Des) beserta sinkronisasi otomatis ke
                  ringkasan Pagu &amp; Realisasi Kanwil Sulbar.
                </p>
              </Link>
            )}

            {/* User Management */}
            {isSuperadmin && (
              <Link
                href="/admin/users"
                className="group flex flex-col p-6 bg-background rounded-xl border border-border hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-purple-100 text-purple-700 rounded-xl flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-heading group-hover:text-primary-dark transition-colors">
                    Manajemen Pengguna
                  </h3>
                </div>
                <p className="text-sm text-text/70">
                  Kelola akun Super Admin dan Admin Unit (Kanwil Sulbar, Kanim Mamuju, Kanim Polman).
                </p>
              </Link>
            )}
          </div>
        </div>

        {/* Informasi Akses */}
        <div className="mt-8 bg-surface rounded-2xl shadow-sm p-6 sm:p-8 border border-border/60">
          <h3 className="text-lg font-bold text-heading mb-6 flex items-center gap-2">
            <Shield className="w-5 h-5 text-accent" />
            Informasi Akses
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-background rounded-xl p-4">
              <div className="text-sm font-bold text-heading mb-2">Superadmin</div>
              <p className="text-xs text-text/70">
                Akses penuh ke seluruh 3 unit kerja, user, kegiatan, data statistik, dan serapan Kanwil.
              </p>
            </div>
            <div className="bg-background rounded-xl p-4">
              <div className="text-sm font-bold text-heading mb-2">Admin Unit</div>
              <p className="text-xs text-text/70">
                Fokus mengelola kegiatan, statistik, dan anggaran khusus unit masing-masing tanpa tertukar.
              </p>
            </div>
            <div className="bg-background rounded-xl p-4">
              <div className="text-sm font-bold text-heading mb-2">Viewer</div>
              <p className="text-xs text-text/70">
                Hanya dapat memantau ringkasan data tanpa akses ubah/hapus.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
