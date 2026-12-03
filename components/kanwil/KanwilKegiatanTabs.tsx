'use client'

import {useState, useMemo} from 'react'
import Link from 'next/link'
import {ArrowRight, FolderOpen} from 'lucide-react'
import ActivityCard from '@/components/activities/ActivityCard'
import type {KegiatanItem} from '@/lib/supabase/data-service'

interface BidangSummary {
  id: string
  name: string
  slug: string
}

interface KanwilKegiatanTabsProps {
  bidangList: BidangSummary[]
  kegiatan: KegiatanItem[]
}

export default function KanwilKegiatanTabs({bidangList, kegiatan}: KanwilKegiatanTabsProps) {
  const [selectedBidang, setSelectedBidang] = useState<string>('all')

  const counts = useMemo(() => {
    const map: Record<string, number> = {}
    let unassigned = 0
    for (const item of kegiatan) {
      if (item.bidang_id) {
        map[item.bidang_id] = (map[item.bidang_id] || 0) + 1
      } else {
        unassigned += 1
      }
    }
    return {map, unassigned}
  }, [kegiatan])

  const filtered = useMemo(() => {
    if (selectedBidang === 'all') return kegiatan
    if (selectedBidang === 'unassigned') {
      return kegiatan.filter((k) => !k.bidang_id)
    }
    return kegiatan.filter((k) => k.bidang_id === selectedBidang)
  }, [kegiatan, selectedBidang])

  const activeBidangObj = bidangList.find((b) => b.id === selectedBidang)

  return (
    <div>
      {/* Tab Filter per Bidang */}
      <div className="flex flex-wrap items-center gap-2.5 mb-8">
        <button
          type="button"
          onClick={() => setSelectedBidang('all')}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold tracking-wider uppercase transition-all ${
            selectedBidang === 'all'
              ? 'bg-primary-dark text-white shadow-sm'
              : 'bg-surface text-text/70 hover:text-heading shadow-xs'
          }`}
        >
          Semua Kegiatan ({kegiatan.length})
        </button>

        {bidangList.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setSelectedBidang(b.id)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
              selectedBidang === b.id
                ? 'bg-accent text-white shadow-sm'
                : 'bg-surface text-text/70 hover:text-heading shadow-xs'
            }`}
          >
            {b.name} ({counts.map[b.id] || 0})
          </button>
        ))}

        {counts.unassigned > 0 && (
          <button
            type="button"
            onClick={() => setSelectedBidang('unassigned')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
              selectedBidang === 'unassigned'
                ? 'bg-primary-dark text-white shadow-sm'
                : 'bg-surface text-text/70 hover:text-heading shadow-xs'
            }`}
          >
            Umum / Lintas Bidang ({counts.unassigned})
          </button>
        )}
      </div>

      {/* Shortcut ke halaman detail bidang yang dipilih */}
      {activeBidangObj && (
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface rounded-2xl p-4 sm:px-6 shadow-xs border border-border/50">
          <p className="text-sm font-semibold text-heading">
            Menampilkan <span className="text-accent font-black">{filtered.length}</span> kegiatan
            pada <span className="text-primary-dark font-bold">{activeBidangObj.name}</span>
          </p>
          <Link
            href={`/kanwil-sulbar/${activeBidangObj.slug}`}
            className="inline-flex items-center text-xs sm:text-sm font-bold uppercase tracking-wider text-accent hover:text-primary-dark transition-colors group"
          >
            Buka Halaman {activeBidangObj.name}
            <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      )}

      {/* Grid Kegiatan */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filtered.map((item) => (
            <ActivityCard key={`${item.unit_id}-${item.id}`} {...item} />
          ))}
        </div>
      ) : (
        <div className="bg-surface rounded-2xl p-10 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-accent/10 text-accent flex items-center justify-center mx-auto mb-3">
            <FolderOpen className="w-6 h-6" />
          </div>
          <p className="font-bold text-heading mb-1">Belum ada kegiatan pada bidang ini</p>
          <p className="text-sm text-text/60">
            Kegiatan yang ditambahkan admin pada bidang ini akan tampil otomatis di sini.
          </p>
        </div>
      )}
    </div>
  )
}
