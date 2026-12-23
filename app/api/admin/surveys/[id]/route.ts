import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAuthenticated } from '@/lib/auth'
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) { const error = await isAuthenticated(request); if (error) return error; const body = await request.json(); const survey = await prisma.satisfactionSurvey.update({ where: { id: params.id }, data: { isPublished: Boolean(body.isPublished) } }); return NextResponse.json({ survey }) }
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) { const error = await isAuthenticated(request); if (error) return error; await prisma.satisfactionSurvey.delete({ where: { id: params.id } }); return NextResponse.json({ ok: true }) }
