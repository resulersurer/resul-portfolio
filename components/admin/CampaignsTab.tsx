'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { campaignChannels, campaignStatuses } from '@/types/admin/campaign'
import type { Campaign, CampaignStatus } from '@/types/admin/campaign'

const endpoint = '/api/admin/campaigns'
const field = 'w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white'
const currency = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })

export default function CampaignsTab() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    async function loadCampaigns() {
      try {
        const response = await fetch(endpoint, { signal: controller.signal })
        if (!response.ok) throw new Error()
        const records = await response.json()
        if (!controller.signal.aborted) setCampaigns(records)
      } catch {
        if (!controller.signal.aborted) setLoadError(true)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void loadCampaigns()
    return () => controller.abort()
  }, [])

  async function saveCampaign(method: 'POST' | 'PATCH', data: object) {
    setSaving(true)
    setError('')
    try {
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      if (!response.ok) throw new Error()
      const record = await response.json()
      setCampaigns(current => method === 'POST'
        ? [record, ...current]
        : current.map(campaign => campaign.id === record.id ? { ...campaign, status: record.status } : campaign))
      return true
    } catch {
      setError('Kampanya kaydedilemedi. Tekrar deneyin.')
      return false
    } finally {
      setSaving(false)
    }
  }

  async function createCampaign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const saved = await saveCampaign('POST', {
      name: data.get('name'),
      channel: data.get('channel'),
      budget: Number(data.get('budget'))
    })
    if (saved) form.reset()
  }

  return (
    <section>
      <h1 className="text-3xl font-bold text-white">Reklam ve Pazarlama</h1>
      <p className="mt-2 text-slate-400">Kampanyalarınızı planlayın, bütçelerini kaydedin ve durumlarını takip edin.</p>
      <form onSubmit={createCampaign} className="my-6 rounded-2xl border border-white/10 bg-slate-900 p-5">
        <h2 className="mb-4 font-semibold text-white">Yeni kampanya</h2>
        <fieldset disabled={loading || saving || loadError} className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-2 text-sm">
            <span>Kampanya adı</span>
            <input name="name" required maxLength={120} className={field} />
          </label>
          <label className="space-y-2 text-sm">
            <span>Kanal</span>
            <select name="channel" className={field}>
              {campaignChannels.map(channel => <option key={channel}>{channel}</option>)}
            </select>
          </label>
          <label className="space-y-2 text-sm">
            <span>Planlanan bütçe (tam TL)</span>
            <input name="budget" type="number" required min={0} max={2147483647} step={1} defaultValue={0} className={field} />
          </label>
          <button className="w-fit rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-50">
            Kampanya ekle
          </button>
        </fieldset>
      </form>
      <h2 className="mb-4 text-lg font-semibold text-white">Kampanyalar</h2>
      {error && <p role="alert" className="mb-4 text-rose-300">{error}</p>}
      {loading && <p role="status" className="text-slate-400">Kampanyalar yükleniyor…</p>}
      {loadError && <p role="alert" className="text-rose-300">Kampanyalar yüklenemedi. Sayfayı yenileyip tekrar deneyin.</p>}
      {!loading && !loadError && campaigns.length === 0 && <p className="text-slate-400">Henüz kampanya eklenmedi.</p>}
      <ul className="space-y-3">
        {campaigns.map(campaign => (
          <li key={campaign.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-slate-900 p-4">
            <div className="min-w-0 break-words">
              <h3 className="font-semibold text-white">{campaign.name}</h3>
              <p className="mt-1 text-sm text-slate-400">{campaign.channel} · {currency.format(campaign.budget)}</p>
            </div>
            <select
              aria-label={`${campaign.name} kampanyasının durumu`}
              value={campaign.status}
              disabled={saving}
              onChange={event => void saveCampaign('PATCH', { id: campaign.id, status: event.target.value as CampaignStatus })}
              className={`${field} w-auto text-sm`}
            >
              {Object.entries(campaignStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </li>
        ))}
      </ul>
    </section>
  )
}
