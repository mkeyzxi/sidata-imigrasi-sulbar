'use client'

import { useState, useMemo } from 'react'
import { formatCurrency } from '@/lib/utils/format'
import type { KanwilRoItem } from '@/lib/data/kanwil'

interface BidangTab {
  id: string
  name: string
}

interface KanwilRoTableProps {
  roList: KanwilRoItem[]
  bidangList?: BidangTab[]
}

function formatPercent(val: number) {
  return `${val.toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`
}

export default function KanwilRoTable({ roList, bidangList }: KanwilRoTableProps) {
  const [selectedBidang, setSelectedBidang] = useState<string>('all')

  const filtered = useMemo(() => {
    if (!bidangList || selectedBidang === 'all') return roList
    return roList.filter((item) => item.bidang_id === selectedBidang)
  }, [roList, bidangList, selectedBidang])

  const totals = useMemo(() => {
    const pagu = filtered.reduce((sum, r) => sum + r.pagu, 0)
    const realisasi = filtered.reduce((sum, r) => sum + r.realisasi, 0)
    const sisa = filtered.reduce((sum, r) => sum + r.sisa, 0)
    const pct = pagu > 0 ? Math.round((realisasi / pagu) * 10000) / 100 : 0
    return { pagu, realisasi, sisa, pct }
  }, [filtered])

  return (
    <div>
      {bidangList && bidangList.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => setSelectedBidang('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
              selectedBidang === 'all'
                ? 'bg-primary-dark text-white'
                : 'bg-background text-text/70 hover:text-heading'
            }`}
          >
            Semua Bidang ({roList.length})
          </button>
          {bidangList.map((b) => {
            const count = roList.filter((r) => r.bidang_id === b.id).length
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBidang(b.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  selectedBidang === b.id
                    ? 'bg-accent text-white'
                    : 'bg-background text-text/70 hover:text-heading'
                }`}
              >
                {b.name} ({count})
              </button>
            )
          })}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="bg-background">
              <th className="p-3.5 text-xs font-bold uppercase tracking-wider text-text/60 rounded-l-xl">
                Kode RO
              </th>
              <th className="p-3.5 text-xs font-bold uppercase tracking-wider text-text/60">
                Uraian Rincian Output
              </th>
              <th className="p-3.5 text-xs font-bold uppercase tracking-wider text-text/60 text-center">
                Target
              </th>
              <th className="p-3.5 text-xs font-bold uppercase tracking-wider text-text/60 text-right">
                Pagu
              </th>
              <th className="p-3.5 text-xs font-bold uppercase tracking-wider text-text/60 text-right">
                Realisasi
              </th>
              <th className="p-3.5 text-xs font-bold uppercase tracking-wider text-text/60 text-right">
                Sisa
              </th>
              <th className="p-3.5 text-xs font-bold uppercase tracking-wider text-text/60 text-right rounded-r-xl">
                %
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-muted/10 text-sm">
            {filtered.map((item) => (
              <tr key={item.kode} className="hover:bg-background/60 transition-colors">
                <td className="p-3.5 font-mono text-xs font-bold text-primary-dark whitespace-nowrap">
                  {item.kode}
                </td>
                <td className="p-3.5 font-semibold text-heading">{item.nama}</td>
                <td className="p-3.5 text-center text-xs font-bold text-text/70 whitespace-nowrap">
                  {item.target} {item.satuan}
                </td>
                <td className="p-3.5 text-right font-medium text-text/80 whitespace-nowrap">
                  {formatCurrency(item.pagu)}
                </td>
                <td className="p-3.5 text-right font-bold text-primary-dark whitespace-nowrap">
                  {formatCurrency(item.realisasi)}
                </td>
                <td className="p-3.5 text-right font-medium text-text/75 whitespace-nowrap">
                  {formatCurrency(item.sisa)}
                </td>
                <td className="p-3.5 text-right font-black text-accent whitespace-nowrap">
                  {formatPercent(item.persentase)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-background font-black text-heading text-sm">
              <td colSpan={3} className="p-3.5 rounded-l-xl uppercase text-xs tracking-wider">
                Total Rincian Output ({filtered.length} RO)
              </td>
              <td className="p-3.5 text-right text-primary-dark whitespace-nowrap">
                {formatCurrency(totals.pagu)}
              </td>
              <td className="p-3.5 text-right text-primary-dark whitespace-nowrap">
                {formatCurrency(totals.realisasi)}
              </td>
              <td className="p-3.5 text-right whitespace-nowrap">
                {formatCurrency(totals.sisa)}
              </td>
              <td className="p-3.5 text-right text-accent rounded-r-xl whitespace-nowrap">
                {formatPercent(totals.pct)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}

