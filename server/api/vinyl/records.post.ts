import { requireVinylAdmin } from '../../utils/vinyl-auth'
import type { VinylAdminRecord } from '../../../shared/types/vinyl'
import { getSupabaseServerClient } from '../../utils/supabase'
import { mapVinyl, parseRecord, recordDb, vinylColumns, vinylFailure, type VinylRow } from '../../utils/vinyl'

export default defineEventHandler(async (event): Promise<VinylAdminRecord> => {
  await requireVinylAdmin(event)
  const input = parseRecord(await readBody(event), false)
  try {
    const db = getSupabaseServerClient()
    const { data, error } = await db.from('vinyl_records').insert(recordDb(input)).select(vinylColumns).single()
    if (error || !data) throw error ?? new Error('No inserted record')
    setResponseStatus(event, 201)
    return mapVinyl(data as VinylRow, db)
  } catch (error) { return vinylFailure(error, 'Create record') }
})
