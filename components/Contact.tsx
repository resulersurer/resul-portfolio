'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, MessageSquare, Send, Calendar, CheckCircle, Loader2, AlertCircle } from 'lucide-react'

const PROJECT_TYPES = [
  'SaaS MVP Geliştirme',
  'AI Otomasyon Sistemi',
  'Next.js İşletme Web Sitesi',
  'Admin Panel / Dashboard',
  'Vercel Danışmanlık',
  'Hazır SaaS Ürünleri',
  'Diğer',
]

const BUDGET_OPTIONS = [
  'Belirsiz / Görüşülecek',
  '500 - 1.000 TL',
  '1.000 - 2.500 TL',
  '2.500 TL ve üzeri',
]

const TIMELINE_OPTIONS = [
  'Acil (1 Aydan Kısa)',
  '1-3 Ay',
  '3-6 Ay',
  'Esnek',
]

const SERVICE_TYPE_ALIASES: Record<string, string> = {
  'AI Otomasyon Sistemleri': 'AI Otomasyon Sistemi',
  'Admin Panel & Dashboard': 'Admin Panel / Dashboard',
  'Ürün Özelleştirme & Kurulum': 'Hazır SaaS Ürünleri',
  'İşletme Web Sitesi': 'Next.js İşletme Web Sitesi',
}

function normalizeProjectType(value: string) {
  return SERVICE_TYPE_ALIASES[value] || value
}

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    projectType: PROJECT_TYPES[0],
    budget: BUDGET_OPTIONS[0],
    timeline: '1-3 Ay',
    message: '',
  })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  useEffect(() => {
    const selectServiceFromUrl = () => {
      const hashQuery = window.location.hash.split('?')[1]
      const params = new URLSearchParams(hashQuery || window.location.search)
      const selectedService = params.get('service')

      if (selectedService) {
        const decoded = decodeURIComponent(selectedService)
        const normalized = normalizeProjectType(decoded)
        if (PROJECT_TYPES.includes(normalized)) {
          setFormData((prev) => ({ ...prev, projectType: normalized }))
        } else {
          setFormData((prev) => ({
            ...prev,
            projectType: 'Hazır SaaS Ürünleri',
            message: prev.message || `Merhaba, ${decoded} ürününüz hakkında görüşmek istiyorum.`
          }))
        }
      }

      // Manually scroll to contact if hash starts with #contact
      if (window.location.hash.startsWith('#contact')) {
        setTimeout(() => {
          const element = document.getElementById('contact')
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' })
          }
        }, 100)
      }
    }

    const handleServiceSelected = (event: Event) => {
      const selectedService = (event as CustomEvent<string>).detail

      if (selectedService) {
        const decoded = decodeURIComponent(selectedService)
        const normalized = normalizeProjectType(decoded)
        if (PROJECT_TYPES.includes(normalized)) {
          setFormData((prev) => ({ ...prev, projectType: normalized }))
        } else {
          setFormData((prev) => ({
            ...prev,
            projectType: 'Hazır SaaS Ürünleri',
            message: prev.message || `Merhaba, ${decoded} ürününüz hakkında görüşmek istiyorum.`
          }))
        }

        setTimeout(() => {
          const element = document.getElementById('contact')
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' })
          }
        }, 100)
      }
    }

    selectServiceFromUrl()
    window.addEventListener('hashchange', selectServiceFromUrl)
    window.addEventListener('popstate', selectServiceFromUrl)
    window.addEventListener('service-selected', handleServiceSelected)

    return () => {
      window.removeEventListener('hashchange', selectServiceFromUrl)
      window.removeEventListener('popstate', selectServiceFromUrl)
      window.removeEventListener('service-selected', handleServiceSelected)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.email || !formData.phone || !formData.message) {
      setStatus('error')
      setTimeout(() => setStatus('idle'), 3000)
      return
    }

    setStatus('loading')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          subject: formData.projectType,
          projectType: formData.projectType,
          budget: formData.budget,
          timeline: formData.timeline,
          message: formData.message,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Mesaj gönderilemedi')
      }

      setStatus('success')
      setFormData({ name: '', email: '', phone: '', projectType: PROJECT_TYPES[0], budget: BUDGET_OPTIONS[0], timeline: '1-3 Ay', message: '' })
      setTimeout(() => setStatus('idle'), 5000)
    } catch (error) {
      console.error('Gönderim hatası:', error)
      setStatus('error')
      setTimeout(() => setStatus('idle'), 5000)
    }
  }

  return (
    <section id="contact" className="py-24 sm:py-28 lg:py-36 px-5 sm:px-8 lg:px-10 relative overflow-hidden">
      <div className="absolute -bottom-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px] -z-10" />

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-sm font-bold tracking-widest text-indigo-400 uppercase mb-4">İletişim</h2>
            <h3 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white mb-10 leading-tight">
              İşletmeniz İçin Uygun <span className="gradient-text">Yazılım Çözümünü</span> Birlikte Belirleyelim
            </h3>
            <p className="text-gray-400 text-lg sm:text-xl leading-[1.75] mb-12 max-w-lg">
              Hazır ürünler, SaaS MVP geliştirme, işletme web siteleri veya AI otomasyon ihtiyaçlarınız için benimle iletişime geçin. İhtiyacınıza en uygun çözümü birlikte netleştirelim.
            </p>

            <div className="space-y-6">
              {[
                { icon: Mail, label: 'Email', value: 'resul.ersurer@icloud.com', href: 'mailto:resul.ersurer@icloud.com' },
                { icon: MessageSquare, label: 'WhatsApp', value: '+90 538 778 17 98', href: 'https://wa.me/905387781798' },
                { icon: Calendar, label: 'Toplantı Planla', value: 'Kısa keşif görüşmesi', href: '#contact' },
              ].map((item, i) => (
                <motion.a
                  key={i}
                  href={item.href}
                  whileHover={{ x: 10, backgroundColor: 'rgba(99, 102, 241, 0.05)' }}
                  className="flex items-center gap-6 p-4 rounded-2xl glass border border-white/5 transition-all duration-300 group w-fit pr-10"
                >
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-all duration-300 shadow-lg shadow-indigo-500/5">
                    <item.icon size={24} />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 font-bold uppercase tracking-widest">{item.label}</div>
                    <div className="text-white font-semibold">{item.value}</div>
                  </div>
                </motion.a>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="p-1 pr-1 bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-cyan-500/20 rounded-[3rem]"
          >
            <div className="p-8 sm:p-10 lg:p-12 rounded-[2.9rem] bg-slate-950/90 backdrop-blur-3xl relative overflow-hidden">
              <h4 className="text-2xl sm:text-3xl font-bold text-white mb-10">Hızlı Mesaj Gönder</h4>

              <form className="space-y-6 relative z-10" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Ad Soyad</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Resul Ersürer"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-300 hover:bg-white/10"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">E-Posta</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="resul@example.com"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-300 hover:bg-white/10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Telefon</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+90 5XX XXX XX XX"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-300 hover:bg-white/10"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Proje Türü</label>
                  <div className="relative">
                    <select
                      value={formData.projectType}
                      onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-indigo-500 transition-all duration-300 appearance-none hover:bg-white/10"
                    >
                      {PROJECT_TYPES.map((projectType) => (
                        <option key={projectType} className="bg-slate-900" value={projectType}>
                          {projectType}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                      <Send className="w-4 h-4 rotate-90" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Bütçe Aralığı</label>
                    <div className="relative">
                      <select
                        value={formData.budget}
                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-indigo-500 transition-all duration-300 appearance-none hover:bg-white/10"
                      >
                        {BUDGET_OPTIONS.map((budget) => (
                          <option key={budget} className="bg-slate-900" value={budget}>
                            {budget}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Teslim Hedefi</label>
                    <div className="relative">
                      <select
                        value={formData.timeline}
                        onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-indigo-500 transition-all duration-300 appearance-none hover:bg-white/10"
                      >
                        {TIMELINE_OPTIONS.map((timeline) => (
                          <option key={timeline} className="bg-slate-900" value={timeline}>
                            {timeline}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Mesajınız</label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="İşletmeniz, ürün fikriniz veya otomasyon ihtiyacınızdan bahsedin..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-gray-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-300 resize-none hover:bg-white/10"
                  />
                </div>

                <motion.button
                  type="submit"
                  disabled={status === 'loading' || status === 'success'}
                  whileHover={{ scale: (status === 'loading' || status === 'success') ? 1 : 1.02 }}
                  whileTap={{ scale: (status === 'loading' || status === 'success') ? 1 : 0.98 }}
                  className={`w-full py-5 rounded-2xl font-bold text-white shadow-xl flex items-center justify-center gap-3 transition-all duration-500 ${
                    status === 'success'
                      ? 'bg-emerald-500 shadow-emerald-500/20'
                      : status === 'error'
                      ? 'bg-red-500 shadow-red-500/20'
                      : 'gradient-bg shadow-indigo-500/20'
                  } disabled:cursor-not-allowed`}
                >
                  {status === 'loading' ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      İşleniyor...
                    </>
                  ) : status === 'success' ? (
                    <>
                      <CheckCircle className="w-5 h-5 animate-bounce" />
                      Başarıyla Gönderildi!
                    </>
                  ) : status === 'error' ? (
                    <>
                      <AlertCircle className="w-5 h-5 animate-pulse" />
                      Tekrar Deneyin
                    </>
                  ) : (
                    <>
                      Ücretsiz Yazılım Analizi Talep Et
                      <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
                    </>
                  )}
                </motion.button>

                <AnimatePresence>
                  {status === 'error' && (
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-red-400 text-sm text-center font-bold"
                    >
                      Gönderim başarısız. Lütfen bilgilerinizi kontrol edin.
                    </motion.p>
                  )}
                  {status === 'success' && (
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-emerald-400 text-sm text-center font-bold"
                    >
                      Mesajınız admin paneline başarıyla kaydedildi!
                    </motion.p>
                  )}
                </AnimatePresence>
              </form>

              <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
