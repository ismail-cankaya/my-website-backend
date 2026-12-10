# `test/integration/projects.admin.integration.test.ts`

> **Özet:** Admin proje uçlarının gerçek test veritabanıyla testleri: taslak oluşturma, listeleme, kaydetmenin siteyi değiştirmemesi, sürüm çakışması, hatalı gövde ve id'ler.

## Nasıl çalışır? (adım adım)
1. Her testten önce veritabanı boşaltılır ve örnek içerik yazılır (4 yayında proje, her birinin taslağı).
2. Her test `signIn` ile yeni bir admin açıp giriş yapar.

## Ne işe yarar?
| Test | Beklenen |
|---|---|
| Yarım taslak oluştur | `201`, `version: 1`, `status: "draft"`, listenin sonunda (`sortOrder: 5`), `updatedBy` giriş yapan |
| Liste | 5 proje sırayla; seed projeleri `published`, yeni olan `draft`; içerik yok, iki başlık var |
| Kaydetmek siteyi değiştirmez | Taslak `version: 2`, `hasUnpublishedChanges: true`; herkese açık uç **eski** başlığı gösterir |
| Eski sürüm | İki admin aynı sürümden başlar; ikincisi `409 EDIT_CONFLICT`, ilk kayıt kalır |
| Hatalı gövde | `400 VALIDATION_ERROR` |
| Hatalı / bilinmeyen id | `abc` → `400`, rastgele UUID → `404` |
| Seed projeleri açılır | Her taslak `GET /:id` → `200` (taslak şemaya uyuyor) |

## Kod üzerinden açıklama
```ts
const first = await signIn(app, "First");
const second = await signIn(app, "Second");
```
Gerçek bir çakışma senaryosu: iki ayrı admin, iki ayrı oturum. İkisi de `version: 1` ile kaydeder; yalnızca ilki kazanır.

```ts
const site = await request(app).get("/api/v1/projects/gorev-takibi?locale=tr");
expect(site.body.data.title).toBe("Görev Takibi");
```
Phase 5b'nin temel kuralının testi (Karar 1 → B): kaydedilen taslak sitede görünmez.

## Bağlantılı dosyalar
- `src/modules/projects/projects.admin.*.ts`, `projectDrafts.repository.ts`
- `signIn.ts`, `resetDatabase.ts`
