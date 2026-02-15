
import { Language } from './types';

export const COLORS = {
  fireRed: '#CE2029',
  vibrantOrange: '#FF8C00',
  darkBg: '#0f172a',
  cardBg: '#ffffff'
};

export const BRANDS = [
  { name: 'Trendyol', logo: 'https://cdn.dsmcdn.com/sfint/production/trendyol-logo-tr-1666601443573.png' },
  { name: 'Getir', logo: 'https://getir.com/static/images/getir-logo.svg' },
  { name: 'Torku', logo: 'https://www.torku.com.tr/Content/images/logo.png' }, 
  { name: 'Turkcell', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/05/Turkcell_logo.svg/1200px-Turkcell_logo.svg.png' },
  { name: 'Tümosan', logo: 'https://www.tumosan.com.tr/assets/images/logo.png' }, 
  { name: 'Yapı Kredi', logo: 'https://www.yapikredi.com.tr/yapi_kredi_logo.png' },
  { name: 'Selva', logo: 'https://www.selva.com.tr/assets/images/logo.png' }, 
  { name: 'Dream Games', logo: 'https://dreamgames.com/static/images/dream-games-logo.svg' },
  { name: 'Konya Çimento', logo: 'https://www.konyacimento.com.tr/images/logo.png' }, 
  { name: 'Eczacıbaşı', logo: 'https://www.eczacibasi.com.tr/assets/images/logo-dark.png' }
];

export const FOOTER_MODAL_CONTENT = {
  [Language.TR]: {
    privacy: {
      title: "GİZLİLİK VE VERİ GÜVENLİĞİ",
      text: "CVCARIER olarak, kişisel verilerinizin güvenliği en büyük önceliğimizdir. 6698 sayılı KVKK kapsamında, verileriniz yalnızca onay verdiğiniz 4.450 elit iş ortağımızla paylaşılmaktadır. Verileriniz uçtan uca şifrelenmiş sunucularımızda saklanır ve hiçbir üçüncü taraf reklam ajansıyla paylaşılmaz. CV analiz sürecinde kullanılan AI modelleri, verilerinizi öğrenme amacıyla anonimleştirmeden kullanmaz."
    },
    corporate: {
      title: "KURUMSAL YAPI",
      text: "CVCARIER, 2023 yılında global İK standartlarını yapay zeka ile birleştirmek amacıyla kurulmuş bir teknoloji ekosistemidir. Bugün, Türkiye'nin en büyük 4.450 firmasıyla doğrudan entegrasyona sahip tek dijital yetenek platformuyuz. Amacımız, geleneksel iş arama süreçlerini ortadan kaldırarak adaylar ile doğru pozisyonları saniyeler içinde eşleştirmektir."
    },
    ethics: {
      title: "ETİK İLKELERİMİZ",
      text: "İşe alım süreçlerinde %100 tarafsızlık ve liyakat ilkesini benimsiyoruz. Yapay zeka algoritmalarımız; cinsiyet, din, dil veya ırk ayrımı gözetmeksizin sadece yetkinlik, deneyim ve potansiyel üzerinden puanlama yapar. Elit Havuz sistemimizdeki dinamik 1.000 kuralı, sistemin manipüle edilmesini engeller ve her zaman en aktif adayların görünür olmasını sağlar."
    },
    legal: {
      title: "YASAL BİLGİLENDİRME",
      text: "Bu platform üzerinden sunulan hizmetler CVCARIER HUB bünyesinde yasal koruma altındadır. Kullanıcılar, oluşturdukları içeriğin doğruluğundan sorumludur. Sistemimiz tarafından yapılan AI puanlaması bir tavsiye niteliğindedir; nihai karar verici her zaman partner firmanın İK departmanıdır. Ödeme işlemleri 256-bit SSL korumalı Shopier altyapısı ile gerçekleştirilmektedir."
    },
    firmList: {
      title: "ELİT FİRMA LİSTESİ",
      text: "Ağımızda bulunan 4.450 firma arasında; Trendyol, Getir, Torku, Turkcell, Tümosan, Yapı Kredi, Eczacıbaşı ve Dream Games gibi devlerin yanı sıra Türkiye'nin en stratejik 45+ sektöründen lider kurumlar bulunmaktadır. Her gün ortalama 3 yeni kurumsal partner ağımıza dahil olmaktadır."
    },
    stats: {
      title: "DETAYLI İSTATİSTİKLER",
      text: "Güncel Başarı Verileri:\n\n• Toplam Kayıtlı Firma: 4.450\n• Aktif Sektör Sayısı: 45+\n• Aylık Ortalama Yerleştirme: 342 Kişi\n• CV Başarı Oranı (ATS Geçişi): %100\n• Ortalama Mülakat Çağrı Hızı: 4.2 Gün\n• Aktif Bekleme Listesi: 12.400+ Aday"
    }
  },
  [Language.EN]: {
    privacy: {
      title: "PRIVACY & DATA SECURITY",
      text: "At CVCARIER, the security of your personal data is our top priority. Under GDPR/KVKK, your data is shared only with our 4,450 elite business partners you've consented to. Your data is stored on end-to-end encrypted servers and never shared with third-party advertising agencies."
    },
    corporate: {
      title: "CORPORATE STRUCTURE",
      text: "CVCARIER was established in 2023 to combine global HR standards with AI. Today, we are the only digital talent platform with direct integration into Turkey's largest 4,450 firms. Our goal is to eliminate traditional job search hurdles."
    },
    ethics: {
      title: "ETHICAL PRINCIPLES",
      text: "We embrace 100% impartiality and meritocracy in recruitment. Our AI algorithms score only based on competence and potential, regardless of gender, religion, or race. Our dynamic 1,000 rule prevents system manipulation."
    },
    legal: {
      title: "LEGAL NOTICE",
      text: "Services provided through this platform are legally protected under CVCARIER HUB. Users are responsible for the accuracy of their content. AI scores are recommendations; the final decision belongs to the partner firm's HR department."
    },
    firmList: {
      title: "ELITE FIRM LIST",
      text: "Our network of 4,450 firms includes giants like Trendyol, Getir, Torku, Turkcell, and Eczacıbaşı. These leaders span over 45+ strategic sectors. On average, 3 new corporate partners join our network every day."
    },
    stats: {
      title: "DETAILED STATISTICS",
      text: "Latest Success Data:\n\n• Total Registered Firms: 4,450\n• Active Sectors: 45+\n• Monthly Average Placements: 342\n• ATS Pass Rate: 100%\n• Average Interview Call Speed: 4.2 Days"
    }
  }
};

export const TRANSLATIONS = {
  [Language.TR]: {
    nav: { login: 'GİRİŞ YAP', cta: 'HEMEN BAŞLA', lang: 'ENGLISH', elite: 'ELİT OTORİTE' },
    hero: {
      titleStart: 'KARİYERİNİZİ', titleHighlight: 'YAPAY ZEKA', titleEnd: 'İLE ŞEKİLLENDİRİN',
      subtitle: '4.450 elit firma ile bağlantıda kalın. Dinamik 1.000 kişilik özel havuzumuzda yerinizi alarak fark yaratın.',
      urgency: 'DİNAMİK HAVUZ: HER YERLEŞİMDEN SONRA SİSTEM KENDİNİ 1.000 KİŞİYE TAMAMLAR.',
      referralNote: 'SİSTEM ARTIK TÜM YETENEKLERE AÇIK: ANALİZ EDİN VE YERLEŞİN.',
      trustMessage: 'İŞ ARIYORSANIZ VE YETENEKLERİNİZE GÜVENİRYORSANIZ, ŞU AN TAM OLARAK DOĞRU YERDESİNİZ.'
    },
    ai: {
      header: 'DİJİTAL İK ASİSTANI', placeholder: 'Sorunuzu buraya yazın...',
      greeting: 'Merhaba! Ben dijital İK direktörünüzüm. Dinamik 1.000 kişilik havuzumuzda şu an yerleşimler sürüyor. Sistemin nasıl çalıştığını veya firmalarımızı sorabilirsin.'
    },
    brands: { title: 'GÜVEN VEREN İŞ ORTAKLARIMIZ', subtitle: '4.450+ DEV MARKA SİZİ BEKLİYOR' },
    whyUs: {
      title: 'NEDEN BİZİ SEÇMELİSİNİZ?',
      items: [
        { title: 'ATS UYUMLU SİSTEM', desc: 'CV\'leriniz, 4.450 firmanın kullandığı otomatik tarama sistemlerinden %100 geçecek şekilde optimize edilir.' },
        { title: 'MODERN TASARIMLAR', desc: 'Klasik ve sıkıcı formatlardan uzak, İK uzmanlarının dikkatini çeken dinamik düzenler.' },
        { title: 'HIZ VE KOLAYLIK', desc: 'LinkedIn entegrasyonu ile dakikalar içinde profilinizi profesyonel bir portfolyoya dönüştürün.' }
      ]
    },
    howItWorks: {
      title: 'SİSTEM NASIL ÇALIŞIR?',
      steps: [
        { title: 'Kapsamlı Profil Analizi', desc: 'Bilgilerinizi sisteme aktarın (LinkedIn veya Manuel). AI asistanımız eksiklerinizi ve güçlü yanlarınızı anında tespit eder.' },
        { title: 'Stratejik AI Skorlama', desc: 'CV\'niz global İK metriklerine göre puanlanır. 70 puan ve üzeri alan adaylar Elit Havuz\'a dahil olma hakkı kazanır.' },
        { title: 'Otomatik Havuz Dağıtımı', desc: 'Onaylanan profiliniz, yetkinliklerinize en uygun sektördeki 4.450 dev markanın İK havuzuna otomatik olarak dağıtılır.' }
      ]
    },
    stats: {
      header: 'RAKAMLARLA BAŞARIMIZ', subheader: 'OTORİTE & ETKİ', 
      companies: '4.450', companiesLabel: 'Kayıtlı Firma (TR)',
      sent: '128.400+', sentLabel: 'Gönderilen CV', 
      rate: '%82', rateLabel: 'Mülakat Çağrısı', 
      sectors: '45+', sectorsLabel: 'Aktif Sektör', 
      slots: '842', slotsLabel: 'Kalan Kontenjan'
    },
    form: {
      header: 'SİSTEME GİRİŞ VE ANALİZ', name: 'Ad Soyad', phone: 'GSM No', email: 'E-posta',
      refName: 'Referans Ad Soyad', refPhone: 'Referans GSM No', analyze: 'ANALİZ ET VE KATIL', buy: 'HAVUZA DAHİL EDİLDİNİZ',
      requirement: 'Sistem yetkinliklerinizi analiz ederek size en uygun firmaları listeler.', strict: 'ANALİZ MERKEZİ'
    },
    wizard: {
      langQ: 'CV\'nizi hangi dilde dolduracaksınız?',
      purposeQ: 'CV doldurmaktaki amacınız nedir?',
      personalQ: 'Kişisel Bilgiler', summaryQ: 'Özet Bilgi', eduQ: 'Eğitim Bilgileri',
      expQ: 'İş Deneyimi', skillsQ: 'Yetkinlikler & Sertifikalar', otherQ: 'Projeler & Hobiler', accountQ: 'Hesap Ayarları',
      next: 'DEVAM ET', back: 'GERİ', add: 'YENİ EKLE',
      investor: 'Yatırımcı arıyorsanız sistemimizin destek olmasını ister misiniz?',
      finish: 'ÖNİZLEME VE KAYDET',
      kvkk: 'KVKK metnini okudum, verilerimin 4.450 firma ile paylaşılmasını onaylıyorum.',
      success: 'CV Kalite Puanı',
      photoBtn: 'Fotoğraf Yükle',
      purposes: { job: 'İş Arıyorum', intern: 'Staj Arıyorum', volunteer: 'Gönüllü Çalışmak İstiyorum' },
      military: { done: 'Yaptım', deferred: 'Tecilli' },
      downloadPDF: 'PDF OLARAK İNDİR',
      backToEdit: 'DÜZENLEMEYE DÖN',
      previewTitle: 'CV ÖNİZLEME'
    },
    pool: {
      title: 'DİNAMİK 1.000 HAVUZU NEDİR?',
      desc: 'Sistemimiz her zaman sadece 1.000 aktif adayı firmalarımıza sunar. Bir aday işe yerleştiği anda, bekleme listesindeki ilk aday otomatik olarak havuza dahil edilerek sayı tekrar 1.000\'e tamamlanır.'
    },
    testimonials: { title: 'BAŞARI HİKAYELERİ', subtitle: 'Mükemmelik standartlarımız ağ katılımcıları tarafından belirlenir.' },
    footer: {
      desc: '4.450 kurumsal ortağımızla profesyonelleri bir araya getiren en büyük AI tabanlı kariyer ekosistemi.',
      platform: 'PLATFORM', corporate: 'KURUMSAL', connect: 'BAĞLANTI', privacy: 'Gizlilik', ethics: 'Etik', legal: 'Yasal',
      firmList: 'Elit Firma Listesi', stats: 'İstatistikler', copyright: '© 2025 CVCARIER HUB.', contact: 'İLETİŞİM',
      contactTitle: 'BİZE ULAŞIN', contactSubmit: 'GÖNDER', contactSuccess: 'Mesajınız başarıyla iletildi!'
    }
  },
  [Language.EN]: {
    nav: { login: 'LOGIN', cta: 'GET STARTED', lang: 'TÜRKÇE', elite: 'ELITE AUTHORITY' },
    hero: {
      titleStart: 'SHAPE YOUR', titleHighlight: 'CAREER', titleEnd: 'WITH INTELLIGENCE',
      subtitle: 'Connect with 4,450 elite firms. Make a difference by taking your place in our dynamic private pool of 1,000.',
      urgency: 'DYNAMIC POOL: SYSTEM AUTOMATICALLY REFILLS TO 1,000 AFTER EVERY PLACEMENT.',
      referralNote: 'SYSTEM OPEN TO ALL TALENTS: ANALYZE AND GET PLACED.',
      trustMessage: 'IF YOU ARE LOOKING FOR A CAREER LEAP AND TRUST YOUR EXPERTISE, YOU ARE EXACTLY IN THE RIGHT PLACE.'
    },
    ai: {
      header: 'DIGITAL HR ASSISTANT', placeholder: 'Type your question here...',
      greeting: 'Hello! I am your digital HR director. Placements are ongoing in our dynamic 1,000-person pool.'
    },
    brands: { title: 'TRUSTED PARTNERS', subtitle: '4,450+ GIANT BRANDS ARE WAITING FOR YOU' },
    whyUs: {
      title: 'WHY CHOOSE US?',
      items: [
        { title: 'ATS COMPLIANT', desc: 'CVs are optimized to pass 100% through the automated systems used by 4,450 firms.' },
        { title: 'MODERN DESIGNS', desc: 'Dynamic layouts that stand out to HR experts, moving away from boring classics.' },
        { title: 'SPEED & EASE', desc: 'Transform your LinkedIn profile into a professional portfolio in minutes.' }
      ]
    },
    howItWorks: {
      title: 'HOW IT WORKS?',
      steps: [
        { title: 'Comprehensive Profile Analysis', desc: 'Import your data. Our AI assistant instantly identifies your gaps and strengths.' },
        { title: 'Strategic AI Scoring', desc: 'Your CV is scored based on global HR metrics. Scores above 70 grant access to the Elite Pool.' },
        { title: 'Automated Pool Distribution', desc: 'Your approved profile is automatically distributed to the HR pools of 4,450 giant brands.' }
      ]
    },
    stats: {
      header: 'OUR SUCCESS IN NUMBERS', subheader: 'AUTHORITY & IMPACT', 
      companies: '4,450', companiesLabel: 'Registered Firms (TR)',
      sent: '128.400+', sentLabel: 'CVs Sent', 
      rate: '%82', rateLabel: 'Interview Rate', 
      sectors: '45+', sectorsLabel: 'Sectors', 
      slots: '842', slotsLabel: 'Slots Remaining'
    },
    form: {
      header: 'SYSTEM ENTRY & ANALYSIS', name: 'Full Name', phone: 'GSM Number', email: 'Email',
      refName: 'Referrer Name', refPhone: 'Referrer GSM', analyze: 'ANALYZE AND JOIN', buy: 'ADDED TO THE POOL',
      requirement: 'The system analyzes your competencies to match you with the best firms.', strict: 'ANALYSIS CENTER'
    },
    wizard: {
      langQ: 'In which language will you fill your CV?',
      purposeQ: 'What is your purpose?',
      personalQ: 'Personal Info', summaryQ: 'Summary', eduQ: 'Education',
      expQ: 'Experience', skillsQ: 'Skills & Certs', otherQ: 'Projects & Hobbies', accountQ: 'Account Settings',
      next: 'CONTINUE', back: 'BACK', add: 'ADD NEW',
      investor: 'Do you want investor support for your project?',
      finish: 'PREVIEW AND SAVE',
      kvkk: 'I accept KVKK terms and consent to data sharing with 4,450 firms.',
      success: 'CV Quality Score',
      photoBtn: 'Upload Photo',
      purposes: { job: 'Looking for Job', intern: 'Internship', volunteer: 'Volunteer Work' },
      military: { done: 'Done', deferred: 'Deferred' },
      downloadPDF: 'DOWNLOAD AS PDF',
      backToEdit: 'BACK TO EDIT',
      previewTitle: 'CV PREVIEW'
    },
    pool: { title: 'WHAT IS THE DYNAMIC 1,000 POOL?', desc: 'System always refills to 1,000 active candidates.' },
    testimonials: { title: 'SUCCESS STORIES', subtitle: 'Excellence standard.' },
    footer: {
      desc: 'AI-based career ecosystem connecting professionals with 4,450 partners.',
      platform: 'PLATFORM', corporate: 'CORPORATE', connect: 'CONNECT', privacy: 'Privacy', ethics: 'Ethics', legal: 'Legal',
      firmList: 'Elite Firm List', stats: 'Stats', copyright: '© 2025 CVCARIER HUB.', contact: 'CONTACT',
      contactTitle: 'CONTACT US', contactSubmit: 'SEND', contactSuccess: 'Your message has been sent successfully!'
    }
  }
};

export const TESTIMONIALS = {
  [Language.TR]: [
    { name: "Ahmet Y.", role: "Yazılım Geliştirici @ Trendyol", text: "Sisteme dahil olduğum hafta 3 farklı global firmadan mülakat teklifi aldım.", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" },
    { name: "Selin K.", role: "Pazarlama Müdürü @ Getir", text: "4.450 firmaya aynı anda ulaşabilmek inanılmaz bir güç.", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop" },
    { name: "M. Emin Ş.", role: "Gıda Mühendisi @ Torku", text: "Konya Şeker bünyesinde kariyerime başlamamda AI analizi çok etkili oldu.", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop" },
    { name: "Merve A.", role: "Proje Yöneticisi @ Yapı Kredi", text: "Dinamik havuz sistemi sayesinde bekleme sürem sadece 4 gün sürdü.", img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop" },
    { name: "Hakan T.", role: "Makine Mühendisi @ Tümosan", text: "Konya'daki üretim devlerine ulaşmak hiç bu kadar hızlı olmamıştı.", img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop" },
    { name: "Zeynep L.", role: "İnsan Kaynakları Uzmanı @ Eczacıbaşı", text: "Artık işe alım süreçlerinde bu platformun adaylarını önceliklendiriyoruz.", img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop" }
  ],
  [Language.EN]: [
    { name: "Ahmet Y.", role: "Software Developer @ Trendyol", text: "I received interview offers within a week.", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" },
    { name: "Selin K.", role: "Marketing Manager @ Getir", text: "Being able to reach 4,450 companies simultaneously is an incredible power.", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop" },
    { name: "M. Emin Ş.", role: "Food Engineer @ Torku", text: "AI analysis was very effective in starting my career at Konya Seker.", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop" },
    { name: "Merve A.", role: "Project Manager @ Yapi Kredi", text: "Thanks to the dynamic pool system, my waiting time was only 4 days.", img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop" },
    { name: "Hakan T.", role: "Mechanical Engineer @ Tümosan", text: "Reaching the production giants in Konya has never been this fast.", img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop" },
    { name: "Zeynep L.", role: "HR Specialist @ Eczacibasi", text: "We now prioritize candidates from this platform in our recruitment processes.", img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop" }
  ]
};
