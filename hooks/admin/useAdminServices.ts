import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import type { Service } from '@/types/admin'
import type { ServiceInput } from '@/lib/service-offerings'

export function useAdminServices() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const router = useRouter()

  const fetchServices = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const response = await fetch('/api/admin/services', { cache: 'no-store' })
      if (response.status === 401) {
        router.push('/admin/login')
        return
      }
      if (!response.ok) throw new Error()
      const data = await response.json()
      setServices(data.services)
    } catch {
      setLoadError('Hizmetler yüklenemedi. Yeniden deneyin.')
    } finally {
      setLoading(false)
    }
  }, [router])

  async function mutateService(id: string | undefined, method: 'POST' | 'PATCH' | 'DELETE', data?: Partial<ServiceInput>) {
    const response = await fetch(id ? `/api/admin/services/${encodeURIComponent(id)}` : '/api/admin/services', {
      method,
      headers: data ? { 'Content-Type': 'application/json' } : undefined,
      body: data ? JSON.stringify(data) : undefined,
    })
    const result = await response.json().catch(() => null)
    if (response.status === 401) router.push('/admin/login')
    if (!response.ok) throw new Error(result?.error || 'Hizmet işlemi tamamlanamadı.')
    return result
  }

  async function saveService(data: Partial<ServiceInput>, id?: string) {
    const { service } = await mutateService(id, id ? 'PATCH' : 'POST', data) as { service: Service }
    setServices(current => id ? current.map(item => item.id === id ? service : item) : [...current, service])
  }

  async function deleteService(id: string) {
    await mutateService(id, 'DELETE')
    setServices(current => current.filter(service => service.id !== id))
  }

  return { services, loading, loadError, fetchServices, saveService, deleteService }
}
