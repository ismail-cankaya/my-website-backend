import type { ProjectDraftContent } from "../../src/modules/projects/projects.draft.schema.js";

// The owner's real projects, taken from their public repositories. Only what
// those repositories show is written here: no measured numbers, no live address.

export type SiteProject = {
  // A file in images/, or null: then the page shows the drawing.
  imageFile: string | null;
  content: Omit<ProjectDraftContent, "image">;
};

const NO_LINKS = { repository: "", live: "", download: "" };
const GITHUB = "https://github.com/ismail-cankaya";

const DAVETKART: SiteProject = {
  imageFile: "davetkart.webp",
  content: {
    year: 2026,
    technologies: ["PHP 8.5", "Laravel 13", "PostgreSQL", "React 19", "TypeScript", "Tailwind CSS"],
    isFeatured: true,
    visual: "grid",
    links: { ...NO_LINKS, repository: `${GITHUB}/davetkart-backend-php-laravel` },
    metrics: [],
    translations: {
      tr: {
        slug: "davetkart",
        title: "DavetKart",
        category: "Web uygulaması",
        headline: "Davetiyeyi tasarla, paylaş, yanıtları topla.",
        summary:
          "Düğünden mezuniyete kadar dijital davetiye hazırlanan bir platform. Misafirler paylaşılan bağlantıdan davetiyeyi açıyor, katılım yanıtı ve fotoğraf bırakıyor.",
        platform: "Web",
        role: "Backend geliştirme, frontend’i devralıp sürdürme",
        problem:
          "Basılı davetiyede kimin geleceğini tek tek sormak gerekir. Dijital davetiyede ise tasarım, ödeme, yayın ve misafir yanıtları aynı yerde güvenle işlemelidir.",
        solution:
          "Backend’i PHP ve Laravel ile sıfırdan, modüler bir monolit olarak yazıyorum: hesaplar, davetiyeler, tek seferlik planlar, ödeme, katılım yanıtları ve medya. React ile yazılmış frontend’i devraldım ve geliştirmeyi sürdürüyorum. İki tarafın ortak sözleşmesi otomatik denetleniyor.",
        result:
          "Davetiye tasarlama, yayınlama ve yanıt toplama akışı uçtan uca testlerle doğrulanıyor. Kararlar, fazlar ve denetimler ayrı bir depoda belgeli.",
        imageAlt:
          "DavetKart tasarım stüdyosu: solda tema ve metin ayarları, sağda telefon önizlemesi",
      },
      en: {
        slug: "davetkart",
        title: "DavetKart",
        category: "Web application",
        headline: "Design an invitation, share it, collect the replies.",
        summary:
          "A platform for digital invitations, from weddings to graduations. Guests open the invitation from a shared link, reply whether they will come and leave photos.",
        platform: "Web",
        role: "Backend development, taking over and maintaining the frontend",
        problem:
          "With a printed invitation you have to ask everyone whether they will come. A digital one has to handle design, payment, publishing and guest replies safely in one place.",
        solution:
          "I am writing the backend from scratch with PHP and Laravel as a modular monolith: accounts, invitations, one-time plans, payment, replies and media. I took over the React frontend and keep developing it. The contract between the two sides is checked automatically.",
        result:
          "The path from designing to publishing and collecting replies is verified with end-to-end tests. Decisions, phases and audits are documented in a separate repository.",
        imageAlt:
          "The DavetKart design studio: theme and text settings on the left, a phone preview on the right",
      },
    },
  },
};

const REMOTE_CONTROL: SiteProject = {
  imageFile: "remote-control.webp",
  content: {
    year: 2026,
    technologies: ["Go", "Flutter", "Dart", "Kotlin"],
    isFeatured: true,
    visual: "dashboard",
    links: { ...NO_LINKS, repository: `${GITHUB}/remote-control` },
    metrics: [],
    translations: {
      tr: {
        slug: "remote-control",
        title: "Remote Control",
        category: "Masaüstü ve mobil uygulama",
        headline: "Bilgisayarın telefonunda, telefonun bilgisayarında.",
        summary:
          "Telefondan Windows bilgisayarı, bilgisayardan Android telefonu yöneten kişisel bir uzaktan kontrol sistemi: ekran, dosyalar, işlemler ve güç.",
        platform: "Windows ve Android",
        role: "Tasarım ve geliştirme",
        problem:
          "Kendi cihazlarıma uzaktan erişmek için verilerimi başka bir şirketin sunucusundan geçirmek istemiyordum.",
        solution:
          "Cihazlar birbirine doğrudan, yerel ağdan ya da VPN üzerinden bağlanıyor; arada sunucu yok. Bilgisayarda Go ile yazılmış bir Windows servisi, iki tarafta Flutter uygulamaları, telefonda Kotlin ile yazılmış bir ajan çalışıyor. Cihazlar bir kez QR kod ya da kısa bir kodla eşleştiriliyor.",
        result:
          "Canlı ekran, dosya aktarımı, işlem yönetimi ve güç denetimi tek uygulamada. Mimari kararların her biri gerekçesiyle birlikte depoda kayıtlı.",
        imageAlt:
          "Remote Control masaüstü arayüzü: ekran önizlemesi, sistem durumu, işlemler, dosyalar ve güç düğmeleri",
      },
      en: {
        slug: "remote-control",
        title: "Remote Control",
        category: "Desktop and mobile application",
        headline: "Your computer on your phone, your phone on your computer.",
        summary:
          "A personal remote control system: manage a Windows computer from a phone and an Android phone from a computer. Screen, files, processes and power.",
        platform: "Windows and Android",
        role: "Design and development",
        problem:
          "I did not want to send my data through another company's server just to reach my own devices.",
        solution:
          "The devices connect directly to each other, over the local network or a VPN, with no server in between. A Windows service written in Go runs on the computer, Flutter apps on both sides and an agent written in Kotlin on the phone. Devices are paired once with a QR code or a short code.",
        result:
          "Live screen, file transfer, process management and power control in one application. Every architecture decision is recorded in the repository together with its reasons.",
        imageAlt:
          "The Remote Control desktop interface: screen preview, system status, processes, files and power buttons",
      },
    },
  },
};

const CAR_PRICE_TRACKER: SiteProject = {
  imageFile: null,
  content: {
    year: 2026,
    technologies: ["Python", "FastAPI", "PostgreSQL", "Next.js", "Docker", "Ollama"],
    isFeatured: true,
    visual: "chart",
    links: { ...NO_LINKS, repository: `${GITHUB}/araba-takip-sistemi` },
    metrics: [],
    translations: {
      tr: {
        slug: "araba-fiyat-takip",
        title: "Araba Fiyat Takip",
        category: "Kişisel araç",
        headline: "Bir ilanın pahalı mı, ucuz mu olduğunu bilmek.",
        summary:
          "İkinci el araba ilanlarını kendi ölçütlerime göre izleyen, fiyat geçmişini tutan ve tahmini piyasa değerini hesaplayan kişisel bir sistem.",
        platform: "Web ve Chrome eklentisi",
        role: "Tasarım ve geliştirme",
        problem:
          "Araba ararken aynı siteleri her gün aynı ölçütlerle açmak gerekiyor. Üstelik piyasa değerini bilmeden bir ilanın iyi olup olmadığı anlaşılmıyor.",
        solution:
          "Sistem ilanların fiyat geçmişini tutuyor, benzer araçlardan tahmini bir piyasa değeri ve fırsat puanı çıkarıyor. İlan açıklamalarını bilgisayarda çalışan yerel bir dil modeli okuyor; satıcı adı, telefon ve plaka saklanmıyor. Fiyat değişince Telegram’dan bildirim geliyor.",
        result:
          "Yeni ilanlar, fiyatı düşenler, fiyat grafiği ve yıllık sahip olma maliyeti tek ekranda. Yalnızca kişisel kullanım için; bütün sistem kendi bilgisayarımda çalışıyor.",
        imageAlt: "",
      },
      en: {
        slug: "car-price-tracker",
        title: "Car Price Tracker",
        category: "Personal tool",
        headline: "Knowing whether a listing is expensive or cheap.",
        summary:
          "A personal system that follows used car listings by my own criteria, keeps their price history and estimates their market value.",
        platform: "Web and Chrome extension",
        role: "Design and development",
        problem:
          "Looking for a car means opening the same sites with the same criteria every day. And without knowing the market value you cannot tell whether a listing is any good.",
        solution:
          "The system keeps each listing's price history and derives an estimated market value and an opportunity score from similar cars. A local language model on my computer reads the descriptions; the seller's name, phone number and licence plate are not stored. When a price changes, a Telegram message arrives.",
        result:
          "New listings, price drops, the price chart and the yearly cost of ownership on one screen. For personal use only; the whole system runs on my own computer.",
        imageAlt: "",
      },
    },
  },
};

export const SITE_PROJECTS: SiteProject[] = [DAVETKART, REMOTE_CONTROL, CAR_PRICE_TRACKER];
