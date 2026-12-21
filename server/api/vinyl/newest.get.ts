import type { VinylNewestRecord } from '../../../shared/types/vinyl'
import { getSupabaseServerClient } from '../../utils/supabase'

interface VinylDbRow {
  id: number
  title: string
  artists: string[]
  year: number
  genres: string[]
  cover_path: string
  purchase_date: string
  note: string | null
}

export default defineEventHandler(async (): Promise<VinylNewestRecord[]> => {
  try {
    const supabase = getSupabaseServerClient()
    const { data, error } = await supabase
      .from('vinyl_records')
      .select('id,title,artists,year,genres,cover_path,purchase_date,note')
      .not('purchase_date', 'is', null)
      .not('cover_path', 'is', null)
      .order('purchase_date', { ascending: false })
      .order('id', { ascending: false })
      .limit(5)

    if (error) throw error
    if (data === null) throw new Error('Newest vinyl query returned no result')

    return (data as VinylDbRow[]).map((record) => ({
      id: record.id,
      title: record.title,
      artists: record.artists,
      year: record.year,
      genres: record.genres,
      coverSrc: supabase.storage.from('vinyl-covers').getPublicUrl(record.cover_path).data.publicUrl,
      purchaseDate: record.purchase_date,
      note: record.note,
    }))
  } catch (error) {
    console.error('[vinyl] Newest records query failed:', error instanceof Error ? error.message : 'Unknown error')
    throw createError({ status: 502, statusText: 'Vinyl records unavailable' })
  }
})
