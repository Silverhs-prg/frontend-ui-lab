import { requireVinylAdmin } from '../../../utils/vinyl-auth'
import type { VinylAdminRecord } from '../../../../shared/types/vinyl'
import { getSupabaseServerClient } from '../../../utils/supabase'
import { mapVinyl, parseRecord, parseVinylId, recordDb, vinylColumns, vinylFailure, type VinylRow } from '../../../utils/vinyl'

export default defineEventHandler(async (event): Promise<VinylAdminRecord> => {
  await requireVinylAdmin(event)
  const id = parseVinylId(getRouterParam(event, 'id'))
  const input = parseRecord(await readBody(event))
  try {
    const db = getSupabaseServerClient()
    const { data, error } = await db.from('vinyl_records').update(recordDb(input)).eq('id', id).select(vinylColumns).maybeSingle()
    if (error) throw error
    if (!data) throw createError({ statusCode: 404, statusMessage: 'Record not found' })
    return mapVinyl(data as VinylRow, db)
  } catch (error) { return vinylFailure(error, 'Update record') }
})
