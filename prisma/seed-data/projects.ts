import type { Project } from "./types.js";

// Sample projects, copied from the frontend (src/features/projects/mock-data.ts).
// Only seedDatabase.ts reads this file.
export const SAMPLE_PROJECTS: Project[] = [
  {
    id: "task-tracker",
    year: 2026,
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Prisma"],
    isFeatured: true,
    order: 1,
    visual: "dashboard",
    translations: {
      tr: {
        slug: "gorev-takibi",
        title: "Görev Takibi",
        category: "Web uygulaması",
        headline: "Ekiplerin bütün işi tek ekranda.",
        summary:
          "Ekiplerin görevlerini, önceliklerini ve sorumlularını tek ekranda yöneten platform.",
        platform: "Web",
        role: "Ürün tasarımı, geliştirme, bakım",
        problem:
          "Görevler e-posta, mesaj ve tablolar arasında dağılmıştı. Kimin neyle uğraştığını görmek için toplantı yapmak gerekiyordu.",
        solution:
          "Bütün işleri tek listede toplayan, önceliğe ve sorumluya göre süzülebilen bir pano tasarladık. Durum değişiklikleri anında herkese yansıyor.",
        result:
          "Haftalık durum toplantıları kalktı. Ekipler, işin nerede takıldığını rapor beklemeden görüyor.",
        metrics: [
          { value: 40, format: "percent", label: "daha az toplantı süresi" },
          { value: 3, format: "multiplier", label: "daha hızlı teslim" },
          { value: 1200, label: "günlük aktif kullanıcı" },
        ],
      },
      en: {
        slug: "task-tracker",
        title: "Task Tracker",
        category: "Web application",
        headline: "All of a team's work on one screen.",
        summary: "A platform that brings a team's tasks, priorities and owners onto one screen.",
        platform: "Web",
        role: "Product design, development, maintenance",
        problem:
          "Tasks were scattered across email, chat and spreadsheets. Finding out who was working on what took a meeting.",
        solution:
          "We designed a board that gathers all work in one list, filtered by priority and owner. Every status change reaches everyone instantly.",
        result:
          "Weekly status meetings are gone. Teams see where work is stuck without waiting for a report.",
        metrics: [
          { value: 40, format: "percent", label: "less time in meetings" },
          { value: 3, format: "multiplier", label: "faster delivery" },
          { value: 1200, label: "daily active users" },
        ],
      },
    },
  },
  {
    id: "field-crew",
    year: 2025,
    technologies: ["React Native", "TypeScript", "SQLite", "Node.js"],
    isFeatured: true,
    order: 2,
    visual: "grid",
    translations: {
      tr: {
        slug: "saha-ekibi",
        title: "Saha Ekibi",
        category: "Mobil uygulama",
        headline: "İnternet yokken de çalışan saha uygulaması.",
        summary:
          "Sahadaki ekipler için çevrimdışı çalışan, bağlantı gelince eşitlenen mobil uygulama.",
        platform: "iOS ve Android",
        role: "Mobil geliştirme, eşitleme altyapısı",
        problem:
          "Saha ekipleri bağlantının zayıf olduğu yerlerde çalışıyor, formları kâğıda yazıp ofiste yeniden giriyordu.",
        solution:
          "Bütün verileri cihazda tutan, bağlantı gelince sessizce eşitleyen bir uygulama geliştirdik. Çakışan kayıtlar otomatik birleştiriliyor.",
        result: "Kâğıt formlar tamamen kalktı; veriler aynı gün merkeze ulaşıyor.",
        metrics: [
          { value: 100, format: "percent", label: "çevrimdışı kullanılabilirlik" },
          { value: 6, label: "saatten kısa veri gecikmesi" },
          { value: 350, label: "sahadaki kullanıcı" },
        ],
      },
      en: {
        slug: "field-crew",
        title: "Field Crew",
        category: "Mobile app",
        headline: "A field app that keeps working offline.",
        summary:
          "A mobile app for field teams that works offline and syncs once a connection returns.",
        platform: "iOS and Android",
        role: "Mobile development, sync engine",
        problem:
          "Field teams worked where the signal was weak, wrote forms on paper and typed them in again at the office.",
        solution:
          "We built an app that keeps all data on the device and syncs quietly when a connection returns. Conflicting records are merged automatically.",
        result: "Paper forms are gone; data reaches the office the same day.",
        metrics: [
          { value: 100, format: "percent", label: "offline availability" },
          { value: 6, label: "hours of data delay at most" },
          { value: 350, label: "users in the field" },
        ],
      },
    },
  },
  {
    id: "deploy-tool",
    year: 2025,
    technologies: ["Go", "Docker", "GitHub Actions"],
    isFeatured: true,
    order: 3,
    visual: "code",
    translations: {
      tr: {
        slug: "dagitim-araci",
        title: "Dağıtım Aracı",
        category: "Geliştirici aracı",
        headline: "Tek komutla canlıya.",
        summary: "Test, derleme ve yayın adımlarını tek komutta toplayan komut satırı aracı.",
        platform: "macOS, Linux, Windows",
        role: "Araç geliştirme, belgeler",
        problem:
          "Her yayın on iki elle yapılan adımdan oluşuyordu. Adımlardan biri unutulunca canlı ortam bozuluyordu.",
        solution:
          "Bütün adımları sırayla çalıştıran, bir adım başarısız olunca duran ve geri alınabilen bir komut yazdık.",
        result: "Yayınlar dakikalar içinde ve aynı şekilde tamamlanıyor; geri alma tek komut.",
        metrics: [
          { value: 12, label: "elle yapılan adım yerine tek komut" },
          { value: 85, format: "percent", label: "daha kısa yayın süresi" },
          { value: 0, label: "unutulan adım" },
        ],
      },
      en: {
        slug: "deploy-tool",
        title: "Deploy Tool",
        category: "Developer tool",
        headline: "One command to production.",
        summary:
          "A command-line tool that runs testing, building and releasing as a single command.",
        platform: "macOS, Linux, Windows",
        role: "Tool development, documentation",
        problem: "Every release took twelve manual steps. Forgetting one of them broke production.",
        solution:
          "We wrote one command that runs every step in order, stops when a step fails and can be rolled back.",
        result: "Releases finish in minutes, the same way every time; rolling back is one command.",
        metrics: [
          { value: 12, label: "manual steps replaced by one command" },
          { value: 85, format: "percent", label: "shorter release time" },
          { value: 0, label: "forgotten steps" },
        ],
      },
    },
  },
  {
    id: "report-hub",
    year: 2024,
    technologies: ["Next.js", "Node.js", "PostgreSQL", "Redis"],
    isFeatured: false,
    order: 4,
    visual: "chart",
    translations: {
      tr: {
        slug: "rapor-merkezi",
        title: "Rapor Merkezi",
        category: "Veri platformu",
        headline: "Kararlar tek bir rakam tablosundan.",
        summary: "Farklı sistemlerden gelen verileri tek panoda birleştiren raporlama platformu.",
        platform: "Web",
        role: "Veri modeli, arayüz, altyapı",
        problem:
          "Yöneticiler aylık raporları dört farklı sistemden elle derliyordu; rakamlar birbirini tutmuyordu.",
        solution:
          "Kaynakları her gece birleştiren bir veri hattı ve isteğe göre süzülebilen bir pano kurduk.",
        result: "Raporlar her sabah hazır; herkes aynı rakama bakıyor.",
        metrics: [
          { value: 4, label: "sistem tek panoda" },
          { value: 20, label: "saat aylık kazanç" },
          { value: 99.9, format: "percent", decimals: 1, label: "veri doğruluğu" },
        ],
      },
      en: {
        slug: "report-hub",
        title: "Report Hub",
        category: "Data platform",
        headline: "Decisions from one set of numbers.",
        summary: "A reporting platform that brings data from different systems onto one dashboard.",
        platform: "Web",
        role: "Data model, interface, infrastructure",
        problem:
          "Managers compiled monthly reports by hand from four different systems, and the numbers never matched.",
        solution:
          "We built a pipeline that merges the sources every night and a dashboard that filters on demand.",
        result: "Reports are ready every morning; everyone looks at the same number.",
        metrics: [
          { value: 4, label: "systems on one dashboard" },
          { value: 20, label: "hours saved every month" },
          { value: 99.9, format: "percent", decimals: 1, label: "data accuracy" },
        ],
      },
    },
  },
];
