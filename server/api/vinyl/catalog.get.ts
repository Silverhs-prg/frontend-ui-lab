import type { VinylCatalogRecord } from '../../../shared/types/vinyl'
import { getSupabaseServerClient } from '../../utils/supabase'

export default defineEventHandler(async (): Promise<VinylCatalogRecord[]> => {
  try {
    const db = getSupabaseServerClient()
    const covers = db.storage.from('vinyl-covers')
    const records: VinylCatalogRecord[] = []
    const batchSize = 500

    // 依實際回傳筆數繼續讀取，避免 Supabase 單次查詢上限截斷目錄。
    while (true) {
      const { data, error, count } = await db
        .from('vinyl_records')
        .select('id,title,artists,year,genres,cover_path,note', { count: 'exact' })
        .order('purchase_date', { ascending: false, nullsFirst: false })
        .order('id', { ascending: false })
        .range(records.length, records.length + batchSize - 1)

      if (error) throw error
      if (!data || count === null) throw new Error('Missing catalog response')

      for (const row of data) {
        records.push({
          id: row.id,
          title: row.title,
          artists: row.artists,
          year: row.year,
          genres: row.genres,
          coverSrc: row.cover_path ? covers.getPublicUrl(row.cover_path).data.publicUrl : '',
          note: row.note?.trim() || null,
        })
      }
      if (records.length >= count) return records
      if (!data.length) throw new Error('Incomplete catalog response')
    }
  } catch (error) {
    console.error('[vinyl] Catalog query failed:', error instanceof Error ? error.message : 'Unknown error')
    throw createError({ status: 502, statusText: 'Vinyl catalog unavailable' })
  }
})
