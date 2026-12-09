import dayjs from 'dayjs'
import type { PointCostRawDay } from '../../shared/types/point-cost'
import { getSupabaseServerClient } from '../utils/supabase'

interface PointCostDbRow {
  date: string
  service_amount: number
  content_amount: number
  post_amount: number
  comment_amount: number
  reaction_amount: number
  check_in_amount: number
  task_amount: number
  referral_amount: number
}

const columns = 'date,service_amount,content_amount,post_amount,comment_amount,reaction_amount,check_in_amount,task_amount,referral_amount'

function toPointCostRawDay(row: PointCostDbRow): PointCostRawDay {
  return {
    date: row.date,
    serviceAmount: row.service_amount,
    contentAmount: row.content_amount,
    communityAmount: {
      postAmount: row.post_amount,
      commentAmount: row.comment_amount,
      reactionAmount: row.reaction_amount,
    },
    platformAmount: {
      checkInAmount: row.check_in_amount,
      taskAmount: row.task_amount,
      referralAmount: row.referral_amount,
    },
  }
}

function isValidDate(value: unknown): value is string {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && dayjs(value).format('YYYY-MM-DD') === value
}

export default defineEventHandler(async (event): Promise<PointCostRawDay[]> => {
  const { startDate, endDate } = getQuery(event)

  if (!isValidDate(startDate) || !isValidDate(endDate)) {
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
      .select(columns, { count: 'exact' })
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
