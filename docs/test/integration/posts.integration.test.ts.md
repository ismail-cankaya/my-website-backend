# `test/integration/posts.integration.test.ts`

> **Özet:** Yazılar uçlarının gerçek test veritabanıyla testleri: sıralama, tür süzgeci, sayfalama, aynı günlü yazıların sırası, hatalı sayfa parametreleri, slug ile tek yazı, taslağın ve yarım çevirili yazının gizlenmesi.

## Nasıl çalışır? (adım adım)
1. `beforeAll`: veritabanı boşaltılır, örnek içerik yazılır (4 blog, 2 haber). Üstüne aynı gün yayınlanmış iki blog yazısı, bir taslak ve yalnızca Türkçesi olan yayında bir yazı (`yarim-tr`) eklenir.
2. Yayında 8 yazı vardır; taslak ve yarım çevirili yazı hiçbir yanıtta görünmemelidir. Yarım yazı dil değiştirmeyi bozacağı için gizlenir (Phase 5a kuralı; projelerde aynı test vardı, Phase 5b'de yazılara da eklendi).

Bu yazılar doğrudan yayın tablosuna yazılır; Phase 5b'den beri her birine boş bir taslak eklenir (`draft: { create: { content: {} } }`), çünkü yayın satırı taslağı olmadan var olamaz.

## Kod üzerinden açıklama
```ts
const pages = await Promise.all([1, 2, 3, 4, 5].map((page) => getPosts(`locale=tr&pageSize=2&page=${page}`)));
expect(new Set(ids).size).toBe(8);
```
8 yazı, sayfa başına 2: dört dolu sayfa ve boş bir beşinci sayfa. Bütün sayfalardaki kimlikler bir `Set`'e konur; 8 farklı kimlik çıkması, hiçbir yazının iki sayfada görünmediğini ve hiçbirinin kaybolmadığını gösterir. 5. sayfa boş listedir ama `total` yine 8'dir.

```ts
const queries = ["page=0", "page=-1", "page=abc", "pageSize=0", "pageSize=2.5", "pageSize=51"];
expect(response.status, query).toBe(400);
```
Her hatalı değer 400 almalı, 500 değil. `expect`'in ikinci argümanı, test kırılırsa hangi değerde kırıldığını mesaja yazar.

```ts
await request(app).get("/api/v1/posts/from-monolith-to-modules?locale=tr");
```
İngilizce slug + Türkçe dil: yazı Türkçe döner, `slugs` iki adresi de verir; gövde (`body.type === "doc"`) tek yazı yanıtında bulunur.

Bozuk slug'lar (`%ZZ`, `%E0%A4%A`, `a%00b`) 400 almalı, asla 500 değil: ilk ikisini `errorHandler`'ın `URIError` kuralı, sonuncusunu `slugSchema` yakalar.

## Kullanılan kavramlar
- **Integration test**, **pagination**, **stable ordering**.

## Bağlantılı dosyalar
- `src/modules/posts/`: test edilen modül
- `resetDatabase.ts`, `prisma/seed-data/seedDatabase.ts`
