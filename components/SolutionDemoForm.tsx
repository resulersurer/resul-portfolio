'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { demoSolutions } from '@/lib/demo-leads'

const field = 'mt-1.5 block min-h-11 w-full min-w-0 border px-3 py-2.5 text-sm'

export default function SolutionDemoForm() {
  const [pending, setPending] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || success) return
    const form = event.currentTarget
    setPending(true)
    setError('')
    try {
      const response = await fetch('/api/solutions/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok || !result?.success) throw new Error(result?.error || 'Talep kaydedilemedi.')
      form.reset()
      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Talep kaydedilemedi.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section id="demo" aria-labelledby="demo-title" className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 text-[#10203a] sm:p-7">
      <h2 id="demo-title" className="text-xl font-semibold">Demo talep edin</h2>
      {success ? <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-900">Demo talebinizi aldık. Paylaştığınız e-posta adresinden size dönüş yapacağız.</p> : (
        <form onSubmit={submit} className="mt-4">
          <fieldset disabled={pending} className="grid min-w-0 gap-4 text-sm font-medium sm:grid-cols-2">
            <label>Ad soyad<input name="name" autoComplete="name" required minLength={2} maxLength={120} className={field} /></label>
            <label>Şirket<input name="company" autoComplete="organization" required minLength={2} maxLength={160} className={field} /></label>
            <label>İş e-postası<input name="email" type="email" autoComplete="email" required maxLength={254} className={field} /></label>
            <label>Telefon (isteğe bağlı)<input name="phone" type="tel" autoComplete="tel" maxLength={30} className={field} /></label>
            <label className="sm:col-span-2">İlgilendiğiniz çözüm
              <select name="useCase" className={field}><option value="">Çözüm seçin</option>{demoSolutions.map(({value}) => <option key={value}>{value}</option>)}<option>Diğer</option></select>
            </label>
            <label className="sm:col-span-2">İhtiyacınız (isteğe bağlı)
              <textarea name="message" rows={3} maxLength={2000} placeholder="Çağrı hacminiz veya otomatikleştirmek istediğiniz süreç" className={field} />
            </label>
            <div hidden><label>Web sitesi<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
            <button type="submit" className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#184ca8] px-4 py-2.5 font-semibold text-[#fff] hover:bg-[#143e88] disabled:opacity-60">{pending ? 'Gönderiliyor…' : 'Demo talebi gönder'}<ArrowUpRight aria-hidden="true" className="h-4 w-4" /></button>
          </fieldset>
          {error && <p role="alert" className="mt-3 text-sm text-red-900">{error}</p>}
        </form>
      )}
    </section>
  )
}
