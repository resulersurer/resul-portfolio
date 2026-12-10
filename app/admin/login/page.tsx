'use client'

import { useState, type FormEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertCircle, ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, LockKeyhole } from 'lucide-react'

const focusStyle = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2456a6]'

export default function AdminLogin() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return

    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      if (response.ok) {
        router.push('/admin')
        router.refresh()
        return
      }

      const data = await response.json().catch(() => null)
      setError(typeof data?.error === 'string' ? data.error : 'Giriş yapılamadı. Lütfen tekrar deneyin.')
    } catch {
      setError('Bağlantı kurulamadı. Lütfen tekrar deneyin.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#eef3f9] px-4 py-8 text-[#10203a] sm:px-8 sm:py-12">
      <div className="w-full max-w-5xl overflow-hidden rounded-2xl border border-[#d5e0ee] bg-[#ffffff] shadow-[0_24px_64px_rgba(16,32,58,0.11)] lg:grid lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative isolate flex flex-col justify-between gap-12 overflow-hidden bg-[#0b1628] p-6 text-[#f8fafc] sm:p-10 lg:min-h-[520px]">
          <div aria-hidden="true" className="absolute inset-0 -z-10 hidden lg:block">
            <Image src="/images/enterprise-technology.webp" alt="" fill sizes="480px" className="object-cover object-center" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b1628] via-[#0b1628]/80 to-[#0b1628]" />
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#ffffff]">
              <Image src="/images/logo2.png" alt="" width={26} height={27} className="object-contain" />
            </span>
            <span className="text-sm font-semibold leading-snug sm:text-base">Ersürer Yazılım ve Teknoloji</span>
          </div>
          <div className="hidden max-w-xs lg:block">
            <p className="text-3xl font-semibold tracking-tight">Operasyon Merkezi</p>
            <p className="mt-3 text-sm leading-6 text-[#dbe7fa]">Müşteri taleplerini, ürünleri ve hizmetleri tek panelden yönetin.</p>
          </div>
        </div>

        <div className="flex flex-col justify-center px-6 py-9 sm:p-12 lg:p-14">
          <div className="mx-auto w-full max-w-sm">
            <div className="mb-5 inline-flex rounded-lg border border-[#cbdaf0] bg-[#edf4ff] p-3 text-[#204b8c]">
              <LockKeyhole size={20} aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Yönetici girişi</h1>
            <p className="mt-3 text-base leading-7 text-[#475569]">Yönetim paneline erişmek için şifrenizi girin.</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5" aria-busy={loading}>
              <div>
                <label htmlFor="admin-password" className="block text-sm font-semibold">Yönetici şifresi</label>
                <div className="relative mt-2">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="admin-password"
                    name="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                    aria-describedby={error ? 'admin-login-error' : undefined}
                    required
                    className="min-h-12 w-full border px-3.5 py-3 pr-14 text-base"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    aria-controls="admin-password"
                    onClick={() => setShowPassword(current => !current)}
                    className={`absolute inset-y-0 right-1.5 my-auto inline-flex h-10 w-10 items-center justify-center rounded-md text-[#475569] hover:bg-[#edf4ff] hover:text-[#204b8c] ${focusStyle}`}
                  >
                    {showPassword ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              {error && (
                <p id="admin-login-error" role="alert" className="flex items-start gap-2 rounded-lg border border-[#f4c5c5] bg-[#fff2f2] px-3.5 py-3 text-sm leading-6 text-[#8c2020]">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#184ca8] px-5 py-3 text-sm font-semibold text-[#ffffff] hover:bg-[#143e88] disabled:bg-[#334e77] ${focusStyle}`}
              >
                {loading ? <><Loader2 size={18} className="motion-safe:animate-spin" aria-hidden="true" /> Giriş yapılıyor…</> : <>Giriş yap <ArrowRight size={18} aria-hidden="true" /></>}
              </button>
            </form>

            <div className="mt-7 border-t border-[#d5e0ee] pt-4">
              <Link href="/" className={`inline-flex min-h-10 items-center gap-2 rounded-sm text-sm font-semibold text-[#204b8c] hover:underline ${focusStyle}`}>
                <ArrowLeft size={16} aria-hidden="true" /> Ana siteye dön
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
