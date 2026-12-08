export const campaignChannels = ['Google Ads', 'Meta Ads', 'Sosyal medya', 'E-posta', 'Diğer']

export const campaignStatuses = {
  draft: 'Taslak',
  active: 'Yayında',
  paused: 'Duraklatıldı',
  complete: 'Tamamlandı'
}

export type CampaignStatus = keyof typeof campaignStatuses

export interface Campaign {
  id: string
  name: string
  channel: string
  status: CampaignStatus
  budget: number
}
