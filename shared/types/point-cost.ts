export interface PointCostCommunityAmount {
  postAmount: number
  commentAmount: number
  reactionAmount: number
}

export interface PointCostPlatformAmount {
  checkInAmount: number
  taskAmount: number
  referralAmount: number
}

export interface PointCostRawDay {
  date: string
  serviceAmount: number
  contentAmount: number
  communityAmount: PointCostCommunityAmount
  platformAmount: PointCostPlatformAmount
}
