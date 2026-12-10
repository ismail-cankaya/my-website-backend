# `test/integration/projects.integration.test.ts`

> **Özet:** Projeler uçlarının gerçek test veritabanıyla testleri: sıralama, öne çıkanlar, dil, taslakların ve yarım kayıtların gizlenmesi, hatalı parametreler.

## Ne işe yarar?
Birim testleri parçaları tek tek sınar; bu dosya hepsini birlikte sınar: HTTP isteği → doğrulama → controller → service → repository → PostgreSQL → mapper → JSON yanıt.

## Nasıl çalışır? (adım adım)
1. `beforeAll`: test veritabanı boşaltılır, örnek içerik yazılır (`seedDatabase`: 4 yayında proje).
2. Üstüne API'nin **asla göstermemesi** gereken iki proje eklenir: bir taslak (`DRAFT`) ve yalnızca Türkçe çevirisi olan yayında bir proje.
3. Her test Supertest ile istek gönderip yanıtı kontrol eder.

Phase 5b'den beri her yayın satırının bir taslağı olmak zorunda. Bu iki proje doğrudan yayın tablolarına yazıldığı için içlerine boş bir taslak eklenir: `draft: { create: { content: {}, sortOrder: 0 } }`. Bu testler yalnızca herkese açık okuma uçlarını sınar, taslağın içeriği hiç okunmaz.

## Kod üzerinden açıklama
```ts
expect(response.body.data.map((project) => project.order)).toEqual([1, 2, 3, 4]);
```
Taslak ve yarım projenin `sortOrder`'ı `0`'dır: sızsalardı listenin başında görünürlerdi. Liste tam 4 proje ve doğru sırada olmalıdır.

```ts
for (const slug of ["taslak-proje", "draft-project", "yarim-proje"]) { … expect(response.status).toBe(404); }
```
Gizli kayıtlar adresleri bilinse bile açılmaz.

```ts
await request(app).get("/api/v1/projects/%C3%A7ay?locale=tr");          // "çay"
await request(app).get(`/api/v1/projects/${"a".repeat(201)}?locale=tr`); // 201 karakter
```
Türkçe karakterli bir adres yüzde kodlamasıyla gelir (`ç` → `%C3%A7`); Express onu çözer, bulunamazsa 404 döner (500 değil). Çok uzun bir slug ise doğrulamada 400 alır.

```ts
for (const slug of ["%ZZ", "%E0%A4%A", "a%00b"]) { … expect(response.status).toBe(400); }
```
Çözülemeyen yüzde dizileri (`errorHandler`'daki `URIError` kuralı) ve NUL karakteri (`slugSchema`) 400 almalı, asla 500 değil.

## Kullanılan kavramlar
- **Integration test (entegrasyon testi):** Birden çok katmanı gerçek bağımlılıklarla birlikte sınamak.
- **Test isolation:** Her dosya veritabanını kendi kurar; dosyalar sırayla çalışır (`fileParallelism: false`).

## Bağlantılı dosyalar
- `resetDatabase.ts`, `prisma/seed-data/seedDatabase.ts`: hazırlık
- `src/modules/projects/`: test edilen modül
