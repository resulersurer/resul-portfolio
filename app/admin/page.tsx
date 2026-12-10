'use client'

import { Suspense, useState, useEffect, useMemo, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, CheckCircle, Trash2, CheckSquare, Square, Plus
} from 'lucide-react'

// Hooks
import { useAdminMessages } from '@/hooks/admin/useAdminMessages'
import { useAdminPayments } from '@/hooks/admin/useAdminPayments'
import { useAdminServices } from '@/hooks/admin/useAdminServices'
import { useAdminProjects } from '@/hooks/admin/useAdminProjects'
import { useAdminChats } from '@/hooks/admin/useAdminChats'

// Components
import AdminShell from '@/components/admin/AdminShell'
import AdminOverview from '@/components/admin/AdminOverview'
import { demoLeadType } from '@/lib/demo-leads'
import { adminViews, getAdminTab } from '@/lib/admin-navigation'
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
import ProjectModal from '@/components/admin/ProjectModal'
import ConfirmModal from '@/components/admin/ConfirmModal'
import EmptyState from '@/components/admin/EmptyState'

// Types
import { Message, Project, ChatSession } from '@/types/admin'

export default function AdminDashboard() {
  return (
    <Suspense fallback={<AdminShell activeView="overview"><p role="status">Yönetim paneli yükleniyor…</p></AdminShell>}>
      <DashboardContent />
    </Suspense>
  )
}

function DashboardContent() {
  const params = useSearchParams()
  const activeTab = getAdminTab(params.get('view'))
  const unreadOnly = activeTab === 'messages' && params.get('filter') === 'unread'
  const demoOnly = activeTab === 'messages' && params.get('filter') === 'demo'
  const pendingOnly = activeTab === 'payments' && params.get('filter') === 'pending'

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')
  
  // Modals State
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)
  const [selectedChat, setSelectedChat] = useState<ChatSession | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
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
    services, fetchServices, saveService, deleteService, loadError: servicesError, loading: servicesLoading
  } = useAdminServices()
  const { 
    projects, fetchProjects, publishProject, deleteProject, loading: projectsLoading
  } = useAdminProjects()
  const {
    chats, fetchChats, deleteChat, loading: chatsLoading
  } = useAdminChats()

  const overviewLoading = messagesLoading || paymentsLoading || servicesLoading
  const loading = activeTab === 'messages' ? messagesLoading :
    activeTab === 'payments' ? paymentsLoading :
    activeTab === 'chats' ? chatsLoading : projectsLoading

  useEffect(() => {
    setSearchQuery('')
    setSelectedItems(new Set())
    setSortOrder('newest')
    setSelectedMessage(null)
    setSelectedChat(null)
    setIsEditModalOpen(false)
    setConfirmModal(current => ({ ...current, isOpen: false }))
  }, [activeTab, unreadOnly, pendingOnly, demoOnly])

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
      .filter(message => (!unreadOnly || !message.read) && (!demoOnly || message.projectType === demoLeadType))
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
  }, [messages, searchQuery, sortOrder, unreadOnly, demoOnly])

  const filteredPayments = useMemo(() => {
    return payments
      .filter(payment => !pendingOnly || payment.status === 'pending')
      .filter(p => 
        p.serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.txid.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => {
        const timeA = new Date(a.createdAt).getTime()
        const timeB = new Date(b.createdAt).getTime()
        return sortOrder === 'newest' ? timeB - timeA : timeA - timeB
      })
  }, [payments, searchQuery, sortOrder, pendingOnly])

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
  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedItems)
    if (newSelected.has(id)) newSelected.delete(id)
    else newSelected.add(id)
    setSelectedItems(newSelected)
  }

  const selectableItems = activeTab === 'messages' ? filteredMessages :
    activeTab === 'payments' ? filteredPayments :
    activeTab === 'chats' ? filteredChats : []
  const visibleSelectedIds = selectableItems.filter(item => selectedItems.has(item.id)).map(item => item.id)
  const allVisibleSelected = visibleSelectedIds.length > 0 && visibleSelectedIds.length === selectableItems.length

  const selectAll = () => {
    setSelectedItems(new Set(allVisibleSelected ? [] : selectableItems.map(item => item.id)))
  }

  const handleRefresh = () => {
    if (activeTab === 'messages') fetchMessages()
    else if (activeTab === 'payments') fetchPayments()
    else if (activeTab === 'services') fetchServices()
    else if (activeTab === 'chats') fetchChats()
    else fetchProjects()
  }

  const openConfirmDelete = useCallback((id: string, type: 'message' | 'payment' | 'project' | 'chat') => {
    setConfirmModal({
      isOpen: true,
      title: 'Emin misiniz?',
      message: 'Bu öğe kalıcı olarak silinecektir. Bu işlem geri alınamaz.',
      onConfirm: async () => {
        if (type === 'message') await deleteMessage(id)
        else if (type === 'payment') await deletePayment(id)
        else if (type === 'chat') await deleteChat(id)
        else await deleteProject(id)
      }
    })
  }, [deleteMessage, deletePayment, deleteProject, deleteChat])

  const handleBulkDelete = () => {
    if (visibleSelectedIds.length === 0) return
    setConfirmModal({
      isOpen: true,
      title: 'Toplu Silme',
      message: `${visibleSelectedIds.length} öğeyi silmek istediğinizden emin misiniz?`,
      onConfirm: async () => {
        const ids = visibleSelectedIds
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
    const ids = visibleSelectedIds
    for (const id of ids) {
      const msg = messages.find(m => m.id === id)
      if (msg && !msg.read) await toggleRead(id, false)
    }
    setSelectedItems(new Set())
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
    <AdminShell activeView={activeTab} counts={{ messages: unreadCount, payments: pendingPayments }}>
      {activeTab === 'overview' ? (
        <AdminOverview
          unread={unreadCount}
          pending={pendingPayments}
          published={services.filter(service => service.isActive).length}
          loading={overviewLoading}
        />
      ) : activeTab === 'campaigns' ? <CampaignsTab /> : activeTab === 'services' ? (
        <ServicesTab services={services} loading={servicesLoading} loadError={servicesError} onRefresh={fetchServices} onSave={saveService} onDelete={deleteService} />
      ) : <>
        <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight text-[#10203a] sm:text-3xl">{adminViews[activeTab].label}</h1>
          {activeTab === 'projects' && (
            <button type="button" onClick={() => { setSelectedProject(null); setIsEditModalOpen(true) }} className="flex items-center gap-2 rounded-lg bg-[#184ca8] px-4 py-2 text-sm font-semibold text-[#fff] hover:bg-[#143e88]">
              <Plus aria-hidden="true" className="h-4 w-4" /> Yeni proje
            </button>
          )}
        </header>
        <StatCards
          activeTab={activeTab}
          messages={messages}
          payments={payments}
          projects={projects}
          chats={chats}
          unreadCount={unreadCount}
          pendingPayments={pendingPayments}
          loading={loading}
        />

        <AdminHeader
          activeTab={activeTab}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          loading={loading}
          onRefresh={handleRefresh}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
        />
        {activeTab === 'messages' && !demoOnly && (
          <Link href="/admin?view=messages&filter=demo" className="mb-4 inline-block rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-50">Demo talepleri</Link>
        )}
        {(unreadOnly || pendingOnly || demoOnly) && (
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-md bg-blue-100 px-2.5 py-1 font-semibold text-blue-800">{demoOnly ? 'Demo talepleri' : unreadOnly ? 'Okunmamış talepler' : 'Bekleyen bildirimler'}</span>
            <Link href={adminViews[activeTab].href} className="font-semibold text-blue-800 hover:underline">Filtreyi kaldır</Link>
          </div>
        )}

        {/* Bulk Actions */}
        {visibleSelectedIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl mb-4"
          >
            <span className="text-sm text-indigo-400 font-medium ml-2">
              {visibleSelectedIds.length} öğe seçildi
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
        {selectableItems.length > 0 && (
          <div className="mb-4 flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-2">
            <button
              onClick={selectAll}
              className="flex items-center gap-2 text-sm font-medium text-[#475569] hover:text-blue-800"
            >
              {allVisibleSelected ? (
                <CheckSquare className="w-4 h-4 text-indigo-400" />
              ) : (
                <Square className="w-4 h-4" />
              )}
              {allVisibleSelected ? 'Seçimi kaldır' : 'Görünenleri seç'}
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
                ) : unreadOnly ? <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-[#475569]">Okunmamış talep bulunmuyor.</p> : <EmptyState activeTab="messages" />
              )}

              {activeTab === 'payments' && (
                filteredPayments.length > 0 ? (
                  <PaymentsTab
                    payments={filteredPayments}
                    selectedItems={selectedItems}
                    toggleSelection={toggleSelection}
                    updatePaymentStatus={updatePaymentStatus}
                    onDelete={(id) => openConfirmDelete(id, 'payment')}
                  />
                ) : pendingOnly ? <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-[#475569]">Bekleyen ödeme bildirimi bulunmuyor.</p> : <EmptyState activeTab="payments" />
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

              {activeTab === 'projects' && (
                filteredProjects.length > 0 ? (
                  <ProjectsTab
                    projects={filteredProjects}
                    onEdit={(p) => { setSelectedProject(p); setIsEditModalOpen(true); }}
                    onDelete={(id) => openConfirmDelete(id, 'project')}
                  />
                ) : searchQuery.trim() ? <p className="text-sm text-slate-400">Aramanıza uygun portföy kaydı bulunamadı.</p>
                  : <EmptyState activeTab="projects" />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </>}

      {/* Modals */}
      <AnimatePresence>
        {selectedMessage && (
          <MessageDetailModal 
            message={selectedMessage}
            services={services}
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

      <ProjectModal 
        isOpen={isEditModalOpen}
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
    </AdminShell>
  )
}
