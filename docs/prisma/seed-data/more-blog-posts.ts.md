# `prisma/seed-data/more-blog-posts.ts`

> **Özet:** İki kısa örnek blog yazısı ("Tasarım token'ları ile tek kaynaktan stil" ve "Neyi, ne kadar test ediyoruz?"), Türkçe ve İngilizce. Frontend'deki `src/features/posts/mock-data/more-blog-posts.ts`'in kopyası.

## Ne işe yarar?
Frontend'de blog yazıları dosyalar ~250 satırı geçmesin diye ikiye bölünmüştü; backend aynı bölünmeyi korur, böylece iki tarafı karşılaştırmak kolaydır.

## Kullanılan kavramlar
- **Seed data:** Örnek içerik.

## Bağlantılı dosyalar
- `blog-posts.ts`: diğer iki blog yazısı
- `posts.ts`: bütün yazıları birleştirir
- `my-website-frontend/src/features/posts/mock-data/more-blog-posts.ts`: aslı
