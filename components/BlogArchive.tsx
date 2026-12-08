'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Search } from 'lucide-react'

interface PostSummary {
  slug: string
  title: string
  description: string
  category: string
  date: string
  readingTime: string
}

const dateFormatter = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeZone: 'UTC' })

function normalizeSearch(value: string) {
  return value.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/ı/g, 'i')
}

function PostCard({ post, featured = false }: { post: PostSummary; featured?: boolean }) {
  return (
    <article className={featured
      ? 'rounded-2xl border border-blue-200 bg-[#edf4ff]'
      : 'h-full rounded-2xl border border-slate-200 bg-white'}
    >
      <Link href={`/blog/${post.slug}`} className={`group flex h-full flex-col rounded-2xl ${featured ? 'p-6 sm:p-9' : 'p-6'}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#475569]">
          <span className="rounded-md bg-blue-100 px-2.5 py-1 font-semibold text-blue-800">{post.category}</span>
          <time dateTime={post.date}>{dateFormatter.format(new Date(post.date))}</time>
          <span>{post.readingTime}</span>
        </div>
        <h3 className={`mt-4 font-semibold tracking-tight text-[#10203a] group-hover:text-blue-800 ${featured ? 'max-w-3xl text-2xl sm:text-4xl' : 'text-xl'}`}>
          {post.title}
        </h3>
        <p className="mt-3 max-w-2xl flex-1 text-sm leading-6 text-[#475569]">{post.description}</p>
        <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-blue-800">
          Yazıyı okuyun <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </span>
      </Link>
    </article>
  )
}

export default function BlogArchive({ posts }: { posts: PostSummary[] }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const term = normalizeSearch(query.trim())
  const categories = [...new Set(posts.map(post => post.category))].sort((a, b) => a.localeCompare(b, 'tr'))
  const filtered = posts.filter(post => (
    (!category || post.category === category) &&
    normalizeSearch(`${post.title} ${post.description} ${post.category}`).includes(term)
  ))
  const isFiltering = Boolean(category || term)
  const featured = isFiltering ? undefined : filtered[0]
  const articles = featured ? filtered.slice(1) : filtered

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#10203a]">Yazı arşivi</h2>
          <p role="status" className="mt-1 text-sm text-[#475569]">{filtered.length} yazı</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative block">
            <span className="sr-only">Yazılarda ara</span>
            <Search aria-hidden="true" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]" />
            <input type="search" placeholder="Yazılarda ara" value={query} onChange={event => setQuery(event.target.value)} className="w-full border py-2.5 pl-10 pr-4 text-sm sm:w-64" />
          </label>
          <label>
            <span className="sr-only">Kategori seçin</span>
            <select value={category} onChange={event => setCategory(event.target.value)} className="w-full border px-4 py-2.5 text-sm">
              <option value="">Tüm kategoriler</option>
              {categories.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
      </div>

      {featured && (
        <section aria-label="En yeni yazı" className="mb-6">
          <p className="mb-2.5 text-sm font-semibold text-blue-800">En yeni yazı</p>
          <PostCard post={featured} featured />
        </section>
      )}

      {articles.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map(post => <PostCard key={post.slug} post={post} />)}
        </div>
      )}

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="font-semibold text-[#10203a]">{isFiltering ? 'Aramanıza uygun yazı bulunamadı.' : 'Henüz yazı yayımlanmadı.'}</p>
          {isFiltering && <button type="button" onClick={() => { setQuery(''); setCategory('') }} className="mt-3 text-sm font-semibold text-blue-800 hover:underline">Filtreleri temizle</button>}
        </div>
      )}
    </div>
  )
}
