# `prisma/seed-data/news-posts.ts`

> **Özet:** İki örnek haber ("Saha Ekibi'nin yeni sürümü yayında" ve "Rapor Merkezi kullanıma açıldı"), Türkçe ve İngilizce. Frontend'deki `src/features/posts/mock-data/news-posts.ts`'in kopyası.

## Ne işe yarar?
Haberler blog yazılarıyla aynı tabloya (`Post`) `type: "NEWS"` olarak yazılır. Haberlerin yazarı kişi değil şirkettir.

## Kod üzerinden açıklama
```ts
const COMPANY_NAME = "Şirket Adı";
```
Frontend yazar olarak `siteConfig.name`'i kullanıyor (marka bilgisi tek dosyada: `src/config/site.ts`). Backend'de böyle bir dosya yok; ad burada sabit. Şirketin adı belli olunca iki yer birlikte değişmeli. Phase 7'den sonra yazar bilgisi yalnızca veritabanından gelecek.

## Kullanılan kavramlar
- **Seed data:** Örnek içerik.
- **Single Table Inheritance:** Haber ve blog aynı tabloda, `type` ile ayrılır.

## Bağlantılı dosyalar
- `posts.ts`: bütün yazıları birleştirir
- `my-website-frontend/src/features/posts/mock-data/news-posts.ts`: aslı
- `my-website-frontend/src/config/site.ts`: şirket adının frontend'deki yeri
