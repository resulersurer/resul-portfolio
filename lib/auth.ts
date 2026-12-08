import { NextRequest, NextResponse } from 'next/server'
import { hasAdminSession } from '@/lib/admin-session'

export async function isAuthenticated(request: NextRequest): Promise<NextResponse | null> {
  const session = request.cookies.get('admin_session')?.value
  
  if (!await hasAdminSession(session)) {
    return NextResponse.json(
      { error: 'Yetkilendirme gerekli' },
      { status: 401 }
    )
  }
  
  return null
}
