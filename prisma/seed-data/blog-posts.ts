import type { Post } from "./types.js";
import {
  bold,
  bulletList,
  callout,
  codeBlock,
  doc,
  figure,
  heading,
  inlineCode,
  italic,
  link,
  orderedList,
  paragraph,
  quote,
} from "./builders.js";

// Sample blog posts, copied from the frontend (src/features/posts/mock-data/blog-posts.ts).

const N_PLUS_ONE_CODE_EN = `// Before: one extra query per project (N+1)
const projects = await prisma.project.findMany();
for (const project of projects) {
  project.owner = await prisma.user.findUnique({
    where: { id: project.ownerId },
  });
}

// After: a single query
const projects = await prisma.project.findMany({
  include: { owner: true },
});`;

const N_PLUS_ONE_CODE_TR = `// Önce: her proje için ayrı sorgu (N+1)
const projects = await prisma.project.findMany();
for (const project of projects) {
  project.owner = await prisma.user.findUnique({
    where: { id: project.ownerId },
  });
}

// Sonra: tek sorgu
const projects = await prisma.project.findMany({
  include: { owner: true },
});`;

const EXPLAIN_CODE = `EXPLAIN ANALYZE
SELECT * FROM posts
WHERE status = 'PUBLISHED'
ORDER BY published_at DESC
LIMIT 12;`;

const monolith: Post = {
  id: "monolith-to-modules",
  type: "blog",
  publishedAt: "2026-12-04",
  cover: "dashboard",
  translations: {
    tr: {
      slug: "monolitten-servislere-gecis",
      title: "Monolitten servislere geçişte öğrendiklerimiz",
      excerpt:
        "Büyüyen bir ürünü yeniden yapılandırırken asıl sorunun mimaride değil, ölçmediğimiz yerlerde olduğunu fark ettik.",
      author: "Mühendislik Ekibi",
      tags: ["Mimari", "PostgreSQL", "Performans"],
      body: doc(
        paragraph(
          "Ürünümüz iki yıl içinde tek bir ekibin rahatça yönettiği bir uygulamadan, dört ekibin aynı anda değiştirdiği bir sisteme dönüştü. Her sürüm daha uzun sürüyor, her hata daha geniş bir alanı etkiliyordu. İlk tepkimiz tanıdıktı: ",
          link("mikroservislere geçelim", "https://martinfowler.com/articles/microservices.html"),
          ".",
        ),
        paragraph(
          "Bu yazıda neden bu kararı vermediğimizi, bunun yerine ne yaptığımızı ve süreçte ölçtüğümüz metrikleri paylaşıyoruz.",
        ),
        heading("Önce ölçmek"),
        paragraph(
          "Mimari bir karar vermeden önce iki hafta boyunca yalnızca ölçüm yaptık. Her isteğin süresini, veritabanı sorgularını ve sürüm süreçlerini kaydettik. Sonuç beklediğimiz gibi değildi.",
        ),
        quote("Yavaşlığın yüzde sekseni mimariden değil, on iki sorgudan geliyordu."),
        paragraph(
          "Sorunlu sorguların çoğu aynı kalıba uyuyordu: bir listeyi çekip her öğe için ayrı bir sorgu daha çalıştırmak. Bu yaygın hataya ",
          inlineCode("N+1"),
          " sorgu problemi deniyor.",
        ),
        codeBlock(N_PLUS_ONE_CODE_TR),
        heading("Servis yerine modül"),
        paragraph(
          "Sorgular düzeldikten sonra asıl ihtiyacımızın ayrı servisler değil, net sınırlar olduğunu gördük. Kodu özelliklere göre modüllere ayırdık ve şu kuralları koyduk:",
        ),
        bulletList(
          "Bir modül başka bir modülün veritabanı katmanına erişemez.",
          "Modüller birbirleriyle yalnızca servis fonksiyonları üzerinden konuşur.",
          "Her modülün kendi testleri vardır ve tek başına çalıştırılabilir.",
        ),
        callout(
          bold("Not:"),
          " Bu yaklaşıma ",
          italic("modüler monolit"),
          " deniyor. Uygulama tek parça olarak yayınlanır ama içi, gerektiğinde ayrı servislere bölünebilecek şekilde düzenlenmiştir.",
        ),
        figure(
          "grid",
          "Yeni yapıda her modül kendi klasöründe: route, controller, service ve repository.",
        ),
        heading("Sonuç"),
        paragraph(
          "Altı hafta sonra ortalama yanıt süresi yüzde altmış düştü, sürüm süresi otuz beş dakikadan dokuz dakikaya indi. En önemlisi, mikroservislerin getireceği işletme yükünü hiç üstlenmeden bu sonuca ulaştık.",
        ),
      ),
    },
    en: {
      slug: "from-monolith-to-modules",
      title: "What we learned moving away from a monolith",
      excerpt:
        "While restructuring a growing product, we found the real problem was not the architecture but the places we never measured.",
      author: "Engineering Team",
      tags: ["Architecture", "PostgreSQL", "Performance"],
      body: doc(
        paragraph(
          "In two years our product grew from an app one team could easily manage into a system four teams changed at the same time. Every release took longer, every bug touched a wider area. Our first reaction was a familiar one: ",
          link(
            "let's move to microservices",
            "https://martinfowler.com/articles/microservices.html",
          ),
          ".",
        ),
        paragraph(
          "In this post we share why we did not make that call, what we did instead and the numbers we measured along the way.",
        ),
        heading("Measure first"),
        paragraph(
          "Before making any architectural decision we spent two weeks only measuring. We recorded the duration of every request, the database queries and the release process. The result was not what we expected.",
        ),
        quote(
          "Eighty percent of the slowness came from twelve queries, not from the architecture.",
        ),
        paragraph(
          "Most of the slow queries followed the same pattern: fetch a list, then run one more query for every item. This common mistake is called the ",
          inlineCode("N+1"),
          " query problem.",
        ),
        codeBlock(N_PLUS_ONE_CODE_EN),
        heading("Modules, not services"),
        paragraph(
          "Once the queries were fixed, we saw that what we needed was clear boundaries, not separate services. We split the code into modules by feature and set these rules:",
        ),
        bulletList(
          "A module cannot reach another module's database layer.",
          "Modules talk to each other only through service functions.",
          "Every module has its own tests and can run on its own.",
        ),
        callout(
          bold("Note:"),
          " This approach is called a ",
          italic("modular monolith"),
          ". The app ships as one piece, but inside it is organised so it can be split into services when needed.",
        ),
        figure(
          "grid",
          "In the new structure every module has its own folder: route, controller, service and repository.",
        ),
        heading("Result"),
        paragraph(
          "Six weeks later the average response time had dropped by sixty percent and releases went from thirty-five minutes to nine. Most importantly, we got there without taking on the operational load microservices bring.",
        ),
      ),
    },
  },
};

const queryPerformance: Post = {
  id: "measuring-postgresql-queries",
  type: "blog",
  publishedAt: "2026-11-19",
  cover: "chart",
  translations: {
    tr: {
      slug: "postgresql-sorgu-performansi",
      title: "PostgreSQL'de sorgu performansını ölçmek",
      excerpt: "EXPLAIN ANALYZE çıktısını okumak ve yavaş sorguları bulmak için pratik bir rehber.",
      author: "Mühendislik Ekibi",
      tags: ["PostgreSQL", "Performans"],
      body: doc(
        paragraph(
          "Yavaş bir sayfanın nedenini tahmin etmek kolaydır; doğru tahmin etmek zordur. PostgreSQL, bir sorgunun nasıl çalıştığını adım adım gösteren bir araçla gelir: ",
          inlineCode("EXPLAIN ANALYZE"),
          ".",
        ),
        codeBlock(EXPLAIN_CODE, "sql"),
        heading("Çıktıda neye bakmalı?"),
        orderedList(
          "Seq Scan: tablonun tamamı okunuyor. Büyük tablolarda genellikle eksik bir indeks demektir.",
          "Gerçek ve tahmini satır sayısı: arada büyük fark varsa istatistikler eskimiştir.",
          "En uzun süren adım: iyileştirme her zaman oradan başlar.",
        ),
        callout(
          bold("İpucu:"),
          " Ölçümü canlıya benzeyen veriyle yapın. Boş bir tabloda her sorgu hızlıdır.",
        ),
        paragraph(
          "Bizim örneğimizde tek bir bileşik indeks sorgu süresini 340 milisaniyeden 4 milisaniyeye indirdi.",
        ),
      ),
    },
    en: {
      slug: "measuring-postgresql-queries",
      title: "Measuring query performance in PostgreSQL",
      excerpt: "A practical guide to reading EXPLAIN ANALYZE output and finding slow queries.",
      author: "Engineering Team",
      tags: ["PostgreSQL", "Performance"],
      body: doc(
        paragraph(
          "Guessing why a page is slow is easy; guessing right is hard. PostgreSQL ships with a tool that shows step by step how a query runs: ",
          inlineCode("EXPLAIN ANALYZE"),
          ".",
        ),
        codeBlock(EXPLAIN_CODE, "sql"),
        heading("What to look for"),
        orderedList(
          "Seq Scan: the whole table is read. On large tables this usually means a missing index.",
          "Actual versus estimated rows: a big gap means the statistics are out of date.",
          "The slowest step: improvement always starts there.",
        ),
        callout(
          bold("Tip:"),
          " Measure with data that looks like production. Every query is fast on an empty table.",
        ),
        paragraph("In our case a single composite index took the query from 340 ms to 4 ms."),
      ),
    },
  },
};

export const SAMPLE_BLOG_POSTS: Post[] = [monolith, queryPerformance];
