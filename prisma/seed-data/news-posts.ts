import type { Post } from "./types.js";
import { bulletList, doc, figure, heading, paragraph } from "./builders.js";

// Sample news posts, copied from the frontend (src/features/posts/mock-data/news-posts.ts).

// The frontend writes siteConfig.name here (src/config/site.ts). Update both
// when the company name is decided.
const COMPANY_NAME = "Şirket Adı";

const fieldCrewRelease: Post = {
  id: "field-crew-new-release",
  type: "news",
  publishedAt: "2026-11-28",
  cover: "grid",
  translations: {
    tr: {
      slug: "saha-ekibi-yeni-surum",
      title: "Saha Ekibi'nin yeni sürümü yayında",
      excerpt: "Çevrimdışı senkronizasyon, yeni arayüz ve yüzde kırk daha hızlı açılış.",
      author: COMPANY_NAME,
      tags: ["Saha Ekibi", "Sürüm"],
      body: doc(
        paragraph(
          "Saha Ekibi uygulamasının 3.0 sürümü bugün itibarıyla bütün kullanıcılara açıldı. Bu sürümde saha çalışanlarının en çok istediği özelliğe odaklandık: internet olmadan da sorunsuz çalışmak.",
        ),
        heading("Neler yeni?"),
        bulletList(
          "Çevrimdışı senkronizasyon: bağlantı geldiğinde değişiklikler kendiliğinden gönderilir.",
          "Yeni görev ekranı: bir işin bütün adımları tek bakışta.",
          "Uygulama yüzde kırk daha hızlı açılıyor.",
        ),
        figure("grid", "Yeni görev ekranı: bugünün işleri, durumları ve konumları."),
        paragraph("Güncelleme uygulama mağazalarından ücretsiz olarak indirilebilir."),
      ),
    },
    en: {
      slug: "field-crew-new-release",
      title: "The new Field Crew release is live",
      excerpt: "Offline sync, a new interface and a forty percent faster start.",
      author: COMPANY_NAME,
      tags: ["Field Crew", "Release"],
      body: doc(
        paragraph(
          "Version 3.0 of the Field Crew app is available to every user from today. This release focuses on what field workers asked for most: working smoothly without a connection.",
        ),
        heading("What's new"),
        bulletList(
          "Offline sync: changes are sent on their own once the connection is back.",
          "A new task screen: every step of a job at a glance.",
          "The app starts forty percent faster.",
        ),
        figure("grid", "The new task screen: today's jobs, their status and location."),
        paragraph("The update is free to download from the app stores."),
      ),
    },
  },
};

const reportHubLaunch: Post = {
  id: "report-hub-launch",
  type: "news",
  publishedAt: "2026-10-15",
  cover: "chart",
  translations: {
    tr: {
      slug: "rapor-merkezi-yayinda",
      title: "Rapor Merkezi kullanıma açıldı",
      excerpt: "Dağınık tablolar yerine her sabah hazır olan tek bir rapor ekranı.",
      author: COMPANY_NAME,
      tags: ["Rapor Merkezi", "Lansman"],
      body: doc(
        paragraph(
          "Yeni ürünümüz Rapor Merkezi, ekiplerin farklı kaynaklardan topladığı verileri tek bir ekranda birleştiriyor. Raporlar her sabah otomatik olarak hazırlanıyor.",
        ),
        paragraph(
          "İlk üç ayda pilot olarak çalışan iki ekip, haftalık rapor hazırlığına harcadıkları süreyi yarıya indirdi.",
        ),
      ),
    },
    en: {
      slug: "report-hub-launch",
      title: "Report Hub is now available",
      excerpt: "One report screen ready every morning, instead of scattered spreadsheets.",
      author: COMPANY_NAME,
      tags: ["Report Hub", "Launch"],
      body: doc(
        paragraph(
          "Our new product Report Hub brings the data teams collect from different sources onto one screen. Reports are prepared automatically every morning.",
        ),
        paragraph(
          "The two teams that piloted it for three months cut the time spent on weekly reports in half.",
        ),
      ),
    },
  },
};

export const SAMPLE_NEWS_POSTS: Post[] = [fieldCrewRelease, reportHubLaunch];
