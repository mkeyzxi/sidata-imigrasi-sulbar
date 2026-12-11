'use client'

import { useState, useEffect, useMemo, useRef, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import {
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  Database,
  Loader2,
  Search,
  AlertCircle,
  RefreshCw,
  Filter,
  ExternalLink,
  CheckCircle2,
  CircleDashed,
  Sparkles,
  Code2,
  Coins,
  Calculator,
} from 'lucide-react'
import {
  canManageUnit as canManageUnitCheck,
  roleLabel,
  UNIT_SLUG_MAP,
  effectiveAccess,
} from '@/lib/utils/access'
import {
  useToasts,
  ToastViewport,
  useConfirmDialog,
  ConfirmDialog,
} from '@/components/admin/feedback'
import {
  ALL_UNIT_IDS,
  UNIT_GUIDES,
  KANWIL_BIDANG_OPTIONS,
  getUnitGuide,
  getCategoryGuide,
  formatStatValue,
  formatDetailBadges,
  isKnownUnitId,
} from '@/lib/data/admin-input-guide'

type Statistik = {
  id: number
  unit_id: string
  kategori: string
  sub_kategori: string | null
  label: string | null
  nilai: number
  detail: unknown | null
  tahun: number
  created_at: string | null
  updated_at: string | null
}

type Unit = {
  id: string
  name: string
  short_name: string | null
  type: string
  description: string | null
  image_url: string | null
  slug: string
  created_at: string | null
  updated_at: string | null
}

type Profile = {
  id: string
  email: string | null
  full_name: string | null
  role: string
  unit_slug: string | null
  is_active: boolean
}

const FALLBACK_KATEGORI_OPTIONS = [
  'paspor',
  'izin_tinggal',
  'perlintasan',
  'BAP',
  'intel_was',
  'TAK',
  'WNA',
  'anggaran',
  'anggaran_ro',
  'jenis_belanja',
  'rekap_lhi',
  'pnbp',
]

const TAHUN_OPTIONS = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i)

/** `detail` bertipe Json di DB — bisa string, objek, angka, atau null. */
function detailText(value: unknown): string {
  if (value == null) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  try {
    return JSON.stringify(value, null, 2)
  } catch {
    return ''
  }
}

function parseDetailObject(value: unknown): Record<string, unknown> {
  if (!value) return {}
  if (typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed as Record<string, unknown>
        }
      } catch {
        return {}
      }
    }
  }
  return {}
}

function toDetailFormStrings(obj: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(obj)) {
    if (v !== null && v !== undefined) {
      out[k] = String(v)
    }
  }
  return out
}

function AdminDataContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialUnitParam = searchParams.get('unit')
  const initialKategoriParam = searchParams.get('kategori')

  const [statistik, setStatistik] = useState<Statistik[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [user, setUser] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Statistik | null>(null)
  const [saving, setSaving] = useState(false)
  const [savingError, setSavingError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<Statistik | null>(null)

  // Filters
  const [search, setSearch] = useState('')
  const [filterUnit, setFilterUnit] = useState<string>(initialUnitParam || 'all')
  const [filterKategori, setFilterKategori] = useState<string>(initialKategoriParam || 'all')
  const [filterTahun, setFilterTahun] = useState<string>('all')

  // Form
  const [formData, setFormData] = useState({
    unit_id: '',
    kategori: '',
    sub_kategori: '',
    label: '',
    nilai: '',
    detail: '',
    tahun: new Date().getFullYear(),
  })
  const [detailValues, setDetailValues] = useState<Record<string, string>>({})
  const [useRawJson, setUseRawJson] = useState(false)

  const supabaseRef = useRef<ReturnType<typeof createSupabaseBrowserClient> | null>(null)
  const getSupabase = () => {
    if (!supabaseRef.current) {
      supabaseRef.current = createSupabaseBrowserClient()
    }
    return supabaseRef.current
  }

  const { toasts, push, dismiss } = useToasts()
  const confirm = useConfirmDialog()

  useEffect(() => {
    const supabase = getSupabase()
    const loadData = async () => {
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
        // Fallback
      }

      if (!resolved) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
        resolved = profile as Profile | null
      }

      setUser(resolved)

      const { data: unitsData } = await supabase.from('units').select('*')
      setUnits(unitsData || [])

      const localAccess = effectiveAccess(resolved)
      if (!initialUnitParam && localAccess.role !== 'superadmin' && localAccess.unit_slug) {
        setFilterUnit(localAccess.unit_slug)
      }

      try {
        const token = session.access_token
        const res = await fetch(
          `/api/admin/data${localAccess.role !== 'superadmin' && localAccess.unit_slug ? `?unit_id=${localAccess.unit_slug}` : ''}`,
          { headers: token ? { Authorization: `Bearer ${token}` } : {} },
        )
        if (res.ok) {
          const json = await res.json()
          setStatistik(json.statistik || [])
          setLoading(false)
          return
        }
      } catch {
        // Fallback
      }

      let query = supabase
        .from('statistik_pendaftaran')
        .select('*')
        .order('tahun', { ascending: false })
        .order('kategori', { ascending: true })

      if (localAccess.role !== 'superadmin' && localAccess.unit_slug) {
        query = query.eq('unit_id', localAccess.unit_slug)
      }

      const { data: statData } = await query
      setStatistik(statData || [])
      setLoading(false)
    }
    loadData()
  }, [router, initialUnitParam])

  const access = useMemo(() => effectiveAccess(user), [user])
  const isSuperadmin = access.role === 'superadmin'
  const canManageAny = isSuperadmin || access.role.startsWith('admin')

  const unitOptions = useMemo(() => {
    if (units.length > 0) return units.map((u) => ({ id: u.id, label: u.short_name || u.id }))
    return Object.entries(UNIT_SLUG_MAP).map(([id, v]) => ({ id, label: v.label }))
  }, [units])

  const canManageLocalUnit = (unitId: string) => canManageUnitCheck(access, unitId)

  const activeUnitGuide = useMemo(() => {
    if (filterUnit !== 'all') return getUnitGuide(filterUnit)
    if (!isSuperadmin && access.unit_slug) return getUnitGuide(access.unit_slug)
    return null
  }, [filterUnit, isSuperadmin, access.unit_slug])

  const filterKategoriChoices = useMemo(() => {
    if (activeUnitGuide) {
      const unitKeys = activeUnitGuide.categories.map((c) => c.key)
      const extras = Array.from(
        new Set(
          statistik
            .filter((s) => s.unit_id === activeUnitGuide.unitId)
            .map((s) => s.kategori),
        ),
      ).filter((k) => !unitKeys.includes(k))
      return [...unitKeys, ...extras]
    }
    const existing = Array.from(new Set(statistik.map((s) => s.kategori)))
    return Array.from(new Set([...FALLBACK_KATEGORI_OPTIONS, ...existing]))
  }, [activeUnitGuide, statistik])

  const checklistTahun =
    filterTahun !== 'all' ? parseInt(filterTahun) : new Date().getFullYear()

  const categoryCoverage = useMemo(() => {
    if (!activeUnitGuide) return []
    const rowsForUnit = statistik.filter(
      (s) => s.unit_id === activeUnitGuide.unitId && s.tahun === checklistTahun,
    )
    return activeUnitGuide.categories.map((cat) => {
      const count = rowsForUnit.filter((r) => r.kategori === cat.key).length
      return {
        ...cat,
        count,
      }
    })
  }, [activeUnitGuide, statistik, checklistTahun])

  const filteredStatistik = useMemo(() => {
    let data = statistik

    if (filterUnit !== 'all') {
      data = data.filter((s) => s.unit_id === filterUnit)
    }
    if (filterKategori !== 'all') {
      data = data.filter((s) => s.kategori === filterKategori)
    }
    if (filterTahun !== 'all') {
      data = data.filter((s) => s.tahun === parseInt(filterTahun))
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      data = data.filter(
        (s) =>
          s.label?.toLowerCase().includes(q) ||
          s.kategori.toLowerCase().includes(q) ||
          s.sub_kategori?.toLowerCase().includes(q) ||
          detailText(s.detail).toLowerCase().includes(q) ||
          s.nilai.toString().includes(q) ||
          s.tahun.toString().includes(q),
      )
    }

    return data
  }, [statistik, filterUnit, filterKategori, filterTahun, search])

  const grouped = useMemo(() => {
    const groups: Record<string, Statistik[]> = {}
    filteredStatistik.forEach((s) => {
      const key = s.kategori
      if (!groups[key]) groups[key] = []
      groups[key].push(s)
    })
    return groups
  }, [filteredStatistik])

  const modalUnitGuide = useMemo(() => getUnitGuide(formData.unit_id), [formData.unit_id])
  const modalCategoryGuide = useMemo(
    () => getCategoryGuide(formData.unit_id, formData.kategori),
    [formData.unit_id, formData.kategori],
  )

  const modalKategoriOptions = useMemo(() => {
    const base = modalUnitGuide
      ? modalUnitGuide.categories.map((c) => ({ value: c.key, label: `${c.title} (${c.key})` }))
      : FALLBACK_KATEGORI_OPTIONS.map((k) => ({ value: k, label: k }))
    if (formData.kategori && !base.some((o) => o.value === formData.kategori)) {
      base.push({ value: formData.kategori, label: formData.kategori })
    }
    return base
  }, [modalUnitGuide, formData.kategori])

  const openModal = (s?: Statistik, presetDefaults?: { unit_id?: string; kategori?: string }) => {
    setSavingError('')
    if (s) {
      const parsedObj = parseDetailObject(s.detail)
      const catGuide = getCategoryGuide(s.unit_id, s.kategori)
      const isPlainStringDetail =
        typeof s.detail === 'string' && !s.detail.trim().startsWith('{')
      const hasStructuredGuide = Boolean(catGuide && catGuide.detailFields.length > 0)

      setEditing(s)
      setFormData({
        unit_id: s.unit_id,
        kategori: s.kategori,
        sub_kategori: s.sub_kategori || '',
        label: s.label || '',
        nilai: s.nilai.toString(),
        detail: detailText(s.detail),
        tahun: s.tahun,
      })
      setDetailValues(toDetailFormStrings(parsedObj))
      setUseRawJson(isPlainStringDetail || !hasStructuredGuide)
    } else {
      const defaultUnit =
        presetDefaults?.unit_id ||
        (filterUnit !== 'all' ? filterUnit : '') ||
        access.unit_slug ||
        unitOptions[0]?.id ||
        Object.keys(UNIT_SLUG_MAP)[0] ||
        ''
      const defaultCat =
        presetDefaults?.kategori ||
        (filterKategori !== 'all' ? filterKategori : '') ||
        getUnitGuide(defaultUnit)?.categories[0]?.key ||
        ''
      const catGuide = getCategoryGuide(defaultUnit, defaultCat)

      setEditing(null)
      setFormData({
        unit_id: defaultUnit,
        kategori: defaultCat,
        sub_kategori: '',
        label: '',
        nilai: '',
        detail: '',
        tahun: filterTahun !== 'all' ? parseInt(filterTahun) : new Date().getFullYear(),
      })
      setDetailValues({})
      setUseRawJson(!(catGuide && catGuide.detailFields.length > 0))
    }
    setShowModal(true)
  }

  const applyPreset = (preset: { label: string; sub_kategori: string | null }) => {
    setFormData((prev) => ({
      ...prev,
      label: preset.label,
      sub_kategori: preset.sub_kategori || '',
    }))
    if (formData.kategori === 'anggaran_ro' && preset.sub_kategori) {
      setDetailValues((prev) => ({
        ...prev,
        kode: prev.kode || preset.sub_kategori || '',
        nama: prev.nama || preset.label,
      }))
    }
  }

  const handleAutoCalculateDetail = () => {
    const paguNum = parseFloat(detailValues.pagu || '0')
    const realNum = parseFloat(detailValues.realisasi || formData.nilai || '0')
    if (isNaN(paguNum) || paguNum <= 0) return

    const sisa = Math.max(paguNum - (isNaN(realNum) ? 0 : realNum), 0)
    const pct = Math.round((((isNaN(realNum) ? 0 : realNum) / paguNum) * 100) * 100) / 100
    const pctSisa = Math.round((100 - pct) * 100) / 100

    setDetailValues((prev) => {
      const next = { ...prev }
      const keys = new Set(modalCategoryGuide?.detailFields.map((f) => f.key) || [])
      if (keys.has('realisasi') && !prev.realisasi && formData.nilai) {
        next.realisasi = formData.nilai
      }
      if (keys.has('sisa')) next.sisa = String(Math.round(sisa))
      if (keys.has('persentase')) next.persentase = String(pct)
      if (keys.has('persentase_realisasi')) next.persentase_realisasi = String(pct)
      if (keys.has('persentase_sisa')) next.persentase_sisa = String(pctSisa)
      return next
    })
  }

  const buildFinalDetail = (): unknown | null => {
    if (useRawJson) {
      const raw = formData.detail.trim()
      if (!raw) return null
      if (raw.startsWith('{') || raw.startsWith('[')) {
        try {
          return JSON.parse(raw)
        } catch {
          return raw
        }
      }
      return raw
    }

    const baseObj = editing ? { ...parseDetailObject(editing.detail) } : {}
    const fieldSpecs = modalCategoryGuide?.detailFields || []
    const fieldTypeMap = new Map(fieldSpecs.map((f) => [f.key, f.type]))

    for (const [key, rawVal] of Object.entries(detailValues)) {
      const trimmed = rawVal.trim()
      if (!trimmed) {
        delete baseObj[key]
        continue
      }
      if (fieldTypeMap.get(key) === 'number') {
        const parsed = Number(trimmed)
        baseObj[key] = isNaN(parsed) ? trimmed : parsed
      } else {
        baseObj[key] = trimmed
      }
    }

    return Object.keys(baseObj).length > 0 ? baseObj : {}
  }

  const validateForm = (): string => {
    if (!formData.unit_id) return 'Pilih unit kerja'
    if (!formData.kategori.trim()) return 'Pilih kategori'
    const nilai = parseFloat(formData.nilai)
    if (isNaN(nilai) || nilai < 0) return 'Nilai harus angka ≥ 0'
    const tahun = parseInt(formData.tahun.toString())
    if (isNaN(tahun) || tahun < 2000 || tahun > new Date().getFullYear() + 1) {
      return `Tahun harus 2000–${new Date().getFullYear() + 1}`
    }
    if (!canManageLocalUnit(formData.unit_id)) {
      return 'Anda tidak berhak mengelola data unit ini'
    }
    if (useRawJson && formData.detail.trim().startsWith('{')) {
      try {
        JSON.parse(formData.detail.trim())
      } catch {
        return 'Format JSON pada kolom Detail lanjutan tidak valid'
      }
    }
    return ''
  }

  const refetch = async () => {
    const supabase = getSupabase()
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token
      const res = await fetch(
        `/api/admin/data${access.role !== 'superadmin' && access.unit_slug ? `?unit_id=${access.unit_slug}` : ''}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} },
      )
      if (res.ok) {
        const json = await res.json()
        setStatistik(json.statistik || [])
        return
      }
    } catch {
      // Fallback
    }

    let query = supabase
      .from('statistik_pendaftaran')
      .select('*')
      .order('tahun', { ascending: false })
      .order('kategori', { ascending: true })
    if (access.role !== 'superadmin' && access.unit_slug) {
      query = query.eq('unit_id', access.unit_slug)
    }
    const { data } = await query
    setStatistik(data || [])
  }

  const handleSave = async () => {
    const error = validateForm()
    if (error) {
      setSavingError(error)
      return
    }
    setSaving(true)
    setSavingError('')

    const payload = {
      ...(editing ? { id: editing.id } : {}),
      unit_id: formData.unit_id,
      kategori: formData.kategori.trim(),
      sub_kategori: formData.sub_kategori.trim() || null,
      label: formData.label.trim() || null,
      nilai: parseFloat(formData.nilai),
      detail: buildFinalDetail(),
      tahun: parseInt(formData.tahun.toString()),
    }

    const supabase = getSupabase()
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token
      const res = await fetch('/api/admin/data', {
        method: editing ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      })

      const json = await res.json()
      if (!res.ok) {
        throw new Error(json.error || 'Gagal menyimpan data statistik.')
      }

      push('success', editing ? 'Data berhasil diperbarui' : 'Data baru berhasil ditambahkan')
      setShowModal(false)
      setSaving(false)
      await refetch()
    } catch (apiErr: unknown) {
      const errorMsg = apiErr instanceof Error ? apiErr.message : 'Gagal menyimpan'
      if (editing) {
        const { error: dbError } = await supabase
          .from('statistik_pendaftaran')
          .update(payload)
          .eq('id', editing.id)
        if (dbError) {
          setSavingError('Gagal menyimpan: ' + (dbError.message || errorMsg))
          setSaving(false)
          push('error', 'Gagal menyimpan perubahan')
          return
        }
        push('success', 'Data berhasil diperbarui')
      } else {
        const { error: dbError } = await supabase
          .from('statistik_pendaftaran')
          .insert(payload)
        if (dbError) {
          setSavingError('Gagal menyimpan: ' + (dbError.message || errorMsg))
          setSaving(false)
          push('error', 'Gagal menambah data')
          return
        }
        push('success', 'Data baru berhasil ditambahkan')
      }

      setShowModal(false)
      setSaving(false)
      await refetch()
    }
  }

  const askDelete = (s: Statistik) => {
    setPendingDelete(s)
    confirm.openDialog({
      title: 'Hapus data ini?',
      description: `${s.label || s.kategori} · ${Number(s.nilai).toLocaleString('id-ID')} (${s.tahun})`,
      confirmLabel: 'Ya, Hapus',
      danger: true,
    })
  }

  const handleDelete = async () => {
    if (!pendingDelete) return
    setDeleting(true)
    const supabase = getSupabase()
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token
      const res = await fetch(`/api/admin/data?id=${pendingDelete.id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      const json = await res.json()
      if (!res.ok) {
        throw new Error(json.error || 'Gagal menghapus data.')
      }
      push('success', 'Data berhasil dihapus')
      await refetch()
    } catch {
      const { error: dbError } = await supabase
        .from('statistik_pendaftaran')
        .delete()
        .eq('id', pendingDelete.id)
      if (dbError) {
        push('error', 'Gagal menghapus: ' + dbError.message)
      } else {
        push('success', 'Data berhasil dihapus')
        await refetch()
      }
    } finally {
      setDeleting(false)
      confirm.closeDialog()
      setPendingDelete(null)
    }
  }

  const refreshData = async () => {
    setLoading(true)
    await refetch()
    setLoading(false)
    push('info', 'Data diperbarui')
  }

  const getUnitName = (unitId: string) => {
    const guide = getUnitGuide(unitId)
    if (guide) return guide.shortName
    const unit = units.find((u) => u.id === unitId)
    return unit?.short_name || unitId
  }

  const clearFilters = () => {
    setFilterUnit(isSuperadmin || !access.unit_slug ? 'all' : access.unit_slug)
    setFilterKategori('all')
    setFilterTahun('all')
    setSearch('')
  }

  const hasFilters =
    (isSuperadmin ? filterUnit !== 'all' : false) ||
    filterKategori !== 'all' ||
    filterTahun !== 'all' ||
    search !== ''

  const hasPaguAndRealisasiFields = useMemo(() => {
    const keys = new Set(modalCategoryGuide?.detailFields.map((f) => f.key) || [])
    return keys.has('pagu') && (keys.has('realisasi') || Boolean(formData.nilai))
  }, [modalCategoryGuide, formData.nilai])

  if (loading) {
    return (
      <main className="min-h-[calc(100dvh-5rem)] bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-primary-dark" />
          <p className="text-text/60">Memuat data statistik...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-[calc(100dvh-5rem)] bg-background py-12 px-6">
      <div className="max-w-5xl mx-auto">
        <ToastViewport toasts={toasts} onDismiss={dismiss} />

        {user && !canManageAny && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 animate-pulse">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-amber-800 text-sm mb-1">
                  Akses admin belum aktif — data hanya bisa dibaca
                </h3>
                <p className="text-amber-700 text-xs mb-2 leading-relaxed">
                  Peran terdeteksi: <strong>{roleLabel(access.role)}</strong> ·
                  unit <strong>{access.unit_slug ?? '—'}</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center text-sm font-bold text-text/60 hover:text-primary-dark transition-colors tracking-wider uppercase"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali ke Admin
          </Link>
          {activeUnitGuide && (
            <div className="flex flex-wrap items-center gap-2">
              {activeUnitGuide.hasSerapan && (
                <Link
                  href="/admin/serapan"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold hover:bg-amber-100 transition-colors"
                >
                  <Coins className="w-3.5 h-3.5" />
                  Input Serapan Bulanan Kanwil
                </Link>
              )}
              <Link
                href={activeUnitGuide.publicHref}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-bold text-primary-dark hover:bg-primary-dark hover:text-white transition-colors"
              >
                {activeUnitGuide.publicLabel}
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-primary-dark tracking-tight">
              Kelola Data Statistik &amp; Anggaran
            </h1>
            <p className="text-text/70 mt-1 text-sm">
              {user
                ? `${roleLabel(access.role)}${access.unit_slug ? ' · ' + (UNIT_SLUG_MAP[access.unit_slug]?.label ?? access.unit_slug) : ''}`
                : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={refreshData}
              className="p-2.5 bg-surface border border-border rounded-xl text-text/70 hover:text-primary-dark hover:border-primary-dark/40 transition-colors"
              title="Muat ulang"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            {canManageAny && (
              <button
                onClick={() => openModal()}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary-dark text-white font-bold text-sm rounded-xl hover:bg-primary transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Tambah Data
              </button>
            )}
          </div>
        </div>

        {/* Unit Tabs */}
        <div className="flex flex-wrap gap-2 mb-5">
          {isSuperadmin && (
            <button
              type="button"
              onClick={() => {
                setFilterUnit('all')
                setFilterKategori('all')
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                filterUnit === 'all'
                  ? 'bg-primary-dark text-white shadow-sm'
                  : 'bg-surface border border-border text-text/70 hover:text-primary-dark'
              }`}
            >
              Semua Unit
            </button>
          )}
          {(isSuperadmin
            ? ALL_UNIT_IDS
            : isKnownUnitId(access.unit_slug)
              ? [access.unit_slug]
              : ALL_UNIT_IDS
          ).map((uid) => {
            const g = UNIT_GUIDES[uid]
            const active = filterUnit === uid
            return (
              <button
                key={uid}
                type="button"
                onClick={() => {
                  setFilterUnit(uid)
                  setFilterKategori('all')
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-primary-dark text-white shadow-sm'
                    : 'bg-surface border border-border text-text/70 hover:text-primary-dark'
                }`}
              >
                {g.shortName}
              </button>
            )
          })}
        </div>

        {/* Checklist Panduan Unit Aktif */}
        {activeUnitGuide && (
          <div className="bg-surface rounded-2xl border border-border/70 p-5 mb-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-black text-heading">
                  Panduan Data {activeUnitGuide.shortName} (Tahun {checklistTahun})
                </h2>
                <p className="text-xs text-text/65 mt-0.5">{activeUnitGuide.summary}</p>
              </div>
              <span className="text-[11px] font-bold text-primary-dark bg-primary/10 px-2.5 py-1 rounded-full shrink-0">
                Klik kategori untuk memfilter atau langsung isi
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {categoryCoverage.map((cat) => {
                const isSelected = filterKategori === cat.key
                const filled = cat.count > 0
                return (
                  <div
                    key={cat.key}
                    className={`rounded-xl border p-3 transition-all ${
                      isSelected
                        ? 'border-primary-dark bg-primary/5'
                        : 'border-border/70 bg-background/60 hover:border-primary-dark/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setFilterKategori(isSelected ? 'all' : cat.key)}
                        className="text-left flex-1 min-w-0"
                      >
                        <div className="flex items-center gap-1.5">
                          {filled ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          ) : (
                            <CircleDashed className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          )}
                          <span className="text-xs font-bold text-heading truncate">
                            {cat.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-text/60 mt-1 line-clamp-1">
                          {cat.publicSection}
                        </p>
                      </button>

                      {canManageLocalUnit(activeUnitGuide.unitId) && (
                        <button
                          type="button"
                          onClick={() =>
                            openModal(undefined, {
                              unit_id: activeUnitGuide.unitId,
                              kategori: cat.key,
                            })
                          }
                          className="px-2 py-1 rounded-md bg-primary-dark/10 text-primary-dark hover:bg-primary-dark hover:text-white text-[11px] font-bold transition-colors shrink-0"
                          title={`Tambah data ${cat.title}`}
                        >
                          + Isi
                        </button>
                      )}
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[10px] font-semibold">
                      <span className="text-text/45 font-mono">{cat.key}</span>
                      <span className={filled ? 'text-emerald-700' : 'text-amber-700'}>
                        {filled ? `${cat.count} data terisi` : 'Belum ada data'}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Filter bar */}
        <div className="bg-surface rounded-xl shadow-sm p-4 mb-6 space-y-3 border border-border/60">
          <div className="flex items-center gap-2 text-xs font-bold text-text/50 uppercase tracking-wider mb-1">
            <Filter className="w-3.5 h-3.5" />
            Filter &amp; Pencarian
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text/40" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari label, kode RO, kategori, nilai..."
                className="w-full pl-10 pr-4 py-2.5 bg-background rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
              />
            </div>

            {isSuperadmin && (
              <select
                value={filterUnit}
                onChange={(e) => setFilterUnit(e.target.value)}
                className="px-4 py-2.5 bg-background rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
              >
                <option value="all">Semua Unit</option>
                {unitOptions.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            )}

            <select
              value={filterKategori}
              onChange={(e) => setFilterKategori(e.target.value)}
              className="px-4 py-2.5 bg-background rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
            >
              <option value="all">Semua Kategori</option>
              {filterKategoriChoices.map((k) => {
                const guide = activeUnitGuide
                  ? getCategoryGuide(activeUnitGuide.unitId, k)
                  : null
                return (
                  <option key={k} value={k}>
                    {guide ? `${guide.title} (${k})` : k}
                  </option>
                )
              })}
            </select>

            <select
              value={filterTahun}
              onChange={(e) => setFilterTahun(e.target.value)}
              className="px-4 py-2.5 bg-background rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
            >
              <option value="all">Semua Tahun</option>
              {TAHUN_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="px-3 py-2.5 text-sm text-text/50 hover:text-red-500 transition-colors whitespace-nowrap"
              >
                Reset
              </button>
            )}
          </div>

          <div className="text-xs text-text/50">
            Menampilkan {filteredStatistik.length} dari {statistik.length} data
          </div>
        </div>

        {/* Data list */}
        {filteredStatistik.length === 0 ? (
          <div className="bg-surface rounded-xl shadow-sm p-12 text-center border border-border/60">
            <Database className="w-12 h-12 mx-auto text-text/20 mb-3" />
            <p className="text-text/60 font-medium">Tidak ada data yang cocok</p>
            <p className="text-xs text-text/40 mt-1">
              Coba ubah filter atau klik tombol &ldquo;+ Isi&rdquo; pada panduan kategori di atas.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([kategori, items]) => {
              const sampleUnit = items[0]?.unit_id
              const catGuide = getCategoryGuide(sampleUnit, kategori)
              return (
                <div key={kategori}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-primary-dark bg-primary/10 px-2.5 py-1 rounded-md">
                        {catGuide ? catGuide.title : kategori}
                      </span>
                      <span className="text-[11px] font-mono text-text/45">{kategori}</span>
                      <span className="text-xs text-text/40">{items.length} item</span>
                    </div>
                    {catGuide && (
                      <span className="text-[11px] text-text/55">
                        Tampil di: <strong>{catGuide.publicSection}</strong>
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    {items.map((s) => {
                      const itemCatGuide = getCategoryGuide(s.unit_id, s.kategori)
                      const detailObj = parseDetailObject(s.detail)
                      const badges = formatDetailBadges(detailObj)
                      const rawFallbackDetail =
                        badges.length === 0 ? detailText(s.detail) : ''

                      return (
                        <div
                          key={s.id}
                          className="bg-surface rounded-xl shadow-sm border border-border/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:shadow-md transition-shadow"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[11px] font-bold">
                                {getUnitName(s.unit_id)}
                              </span>
                              {s.sub_kategori && (
                                <span className="px-2 py-0.5 rounded bg-background text-text/65 font-mono text-[11px] border border-border/60">
                                  {s.sub_kategori}
                                </span>
                              )}
                              <span className="text-[11px] text-text/50 font-medium">
                                Tahun {s.tahun}
                              </span>
                            </div>

                            <div className="text-sm font-medium text-heading">
                              {s.label || s.kategori}:{' '}
                              <span className="font-black text-primary-dark">
                                {formatStatValue(
                                  s.nilai,
                                  itemCatGuide?.nilaiFormat || 'count',
                                )}
                              </span>
                            </div>

                            {badges.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {badges.map((b) => (
                                  <span
                                    key={b.key}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-background border border-border/70 text-[11px] text-text/75"
                                  >
                                    <span className="text-text/45">{b.label}:</span>
                                    <strong className="font-semibold text-heading">{b.value}</strong>
                                  </span>
                                ))}
                              </div>
                            )}

                            {rawFallbackDetail && (
                              <div className="text-xs text-text/50 mt-1 break-all">
                                {rawFallbackDetail}
                              </div>
                            )}
                          </div>

                          {canManageLocalUnit(s.unit_id) ? (
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={() => openModal(s)}
                                className="p-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
                                title="Edit"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => askDelete(s)}
                                className="p-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                                title="Hapus"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="text-[11px] text-text/30 shrink-0">Hanya baca</div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-surface rounded-2xl shadow-xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-border sticky top-0 bg-surface rounded-t-2xl z-10">
                <h2 className="text-xl font-black text-heading">
                  {editing ? `Edit Data #${editing.id}` : 'Tambah Data Statistik Baru'}
                </h2>
                {modalUnitGuide && (
                  <p className="text-xs text-text/60 mt-1">
                    Unit: <strong>{modalUnitGuide.shortName}</strong> · Terhubung ke{' '}
                    <span className="text-primary-dark font-semibold">
                      {modalUnitGuide.publicHref}
                    </span>
                  </p>
                )}
              </div>

              <div className="p-6">
                {savingError && (
                  <div className="mb-4 px-3 py-2.5 bg-red-50 text-red-700 text-sm rounded-xl flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{savingError}</span>
                  </div>
                )}

                <div className="space-y-4">
                  {/* Unit */}
                  <div>
                    <label className="block text-sm font-semibold text-heading mb-1.5">
                      Unit Kerja *
                    </label>
                    <select
                      value={formData.unit_id}
                      onChange={(e) => {
                        const nextUnit = e.target.value
                        const guide = getUnitGuide(nextUnit)
                        const firstCat = guide?.categories[0]?.key || ''
                        const nextCatGuide = getCategoryGuide(nextUnit, firstCat)
                        setFormData({
                          ...formData,
                          unit_id: nextUnit,
                          kategori: firstCat,
                          sub_kategori: '',
                          label: '',
                        })
                        setDetailValues({})
                        setUseRawJson(!(nextCatGuide && nextCatGuide.detailFields.length > 0))
                      }}
                      className="w-full px-4 py-2.5 bg-background rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                    >
                      {!isSuperadmin ? (
                        <option value={access.unit_slug || ''}>
                          {UNIT_SLUG_MAP[access.unit_slug || '']?.label ||
                            access.unit_slug ||
                            '— Pilih unit —'}
                        </option>
                      ) : (
                        <>
                          <option value="">— Pilih unit —</option>
                          {unitOptions.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.label}
                            </option>
                          ))}
                          {formData.unit_id &&
                            !unitOptions.some((u) => u.id === formData.unit_id) && (
                              <option value={formData.unit_id}>{formData.unit_id}</option>
                            )}
                        </>
                      )}
                    </select>
                  </div>

                  {/* Kategori */}
                  <div>
                    <label className="block text-sm font-semibold text-heading mb-1.5">
                      Kategori Data *
                    </label>
                    <select
                      value={formData.kategori}
                      onChange={(e) => {
                        const nextCat = e.target.value
                        const nextGuide = getCategoryGuide(formData.unit_id, nextCat)
                        setFormData({ ...formData, kategori: nextCat })
                        if (!editing) {
                          setDetailValues({})
                        }
                        setUseRawJson(!(nextGuide && nextGuide.detailFields.length > 0))
                      }}
                      className="w-full px-4 py-2.5 bg-background rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                    >
                      <option value="">— Pilih kategori —</option>
                      {modalKategoriOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    {modalCategoryGuide && (
                      <div className="mt-2 rounded-xl bg-blue-50/70 border border-blue-200/80 p-3 text-xs text-blue-900">
                        <div className="font-bold">{modalCategoryGuide.title}</div>
                        <p className="text-blue-800/85 mt-0.5">{modalCategoryGuide.description}</p>
                        <div className="mt-1 text-[11px] font-semibold text-blue-700">
                          Lokasi tampil: {modalCategoryGuide.publicSection}
                        </div>
                        {modalCategoryGuide.unitNote && (
                          <div className="mt-1 text-[11px] text-amber-800 bg-amber-100/70 px-2 py-1 rounded">
                            {modalCategoryGuide.unitNote}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Preset Template Cepat */}
                  {modalCategoryGuide && modalCategoryGuide.presets.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-primary-dark mb-2">
                        <Sparkles className="w-3.5 h-3.5" />
                        Pilih Template Label Cepat (agar otomatis terbaca grafik publik):
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {modalCategoryGuide.presets.map((p) => {
                          const selected = formData.label === p.label
                          return (
                            <button
                              key={`${p.label}-${p.sub_kategori ?? 'total'}`}
                              type="button"
                              onClick={() => applyPreset(p)}
                              title={p.hint}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                selected
                                  ? 'bg-primary-dark text-white border-primary-dark'
                                  : 'bg-background text-heading border-border hover:border-primary-dark/50'
                              }`}
                            >
                              {p.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-semibold text-heading mb-1.5">
                        Label Tampilan *
                      </label>
                      <input
                        type="text"
                        value={formData.label}
                        onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                        className="w-full px-4 py-2.5 bg-background rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                        placeholder="mis. Total Paspor, ITK, Pagu Anggaran"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-heading mb-1.5">
                        Kode / Sub Kategori{' '}
                        <span className="text-text/40 font-normal">(opsional)</span>
                      </label>
                      <input
                        type="text"
                        value={formData.sub_kategori}
                        onChange={(e) =>
                          setFormData({ ...formData, sub_kategori: e.target.value })
                        }
                        className="w-full px-4 py-2.5 bg-background rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                        placeholder="mis. pagu, bidang-1, ITK"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-heading mb-1.5">
                        {modalCategoryGuide?.nilaiLabel || 'Nilai Utama'} *
                      </label>
                      <input
                        type="number"
                        value={formData.nilai}
                        onChange={(e) => setFormData({ ...formData, nilai: e.target.value })}
                        className="w-full px-4 py-2.5 bg-background rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                        placeholder="0"
                        min={0}
                        step="any"
                      />
                      {formData.nilai && modalCategoryGuide && (
                        <p className="text-[11px] text-text/55 mt-1">
                          Pratinjau:{' '}
                          <strong>
                            {formatStatValue(
                              parseFloat(formData.nilai || '0'),
                              modalCategoryGuide.nilaiFormat,
                            )}
                          </strong>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-heading mb-1.5">
                        Tahun *
                      </label>
                      <select
                        value={formData.tahun}
                        onChange={(e) =>
                          setFormData({ ...formData, tahun: parseInt(e.target.value) })
                        }
                        className="w-full px-4 py-2.5 bg-background rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                      >
                        {TAHUN_OPTIONS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Detail Terstruktur vs Mode JSON */}
                  <div className="rounded-xl border border-border p-4 bg-background/50">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-heading">
                        Rincian Tambahan (Detail)
                      </span>
                      <div className="flex items-center gap-2">
                        {!useRawJson && hasPaguAndRealisasiFields && (
                          <button
                            type="button"
                            onClick={handleAutoCalculateDetail}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold hover:bg-emerald-100 transition-colors"
                          >
                            <Calculator className="w-3 h-3" />
                            Hitung Sisa &amp; %
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setUseRawJson((v) => !v)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-border text-[11px] font-semibold text-text/70 hover:text-primary-dark"
                        >
                          <Code2 className="w-3 h-3" />
                          {useRawJson ? 'Mode Form Mudah' : 'Mode JSON Lanjutan'}
                        </button>
                      </div>
                    </div>

                    {useRawJson ? (
                      <textarea
                        value={formData.detail}
                        onChange={(e) => setFormData({ ...formData, detail: e.target.value })}
                        rows={4}
                        className="w-full px-3.5 py-2.5 bg-surface border border-border rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                        placeholder='Contoh: {"pagu": 1000000, "persentase": 85}'
                      />
                    ) : modalCategoryGuide && modalCategoryGuide.detailFields.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {modalCategoryGuide.detailFields.map((field) => (
                          <div key={field.key}>
                            <label className="block text-xs font-semibold text-text/75 mb-1">
                              {field.label}
                            </label>
                            {field.type === 'bidang' ? (
                              <select
                                value={detailValues[field.key] || ''}
                                onChange={(e) =>
                                  setDetailValues((prev) => ({
                                    ...prev,
                                    [field.key]: e.target.value,
                                  }))
                                }
                                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                              >
                                <option value="">— Pilih Bidang —</option>
                                {KANWIL_BIDANG_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type={field.type === 'number' ? 'number' : 'text'}
                                step="any"
                                value={detailValues[field.key] || ''}
                                onChange={(e) =>
                                  setDetailValues((prev) => ({
                                    ...prev,
                                    [field.key]: e.target.value,
                                  }))
                                }
                                placeholder={field.placeholder}
                                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-dark/30"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-text/55">
                        Kategori ini tidak memerlukan kolom detail tambahan. Gunakan Mode JSON Lanjutan
                        bila perlu menambahkan catatan khusus.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setShowModal(false)}
                    disabled={saving}
                    className="flex-1 py-2.5 bg-background text-heading font-bold rounded-xl hover:bg-muted transition-colors disabled:opacity-50"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 py-2.5 bg-primary-dark text-white font-bold rounded-xl hover:bg-primary transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    {editing ? 'Simpan Perubahan' : 'Tambah Data'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <ConfirmDialog
          state={{
            ...confirm.state,
            loading: deleting,
            confirmLabel: 'Ya, Hapus',
            danger: true,
          }}
          onConfirm={handleDelete}
          onCancel={() => {
            confirm.closeDialog()
            setPendingDelete(null)
          }}
        />
      </div>
    </main>
  )
}

export default function AdminDataPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[calc(100dvh-5rem)] bg-background flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-primary-dark" />
            <p className="text-text/60">Memuat data statistik...</p>
          </div>
        </main>
      }
    >
      <AdminDataContent />
    </Suspense>
  )
}
