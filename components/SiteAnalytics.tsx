'use client'

import { Analytics } from '@vercel/analytics/next'
import { usePathname } from 'next/navigation'

export default function SiteAnalytics() {
  // Survey URLs contain single-use invitation tokens.
  const pathname = usePathname()
  return pathname.startsWith('/anket/') ? null : <Analytics />
}
