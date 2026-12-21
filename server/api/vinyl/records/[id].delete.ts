import { requireVinylAdmin } from '../../../utils/vinyl-auth'
import { getSupabaseServerClient } from '../../../utils/supabase'
import { parseVinylId, vinylFailure } from '../../../utils/vinyl'

export default defineEventHandler(async (event) => {
  await requireVinylAdmin(event)
  const id = parseVinylId(getRouterParam(event, 'id'))
  try {
    const { data, error } = await getSupabaseServerClient().from('vinyl_records').delete().eq('id', id).select('id').maybeSingle()
    if (error) throw error
    if (!data) throw createError({ statusCode: 404, statusMessage: 'Record not found' })
    return { id }
  } catch (error) { return vinylFailure(error, 'Delete record') }
})
