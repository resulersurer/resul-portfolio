export const catalogReviewedAt = '8 Aralık 2026'

export interface CatalogProduct {
  id: string
  title: string
  category: string
  description: string
  scope: string
  sectors: string
  setupPrice: number
  monthlyPrice: number
  additionalCosts: string
  successMetric: string
  compliance: string
  references: { label: string; url: string }[]
}

export const productCatalog: CatalogProduct[] = [
  {
    id: '4c582ccd-02d6-4f83-a2cd-8ecadc7f7201',
    title: 'AI Voice · Çağrı Karşılama',
    category: 'Sesli yapay zekâ',
    description: 'Gelen çağrılarda işletme bilgilerini paylaşan, randevu talebi alan ve gerektiğinde görüşmeyi ekibe aktaran Türkçe sesli asistan.',
    scope: 'Bir telefon hattı, bir çağrı senaryosu, bir takvim entegrasyonu ve aylık çağrı özeti.',
    sectors: 'Turizm, teknik servis, gayrimenkul ve profesyonel hizmetler',
    setupPrice: 24900,
    monthlyPrice: 7900,
    additionalCosts: 'AI dakikası ve telefon hattı ayrıca kalemlendirilir. Kuruma ait hatla Türkçe görüşme ve temsilciye devir pilotta doğrulanır.',
    successMetric: 'Karşılanan çağrı ve insan temsilciye başarıyla aktarılan çağrı oranı.',
    compliance: 'Gelen çağrıyla sınırlı pilot. Asistan görüşme başında kendini tanıtır. Kayıt kapalı tasarlanır. Ses verisi ve geçici döküm için işleme şartı, aydınlatma ve varsa yurt dışı aktarımı değerlendirilir. Giden tanıtım araması bu paketin kapsamı dışındadır.',
    references: [
      { label: 'Smart Call Center İşletme · 4.990 TL/ay, 500 dk, KDV dahil', url: 'https://www.smartcallcenter.com.tr/' },
      { label: 'DigiAI Bronze · 7.800 TL/ay, 500 dk, listelenen kampanya fiyatı', url: 'https://www.digiai.app/' },
      { label: 'Retell AI · 0,07–0,31 USD/dk, yapılandırmaya bağlı', url: 'https://www.retellai.com/pricing' },
      { label: 'Twilio · Türkiye telefon tarifeleri', url: 'https://www.twilio.com/en-us/voice/pricing/tr' },
    ],
  },
  {
    id: '4c582ccd-02d6-4f83-a2cd-8ecadc7f7202',
    title: 'CRM ve Teklif Takibi',
    category: 'Satış operasyonu',
    description: 'Müşteri taleplerini, satış fırsatlarını, teklifleri ve takip görevlerini tek ekranda toplayan satış sistemi.',
    scope: 'Bir satış hattı, bir teklif şablonu, bir CSV aktarımı ve ekip eğitimi.',
    sectors: 'B2B satış, toptan ticaret, üretim, inşaat ve danışmanlık',
    setupPrice: 34900,
    monthlyPrice: 6900,
    additionalCosts: 'Kullanıcı lisansları, kapsam dışı veri temizliği ve ERP entegrasyonu ayrı kalemdir.',
    successMetric: 'Talebe ilk yanıt süresi, açık teklif sayısı ve tekliften satışa dönüşüm.',
    compliance: 'Satış kayıtlarına rol bazlı erişim verilir. İletişim tercihleri ve ret bildirimleri, kampanyalarda kullanılmadan önce kontrol edilir.',
    references: [
      { label: 'Pipedrive Lite · 14 EUR/kullanıcı/ay, yıllık faturalama', url: 'https://www.pipedrive.com/en/pricing' },
    ],
  },
  {
    id: '4c582ccd-02d6-4f83-a2cd-8ecadc7f7203',
    title: 'İş Akışı ve Onay Otomasyonu',
    category: 'Süreç otomasyonu',
    description: 'Satın alma, iş emri veya iç talep süreçlerinde onayları, hatırlatmaları ve işlem geçmişini takip eden sistem.',
    scope: 'Bir onay akışı, üç rol, bir bağlantı ve süreç sahipleri için kullanım eğitimi.',
    sectors: 'Üretim, lojistik, perakende, eğitim ve profesyonel hizmetler',
    setupPrice: 44900,
    monthlyPrice: 8900,
    additionalCosts: 'Otomasyon lisansları, premium bağlayıcılar ve ek akışlar ayrı kalemdir.',
    successMetric: 'Ortalama onay süresi ve süresi aşılan talepler.',
    compliance: 'Onay yetkileri ve değişiklik kayıtları tanımlanır. Finansal işlem ve ödeme onayı yetkili personelde kalır.',
    references: [
      { label: 'Power Automate Premium · 15 USD/kullanıcı/ay, yıllık ödeme', url: 'https://www.microsoft.com/en-us/power-platform/products/power-automate/pricing' },
      { label: 'Logo Flow · Türkiye tavsiye edilen fiyat listesi', url: 'https://cdn.logo.com.tr/files/logocomtr/Uploads/Documents/is-akis-yonetimi-fiyat-listesi.pdf' },
    ],
  },
  {
    id: '4c582ccd-02d6-4f83-a2cd-8ecadc7f7204',
    title: 'Destek Masası ve Bilgi Asistanı',
    category: 'Müşteri hizmetleri',
    description: 'Destek taleplerini sınıflandıran, onaylı bilgi tabanından yanıt taslağı hazırlayan ve talepleri doğru ekibe ileten sistem.',
    scope: 'Bir e-posta kuyruğu, bir bilgi tabanı, öncelik kuralları ve temsilci devri.',
    sectors: 'E-ticaret, yazılım, teknik servis, eğitim ve kurumsal iç destek',
    setupPrice: 29900,
    monthlyPrice: 6900,
    additionalCosts: 'Temsilci lisansları, ek kanallar ve model kullanımı ayrı kalemdir.',
    successMetric: 'İlk yanıt süresi, kapanan talepler ve insan temsilciye aktarılan talepler.',
    compliance: 'Asistan onaylı kaynaklarla sınırlandırılır. Hassas talepler ve taahhüt içeren yanıtlar personele yönlendirilir.',
    references: [
      { label: 'Freshdesk · 19 USD/temsilci/ay, yıllık faturalama', url: 'https://www.freshworks.com/freshdesk/pricing/' },
    ],
  },
  {
    id: '4c582ccd-02d6-4f83-a2cd-8ecadc7f7205',
    title: 'Yönetim Raporları ve KPI Paneli',
    category: 'İş zekâsı',
    description: 'Satış, stok ve hizmet performansını düzenli raporlara dönüştüren yönetim paneli.',
    scope: 'İki veri kaynağı, bir gösterge paneli, günlük yenileme ve ekip eğitimi.',
    sectors: 'Dağıtım, perakende, üretim, turizm ve çok şubeli işletmeler',
    setupPrice: 39900,
    monthlyPrice: 7900,
    additionalCosts: 'BI lisansları, veri ambarı, üçüncü taraf bağlantıları ve ek raporlar ayrı kalemdir.',
    successMetric: 'Rapor hazırlama süresi ve veri yenileme başarısı.',
    compliance: 'Görünürlük departman bazında sınırlandırılır. Yönetim raporlarında mümkün olduğunda toplulaştırılmış veri kullanılır.',
    references: [
      { label: 'Power BI Pro · 14 USD/kullanıcı/ay, yıllık ödeme', url: 'https://www.microsoft.com/en-us/microsoft-fabric/features/power-bi/pricing' },
    ],
  },
  {
    id: '4c582ccd-02d6-4f83-a2cd-8ecadc7f7206',
    title: 'Randevu ve Rezervasyon Portalı',
    category: 'Müşteri operasyonu',
    description: 'Müşterilerin uygun saatleri görüp rezervasyon yapabildiği ve ekibin takvimi tek yerden yönetebildiği portal.',
    scope: 'Bir işletme, bir takım takvimi, rezervasyon sayfası ve e-posta bildirimi.',
    sectors: 'Konaklama, eğitim, teknik servis, danışmanlık ve kişisel bakım',
    setupPrice: 24900,
    monthlyPrice: 4900,
    additionalCosts: 'Takvim lisansı, SMS, ek şubeler ve ödeme entegrasyonu ayrı kalemdir.',
    successMetric: 'Tamamlanan rezervasyon oranı, iptaller ve gelmeme oranı.',
    compliance: 'Randevu için gerekli bilgilerle sınırlı veri alınır. Sağlık verisi işleme ve hasta kayıt sistemleri standart paketin kapsamı dışındadır.',
    references: [
      { label: 'Cal.com Teams · 12 USD/kullanıcı/ay, yıllık fiyat', url: 'https://site.cal.com/pricing' },
    ],
  },
]
