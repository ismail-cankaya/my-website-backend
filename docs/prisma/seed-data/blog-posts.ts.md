# `prisma/seed-data/blog-posts.ts`

> **Özet:** İki uzun örnek blog yazısı ("Monolitten servislere geçişte öğrendiklerimiz" ve "PostgreSQL'de sorgu performansını ölçmek"), Türkçe ve İngilizce. Frontend'deki `src/features/posts/mock-data/blog-posts.ts`'in kopyası.

## Ne işe yarar?
`posts.ts` bu yazıları diğerleriyle birleştirir, `seedDatabase.ts` veritabanına yazar. Yazılar, yazı sayfasının bütün gövde öğelerini (başlık, liste, alıntı, kod bloğu, not kutusu, görsel) kullanır; böylece Phase 7'de sayfanın her parçası gerçek veriyle denenebilir.

## Nasıl okunur?
```ts
body: doc(
  paragraph("...", inlineCode("prisma"), " ..."),
  heading("Neden?"),
  codeBlock(N_PLUS_ONE_CODE_TR),
),
```
Gövde `builders.ts`'teki kurucularla yazılmış Tiptap JSON'udur. Uzun kod örnekleri dosyanın başında sabit olarak durur (`N_PLUS_ONE_CODE_EN` gibi); gövde okunur kalır.

## Kullanılan kavramlar
- **Seed data:** Örnek içerik.
- **Tiptap JSON:** Zengin metnin, düğümlerden oluşan bir ağaç olarak saklanması.

## Bağlantılı dosyalar
- `builders.ts`: gövde kurucuları
- `posts.ts`: bütün yazıları birleştirir
- `my-website-frontend/src/features/posts/mock-data/blog-posts.ts`: aslı

## Dikkat
- Frontend'den kopyalanırken yalnızca içe aktarma satırları, açıklama satırı ve liste adı (`SAMPLE_BLOG_POSTS`) değişti; içerik birebir aynı.
