import type { PointCostRawDay } from '../../../shared/types/point-cost'
import { isValidPointCostDate, parsePointCostDay, pointCostColumns, toPointCostDbRow, toPointCostRawDay, type PointCostDbRow } from '../../utils/point-cost'
import { verifyApiWriteKeyIfProvided } from '../../utils/api-write'
import { getSupabaseServerClient } from '../../utils/supabase'

export default defineEventHandler(async (event): Promise<PointCostRawDay> => {
  verifyApiWriteKeyIfProvided(event)
  const date = getRouterParam(event, 'date')
  if (!isValidPointCostDate(date)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid date' })
  }
  const day = parsePointCostDay(await readBody(event))
  if (day.date !== date) {
    throw createError({ statusCode: 400, statusMessage: 'Body date must match URL date' })
  }
  const { date: _date, ...amounts } = toPointCostDbRow(day)
  try {
    const { data, error } = await getSupabaseServerClient()
      .from('point_cost_daily')
      .update(amounts)
      .eq('date', date)
      .select(pointCostColumns)
      .maybeSingle()
    if (error) throw error
    if (!data) throw createError({ statusCode: 404, statusMessage: 'No record exists for this date' })
    return toPointCostRawDay(data as PointCostDbRow)
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error && error.statusCode === 404) throw error
    console.error('[point-cost] Update failed:', error instanceof Error ? error.message : 'Unknown error')
    throw createError({ statusCode: 502, statusMessage: 'Point cost data could not be saved' })
  }
})
