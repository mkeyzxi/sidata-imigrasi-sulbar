import {NextResponse} from 'next/server'
import {getKegiatanDetail} from '@/lib/supabase/data-service'

// GET /api/kegiatan/[slug] — Ambil detail satu kegiatan publik berdasarkan slug judul (atau ID)
export async function GET(req: Request, {params}: {params: Promise<{slug: string}>}) {
  const {slug} = await params
  const kegiatan = await getKegiatanDetail(slug)

  if (!kegiatan) {
    return NextResponse.json({error: 'Kegiatan tidak ditemukan'}, {status: 404})
  }

  return NextResponse.json({kegiatan})
}

