import type { PointCostRawDay } from '../../shared/types/point-cost'
import { parsePointCostDay, pointCostColumns, toPointCostDbRow, toPointCostRawDay, type PointCostDbRow } from '../utils/point-cost'
import { verifyApiWriteKeyIfProvided } from '../utils/api-write'
import { getSupabaseServerClient } from '../utils/supabase'

export default defineEventHandler(async (event): Promise<PointCostRawDay> => {
  verifyApiWriteKeyIfProvided(event)
  const day = parsePointCostDay(await readBody(event))
  try {
    const { data, error } = await getSupabaseServerClient()
      .from('point_cost_daily')
      .insert(toPointCostDbRow(day))
      .select(pointCostColumns)
      .single()
    if (error?.code === '23505') {
      throw createError({ statusCode: 409, statusMessage: 'A record already exists for this date' })
    }
    if (error || !data) throw error ?? new Error('Insert returned no row')
    setResponseStatus(event, 201)
    return toPointCostRawDay(data as PointCostDbRow)
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error && error.statusCode === 409) throw error
    console.error('[point-cost] Insert failed:', error instanceof Error ? error.message : 'Unknown error')
    throw createError({ statusCode: 502, statusMessage: 'Point cost data could not be saved' })
  }
})
