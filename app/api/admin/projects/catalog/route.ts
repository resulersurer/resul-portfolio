import { NextRequest, NextResponse } from 'next/server'
import { isAuthenticated } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { productCatalog } from '@/lib/product-catalog'
import { getProductCover } from '@/lib/product-cover'

export async function POST(request: NextRequest) {
  const unauthorized = await isAuthenticated(request)
  if (unauthorized) return unauthorized

  const body = await request.json().catch(() => null)
  const products = body?.id === 'all' ? productCatalog : productCatalog.filter(product => product.id === body?.id)

  if (products.length === 0) {
    return NextResponse.json({ error: 'Katalog ürünü bulunamadı.' }, { status: 400 })
  }

  try {
    const { count } = await prisma.project.createMany({
      data: products.map(({ id, title, category, description, scope }) => ({
        id,
        title,
        category,
        description: `${description} ${scope}`,
        tech: '',
        image: getProductCover(id),
        isActive: false,
        order: productCatalog.findIndex(product => product.id === id),
      })),
      skipDuplicates: true,
    })

    return NextResponse.json({ count }, { status: count > 0 ? 201 : 200 })
  } catch (error) {
    console.error('Katalog taslağı oluşturulamadı:', error)
    return NextResponse.json({ error: 'Taslaklar kaydedilemedi. Tekrar deneyin.' }, { status: 500 })
  }
}
