import { requireVinylAdmin } from '../../utils/vinyl-auth'
import type { VinylAdminRecord } from '../../../shared/types/vinyl'
import { getSupabaseServerClient } from '../../utils/supabase'
import { mapVinyl, vinylColumns, vinylFailure, type VinylRow } from '../../utils/vinyl'

export default defineEventHandler(async (event): Promise<VinylAdminRecord[]> => {
  await requireVinylAdmin(event)
  try {
    const db = getSupabaseServerClient()
    const { data, error } = await db.from('vinyl_records').select(vinylColumns).order('id', { ascending: false })
    if (error || !data) throw error ?? new Error('No records response')
    return (data as VinylRow[]).map(row => mapVinyl(row, db))
  } catch (error) { return vinylFailure(error, 'Load records') }
})
