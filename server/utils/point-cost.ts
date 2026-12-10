import dayjs from 'dayjs'
import type { PointCostRawDay } from '../../shared/types/point-cost'

export interface PointCostDbRow {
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

export const pointCostColumns = 'date,service_amount,content_amount,post_amount,comment_amount,reaction_amount,check_in_amount,task_amount,referral_amount'

export function isValidPointCostDate(value: unknown): value is string {
  return typeof value === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(value)
    && dayjs(value).format('YYYY-MM-DD') === value
}

export function toPointCostRawDay(row: PointCostDbRow): PointCostRawDay {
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

export function parsePointCostDay(value: unknown): PointCostRawDay {
  const day = value as Record<string, unknown> | null
  const community = day?.communityAmount as Record<string, unknown> | null
  const platform = day?.platformAmount as Record<string, unknown> | null
  const amounts = [
    day?.serviceAmount, day?.contentAmount,
    community?.postAmount, community?.commentAmount, community?.reactionAmount,
    platform?.checkInAmount, platform?.taskAmount, platform?.referralAmount,
  ]
  if (!isValidPointCostDate(day?.date) || amounts.some(amount => !Number.isSafeInteger(amount) || (amount as number) < 0)) {
    throw createError({ statusCode: 400, statusMessage: 'Date and all eight costs must be valid non-negative integers' })
  }
  return day as unknown as PointCostRawDay
}

export function toPointCostDbRow(day: PointCostRawDay): PointCostDbRow {
  return {
    date: day.date,
    service_amount: day.serviceAmount,
    content_amount: day.contentAmount,
    post_amount: day.communityAmount.postAmount,
    comment_amount: day.communityAmount.commentAmount,
    reaction_amount: day.communityAmount.reactionAmount,
    check_in_amount: day.platformAmount.checkInAmount,
    task_amount: day.platformAmount.taskAmount,
    referral_amount: day.platformAmount.referralAmount,
  }
}
