# `test/integration/projects.admin.integration.test.ts`

> **Özet:** Admin proje uçlarının gerçek test veritabanıyla testleri: taslak oluşturma, listeleme, kaydetmenin siteyi değiştirmemesi, sürüm çakışması, yayınlama, slug çakışmaları, yayından kaldırma, değişiklikleri atma, silme, sıralama.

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
| Yeni projeyi yayınla | `status: "published"`, `publishedAt` bugün; herkese açık uçta görünür, `order: 5` |
| Değişiklikleri yayınla | Site yeni başlığı gösterir; `publishedAt` ilk tarih |
| Yarım taslağı yayınla | `400`, `details`'te `translations.en.title`; taslak `draft` kalır |
| Başka projenin EN slug'ı TR slug olarak | `409 SLUG_TAKEN`, yol `translations.tr.slug` |
| Aynı slug iki dilde / slug'ı değişmeden yeniden yayın | `200` (Review Focus 2) |
| Veritabanının slug kuralı | `writePublishedProject` doğrudan çağrılır → `"slug-taken"`; hiçbir satır yazılmaz (Review Focus 5, transaction) |
| Eski sürümle yayın | `409 EDIT_CONFLICT` |
| Kaldır / tekrar kaldır / yeniden yayınla | `unpublished` + sitede `404`; ikinci kaldırma `409 NOT_PUBLISHED`; yeniden yayında ilk tarih |
| Değişiklikleri at | İçerik yayındakine döner, `version: 3`, `hasUnpublishedChanges: false`; hiç yayınlanmamışta `409 NEVER_PUBLISHED` |
| Sil | `204`; admin'de ve sitede `404`; çeviri satırı kalmaz |
| Silinmiş projeye işlem | yayınla/kaldır/at/sil → `404` (Review Focus 4) |
| Sırala | Ters sıra hem admin listesinde hem sitede; eksik/fazla/tekrarlı liste `400`, sıra değişmez |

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

```ts
const outcome = await writePublishedProject({ id, version: 1, rows: toProjectRows(clash), sortOrder: 5 });
expect(outcome).toBe("slug-taken");
expect(await prisma.project.findUnique({ where: { id } })).toBeNull();
```
Servisin slug kontrolü atlanıp repository doğrudan çağrılır: iki admin'in aynı anda aynı slug'ı yayınladığı durumun benzetimi. Veritabanı ikinci yazmayı reddeder; transaction geri alındığı için ne yayın satırı oluşur ne de taslağın "bekleyen değişiklik" işareti silinir.

## Bağlantılı dosyalar
- `src/modules/projects/projects.admin.*.ts`, `projectDrafts.repository.ts`
- `signIn.ts`, `resetDatabase.ts`
