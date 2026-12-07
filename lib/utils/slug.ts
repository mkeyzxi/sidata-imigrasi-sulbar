/**
 * Mengubah judul kegiatan menjadi slug URL yang ramah SEO.
 * Contoh: "Rapat Koordinasi Internal" -> "rapat-koordinasi-internal"
 */
export function slugifyTitle(text: string, maxLength = 90): string {
  const normalized = (text || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  if (!normalized) return 'kegiatan'
  if (normalized.length <= maxLength) return normalized

  const sliced = normalized.slice(0, maxLength).replace(/-+$/g, '')
  const lastDash = sliced.lastIndexOf('-')
  if (lastDash > Math.floor(maxLength * 0.6)) {
    return sliced.slice(0, lastDash)
  }
  return sliced || 'kegiatan'
}

/**
 * Memberikan `slug` berbasis judul secara deterministik untuk setiap item kegiatan.
 * Bila terdapat judul yang sama persis, pembeda memakai `unit_id` terlebih dahulu
 * (atau sufiks `-2`, `-3`, ... jika masih sama dalam satu unit) tanpa menaruh ID di URL normal.
 */
export function assignKegiatanSlugs<
  T extends { id: string | number; title: string; unit_id?: string; slug?: string | null },
>(items: T[]): Array<T & { slug: string }> {
  const indexed = items.map((item, idx) => ({ item, idx }))

  // Urutkan deterministik agar slug tidak berubah saat urutan tanggal berubah
  indexed.sort((a, b) => {
    const aKey = String(a.item.id)
    const bKey = String(b.item.id)
    const aNum = Number(aKey)
    const bNum = Number(bKey)
    if (!Number.isNaN(aNum) && !Number.isNaN(bNum)) return aNum - bNum
    if (Number.isNaN(aNum) && !Number.isNaN(bNum)) return -1
    if (!Number.isNaN(aNum) && Number.isNaN(bNum)) return 1
    return aKey.localeCompare(bKey)
  })

  const used = new Set<string>()
  const assigned = new Array<T & { slug: string }>(items.length)

  for (const { item, idx } of indexed) {
    const base = item.slug?.trim() ? slugifyTitle(item.slug) : slugifyTitle(item.title)
    let candidate = base

    if (used.has(candidate) && item.unit_id) {
      const withUnit = `${base}-${slugifyTitle(item.unit_id, 30)}`
      if (!used.has(withUnit)) {
        candidate = withUnit
      }
    }

    if (used.has(candidate)) {
      let counter = 2
      while (used.has(`${base}-${counter}`)) {
        counter += 1
      }
      candidate = `${base}-${counter}`
    }

    used.add(candidate)
    assigned[idx] = {
      ...item,
      slug: candidate,
    }
  }

  return assigned
}

