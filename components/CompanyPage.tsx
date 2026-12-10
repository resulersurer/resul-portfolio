import type { ReactNode } from 'react'
import Footer from '@/components/Footer'
import Navigation from '@/components/Navigation'

export default function CompanyPage({ title, description, children }: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-[#f8fafc]">
        <header className="bg-[#0b1628] pb-12 pt-28 text-[#f8fafc] sm:pb-16 sm:pt-32">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h1 className="max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[#becce0] sm:text-lg">{description}</p>
          </div>
        </header>
        {children}
      </main>
      <Footer />
    </>
  )
}
