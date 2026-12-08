export const sharedCatalogCover = '/images/enterprise-technology.webp'

const catalogCovers = new Map([
  ['4c582ccd-02d6-4f83-a2cd-8ecadc7f7201', '/images/products/ai-voice.webp'],
  ['4c582ccd-02d6-4f83-a2cd-8ecadc7f7202', '/images/products/crm-teklif.webp'],
  ['4c582ccd-02d6-4f83-a2cd-8ecadc7f7203', '/images/products/is-akisi.webp'],
  ['4c582ccd-02d6-4f83-a2cd-8ecadc7f7204', '/images/products/destek-masasi.webp'],
  ['4c582ccd-02d6-4f83-a2cd-8ecadc7f7205', '/images/products/kpi-paneli.webp'],
  ['4c582ccd-02d6-4f83-a2cd-8ecadc7f7206', '/images/products/randevu-portali.webp'],
])

export function getProductCover(id: string, image?: string) {
  if (image && image !== sharedCatalogCover) return image
  return catalogCovers.get(id) ?? (image || sharedCatalogCover)
}
