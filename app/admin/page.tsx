'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Menu, X, CheckCircle, Trash2, CheckSquare, Square, Plus
} from 'lucide-react'

// Hooks
import { useAdminMessages } from '@/hooks/admin/useAdminMessages'
import { useAdminPayments } from '@/hooks/admin/useAdminPayments'
import { useAdminServices } from '@/hooks/admin/useAdminServices'
import { useAdminProjects } from '@/hooks/admin/useAdminProjects'
import { useAdminChats } from '@/hooks/admin/useAdminChats'

// Components
import AdminSidebar from '@/components/admin/AdminSidebar'
import type { AdminTab } from '@/components/admin/AdminSidebar'
import CampaignsTab from '@/components/admin/CampaignsTab'
import Link from 'next/link'
import AdminHeader from '@/components/admin/AdminHeader'
import StatCards from '@/components/admin/StatCards'
import MessagesTab from '@/components/admin/MessagesTab'
import PaymentsTab from '@/components/admin/PaymentsTab'
import ServicesTab from '@/components/admin/ServicesTab'
import ProjectsTab from '@/components/admin/ProjectsTab'
import ProductCatalog from '@/components/admin/ProductCatalog'
import ChatsTab from '@/components/admin/ChatsTab'
import MessageDetailModal from '@/components/admin/MessageDetailModal'
import ChatDetailModal from '@/components/admin/ChatDetailModal'
import ServiceModal from '@/components/admin/ServiceModal'
import ProjectModal from '@/components/admin/ProjectModal'
import ConfirmModal from '@/components/admin/ConfirmModal'
import EmptyState from '@/components/admin/EmptyState'

// Types
import { Message, Payment, Service, Project, ChatSession } from '@/types/admin'

export default function AdminDashboard() {
  const router = useRouter()
  
  // State
  const [activeTab, setActiveTab] = useState<AdminTab>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
  
  // Modals State
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [selectedChat, setSelectedChat] = useState<ChatSession | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editType, setEditType] = useState<'service' | 'project'>('service')
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  
  // Confirm Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  })

  // Data Hooks
  const { 
    messages, fetchMessages, toggleRead, deleteMessage, loading: messagesLoading 
  } = useAdminMessages()
  const { 
    payments, fetchPayments, updatePaymentStatus, deletePayment, loading: paymentsLoading 
  } = useAdminPayments()
  const { 
    services, fetchServices, deleteService, loading: servicesLoading 
  } = useAdminServices()
  const { 
    projects, fetchProjects, publishProject, deleteProject, loading: projectsLoading
  } = useAdminProjects()
  const {
    chats, fetchChats, deleteChat, loading: chatsLoading
  } = useAdminChats()

  const loading = messagesLoading || paymentsLoading || servicesLoading || projectsLoading || chatsLoading

  // Initial Fetch
  useEffect(() => {
    fetchMessages()
    fetchPayments()
    fetchServices()
    fetchProjects()
    fetchChats()
  }, [fetchMessages, fetchPayments, fetchServices, fetchProjects, fetchChats])

  // Computed Values
  const unreadCount = messages.filter(m => !m.read).length
  const pendingPayments = payments.filter(p => p.status === 'pending').length

  const filteredMessages = useMemo(() => {
    return messages
      .filter(m => 
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.email && m.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (m.phone && m.phone.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (m.subject && m.subject.toLowerCase().includes(searchQuery.toLowerCase()))
      )
      .sort((a, b) => {
        const timeA = new Date(a.createdAt).getTime()
        const timeB = new Date(b.createdAt).getTime()
        return sortOrder === 'newest' ? timeB - timeA : timeA - timeB
      })
  }, [messages, searchQuery, sortOrder])

  const filteredPayments = useMemo(() => {
    return payments
      .filter(p => 
        p.serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.txid.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => {
        const timeA = new Date(a.createdAt).getTime()
        const timeB = new Date(b.createdAt).getTime()
        return sortOrder === 'newest' ? timeB - timeA : timeA - timeB
      })
  }, [payments, searchQuery, sortOrder])

  const filteredChats = useMemo(() => {
    return chats
      .filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => {
        const timeA = new Date(a.updatedAt).getTime()
        const timeB = new Date(b.updatedAt).getTime()
        return sortOrder === 'newest' ? timeB - timeA : timeA - timeB
      })
  }, [chats, searchQuery, sortOrder])

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase('tr-TR')
    return projects
      .filter(project => `${project.title} ${project.category}`.toLocaleLowerCase('tr-TR').includes(query))
      .sort((a, b) => sortOrder === 'newest'
        ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  }, [projects, searchQuery, sortOrder])

  // Handlers
  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
    router.refresh()
  }

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedItems)
    if (newSelected.has(id)) newSelected.delete(id)
    else newSelected.add(id)
    setSelectedItems(newSelected)
  }

  const selectAll = () => {
    const currentItems = 
      activeTab === 'messages' ? filteredMessages : 
      activeTab === 'payments' ? filteredPayments : 
      activeTab === 'chats' ? filteredChats : []
      
    if (selectedItems.size === currentItems.length && currentItems.length > 0) {
      setSelectedItems(new Set())
    } else {
      setSelectedItems(new Set(currentItems.map(i => i.id)))
    }
  }

  const handleRefresh = () => {
    if (activeTab === 'messages') fetchMessages()
    else if (activeTab === 'payments') fetchPayments()
    else if (activeTab === 'services') fetchServices()
    else if (activeTab === 'chats') fetchChats()
    else fetchProjects()
  }

  const openConfirmDelete = useCallback((id: string, type: 'message' | 'payment' | 'service' | 'project' | 'chat') => {
    setConfirmModal({
      isOpen: true,
      title: 'Emin misiniz?',
      message: 'Bu öğe kalıcı olarak silinecektir. Bu işlem geri alınamaz.',
      onConfirm: async () => {
        if (type === 'message') await deleteMessage(id)
        else if (type === 'payment') await deletePayment(id)
        else if (type === 'service') await deleteService(id)
        else if (type === 'chat') await deleteChat(id)
        else await deleteProject(id)
      }
    })
  }, [deleteMessage, deletePayment, deleteService, deleteProject, deleteChat])

  const handleBulkDelete = () => {
    if (selectedItems.size === 0) return
    setConfirmModal({
      isOpen: true,
      title: 'Toplu Silme',
      message: `${selectedItems.size} öğeyi silmek istediğinizden emin misiniz?`,
      onConfirm: async () => {
        const ids = Array.from(selectedItems)
        for (const id of ids) {
          if (activeTab === 'messages') await deleteMessage(id)
          else if (activeTab === 'payments') await deletePayment(id)
          else if (activeTab === 'chats') await deleteChat(id)
        }
        setSelectedItems(new Set())
      }
    })
  }

  const handleBulkRead = async () => {
    const ids = Array.from(selectedItems)
    for (const id of ids) {
      const msg = messages.find(m => m.id === id)
      if (msg && !msg.read) await toggleRead(id, false)
    }
    setSelectedItems(new Set())
  }

  const handleServiceSubmit = async (data: any) => {
    const url = selectedService ? `/api/admin/services/${selectedService.id}` : '/api/admin/services'
    const method = selectedService ? 'PATCH' : 'POST'
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    fetchServices()
    setIsEditModalOpen(false)
  }

  const handleProjectSubmit = async (data: FormData) => {
    const url = selectedProject ? `/api/admin/projects/${selectedProject.id}` : '/api/admin/projects'
    const method = selectedProject ? 'PATCH' : 'POST'
    const response = await fetch(url, {
      method,
      body: data
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Proje kaydedilemedi' }))
      throw new Error(error.error || 'Proje kaydedilemedi')
    }

    fetchProjects()
    setIsEditModalOpen(false)
  }

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-200">
      <div className="flex h-screen overflow-hidden relative pt-14 lg:pt-0">
        
        {/* Mobile Header */}
        <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-slate-900/90 backdrop-blur-xl border-b border-white/5 z-[60] flex items-center justify-between px-4">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Yönetim menüsü" aria-expanded={sidebarOpen} className="p-2 text-slate-400">
            {sidebarOpen ? <X /> : <Menu />}
          </button>
          <span className="font-black text-white">Ersürer <span className="text-indigo-300">Yazılım ve Teknoloji</span></span>
          <div className="w-8" />
        </div>

        <AdminSidebar 
          activeTab={activeTab}
          setActiveTab={(tab) => { setActiveTab(tab); setSelectedItems(new Set()); setSearchQuery(''); }}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          unreadCount={unreadCount}
          pendingPayments={pendingPayments}
          handleLogout={handleLogout}
        />

        <main className="flex-1 flex flex-col min-w-0 bg-slate-950 relative">
          {activeTab !== 'overview' && activeTab !== 'campaigns' && <AdminHeader
            activeTab={activeTab}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            loading={loading}
            onRefresh={handleRefresh}
          />}

          <div className="flex-1 overflow-y-auto p-4 lg:p-10">
            <div className="max-w-5xl mx-auto">
              
              {activeTab === 'overview' ? (
                <section>
                  <div className="rounded-3xl border border-indigo-400/20 bg-gradient-to-br from-indigo-950 to-slate-900 p-6 sm:p-10">
                    <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Ersürer Yazılım ve Teknoloji</h1>
                    <p className="mt-3 max-w-xl text-slate-300">Kampanyalarınızı, müşteri takibinizi ve günlük işlerinizi tek bir panelden yönetin.</p>
                    <button onClick={() => setActiveTab('campaigns')} className="mt-6 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500">
                      Kampanyaları yönet
                    </button>
                  </div>
                  <h2 className="mb-4 mt-8 text-xl font-semibold text-white">İşletme yönetimi</h2>
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                    {([
                      { tab: 'messages', label: 'Gelen mesajlar', detail: 'İletişim taleplerini inceleyin' },
                      { tab: 'payments', label: 'Ödemeler', detail: 'Ödeme bildirimlerini takip edin' },
                      { tab: 'services', label: 'Hizmetler', detail: 'Hizmet ve fiyat bilgilerini düzenleyin' },
                      { tab: 'projects', label: 'Ürünler ve projeler', detail: 'Kurumsal kataloğu ve portföy kayıtlarını yönetin' },
                      { tab: 'chats', label: 'AI sohbetleri', detail: 'Sohbet geçmişini inceleyin' }
                    ] as const).map(({ tab, label, detail }) => (
                      <button key={tab} onClick={() => setActiveTab(tab)} className="rounded-xl border border-white/10 bg-slate-900 p-4 text-left hover:border-indigo-400/50">
                        <span className="block font-semibold text-white">{label}</span>
                        <span className="mt-1 block text-sm text-slate-400">{detail}</span>
                      </button>
                    ))}
                    <Link href="/admin/firmalar" className="rounded-xl border border-white/10 bg-slate-900 p-4 hover:border-indigo-400/50">
                      <span className="block font-semibold text-white">Firma takibi</span>
                      <span className="mt-1 block text-sm text-slate-400">Firmaları ve görüşmeleri takip edin</span>
                    </Link>
                  </div>
                </section>
              ) : activeTab === 'campaigns' ? <CampaignsTab /> : <>
              <StatCards 
                activeTab={activeTab}
                messages={messages}
                payments={payments}
                services={services}
                projects={projects}
                chats={chats}
                unreadCount={unreadCount}
                pendingPayments={pendingPayments}
              />

              {/* Actions Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl lg:text-2xl font-black text-white">
                    {activeTab === 'messages' ? 'Mesajlar' : 
                     activeTab === 'payments' ? 'Ödemeler' :
                     activeTab === 'chats' ? 'AI Sohbetleri' :
                     activeTab === 'services' ? 'Hizmetler' : 'Ürünler ve Projeler'}
                  </h2>
                  {(activeTab === 'services' || activeTab === 'projects') && (
                    <button
                      onClick={() => {
                        setEditType(activeTab === 'services' ? 'service' : 'project')
                        setSelectedService(null)
                        setSelectedProject(null)
                        setIsEditModalOpen(true)
                      }}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 text-sm font-bold transition-all ml-4"
                    >
                      <Plus className="w-4 h-4" />
                      Yeni Ekle
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select 
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as any)}
                    className="bg-white/5 border border-white/5 rounded-lg px-3 py-2 text-xs font-bold text-slate-400 outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="newest">En Yeni</option>
                    <option value="oldest">En Eski</option>
                  </select>
                </div>
              </div>

              {/* Bulk Actions */}
              {selectedItems.size > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl mb-4"
                >
                  <span className="text-sm text-indigo-400 font-medium ml-2">
                    {selectedItems.size} öğe seçildi
                  </span>
                  <div className="flex-1" />
                  {activeTab === 'messages' && (
                    <button
                      onClick={handleBulkRead}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 text-sm transition-all"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Okundu
                    </button>
                  )}
                  <button
                    onClick={handleBulkDelete}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-sm transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                    Sil
                  </button>
                  <button
                    onClick={() => setSelectedItems(new Set())}
                    className="p-2 text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </motion.div>
              )}

              {/* Select All Toggle (for Messages, Payments & Chats) */}
              {(activeTab === 'messages' || activeTab === 'payments' || activeTab === 'chats') && (
                <div className="flex items-center gap-3 px-4 py-2 bg-slate-900/30 rounded-lg mb-4">
                  <button
                    onClick={selectAll}
                    className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-all"
                  >
                    {selectedItems.size > 0 && selectedItems.size === (
                      activeTab === 'messages' ? filteredMessages.length : 
                      activeTab === 'payments' ? filteredPayments.length : 
                      filteredChats.length
                    ) ? (
                      <CheckSquare className="w-4 h-4 text-indigo-400" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                    Tümünü Seç
                  </button>
                </div>
              )}

              {activeTab === 'projects' && (
                <>
                  <ProductCatalog projects={projects} onChange={fetchProjects} onPublish={publishProject} />
                  <h3 className="mb-4 text-lg font-semibold text-white">Portföy kayıtları</h3>
                </>
              )}

              {/* Content Tabs */}
              <AnimatePresence mode="wait">
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="h-24 rounded-2xl bg-white/5 animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {activeTab === 'messages' && (
                      filteredMessages.length > 0 ? (
                        <MessagesTab 
                           messages={filteredMessages}
                           selectedItems={selectedItems}
                           toggleSelection={toggleSelection}
                           setSelectedMessage={setSelectedMessage}
                           toggleRead={toggleRead}
                           onDelete={(id) => openConfirmDelete(id, 'message')}
                        />
                      ) : <EmptyState activeTab="messages" />
                    )}

                    {activeTab === 'payments' && (
                      filteredPayments.length > 0 ? (
                        <PaymentsTab 
                          payments={filteredPayments}
                          selectedItems={selectedItems}
                          toggleSelection={toggleSelection}
                          setSelectedPayment={setSelectedPayment}
                          updatePaymentStatus={updatePaymentStatus}
                          onDelete={(id) => openConfirmDelete(id, 'payment')}
                        />
                      ) : <EmptyState activeTab="payments" />
                    )}

                    {activeTab === 'chats' && (
                      filteredChats.length > 0 ? (
                        <ChatsTab 
                          chats={filteredChats}
                          selectedItems={selectedItems}
                          toggleSelection={toggleSelection}
                          setSelectedChat={setSelectedChat}
                          onDelete={(id) => openConfirmDelete(id, 'chat')}
                        />
                      ) : <EmptyState activeTab="chats" />
                    )}

                    {activeTab === 'services' && (
                      services.length > 0 ? (
                        <ServicesTab 
                          services={services}
                          onEdit={(s) => { setSelectedService(s); setEditType('service'); setIsEditModalOpen(true); }}
                          onDelete={(id) => openConfirmDelete(id, 'service')}
                        />
                      ) : <EmptyState activeTab="services" />
                    )}

                    {activeTab === 'projects' && (
                      filteredProjects.length > 0 ? (
                        <ProjectsTab 
                          projects={filteredProjects}
                          onEdit={(p) => { setSelectedProject(p); setEditType('project'); setIsEditModalOpen(true); }}
                          onDelete={(id) => openConfirmDelete(id, 'project')}
                        />
                      ) : searchQuery.trim() ? <p className="text-sm text-slate-400">Aramanıza uygun portföy kaydı bulunamadı.</p>
                        : <EmptyState activeTab="projects" />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
              </>}
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {selectedMessage && (
          <MessageDetailModal 
            message={selectedMessage}
            onClose={() => setSelectedMessage(null)}
            onToggleRead={toggleRead}
            onDelete={(id) => { setSelectedMessage(null); openConfirmDelete(id, 'message'); }}
          />
        )}
        {selectedChat && (
          <ChatDetailModal 
            chat={selectedChat}
            onClose={() => setSelectedChat(null)}
            onDelete={(id) => { setSelectedChat(null); openConfirmDelete(id, 'chat'); }}
          />
        )}
      </AnimatePresence>

      <ServiceModal 
        isOpen={isEditModalOpen && editType === 'service'}
        onClose={() => setIsEditModalOpen(false)}
        service={selectedService}
        onSubmit={handleServiceSubmit}
      />

      <ProjectModal 
        isOpen={isEditModalOpen && editType === 'project'}
        onClose={() => setIsEditModalOpen(false)}
        project={selectedProject}
        onSubmit={handleProjectSubmit}
      />

      <ConfirmModal 
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
      />
    </div>
  )
}
