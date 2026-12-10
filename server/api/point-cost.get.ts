import type { PointCostRawDay } from '../../shared/types/point-cost'
import dayjs from 'dayjs'
import { isValidPointCostDate, pointCostColumns, toPointCostRawDay, type PointCostDbRow } from '../utils/point-cost'
import { getSupabaseServerClient } from '../utils/supabase'

export default defineEventHandler(async (event): Promise<PointCostRawDay[]> => {
  const { startDate, endDate } = getQuery(event)

  if (!isValidPointCostDate(startDate) || !isValidPointCostDate(endDate)) {
    throw createError({ status: 400, statusText: 'startDate and endDate must be valid YYYY-MM-DD dates' })
  }
  if (startDate > endDate) {
    throw createError({ status: 400, statusText: 'startDate must be on or before endDate' })
  }
  if (dayjs(endDate).diff(dayjs(startDate), 'day') >= 1000) {
    throw createError({ status: 400, statusText: 'Date range must be 1000 days or fewer' })
  }

  try {
    const { data, error, count } = await getSupabaseServerClient()
      .from('point_cost_daily')
      .select(pointCostColumns, { count: 'exact' })
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: true })

    if (error) throw error
    if (data === null || count === null || count !== data.length) {
      throw new Error('Point cost query returned an incomplete result')
    }

    return (data as PointCostDbRow[]).map(toPointCostRawDay)
  } catch (error) {
    console.error('[point-cost] Query failed:', error instanceof Error ? error.message : 'Unknown error')
    throw createError({ status: 502, statusText: 'Point cost data unavailable' })
  }
})
