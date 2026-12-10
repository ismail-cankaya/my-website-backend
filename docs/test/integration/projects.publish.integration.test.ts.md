# `test/integration/projects.publish.integration.test.ts`

> **Özet:** Admin proje uçlarının testleri, ikinci kısım: yayınlama, slug çakışmaları, yayından kaldırma, değişiklikleri atma, silme.

## Ne işe yarar?
| Test | Beklenen |
|---|---|
| Yeni projeyi yayınla | `status: "published"`, `publishedAt` bugün; herkese açık uçta görünür, `order: 5` |
| Değişiklikleri yayınla | Site yeni başlığı gösterir; `publishedAt` ilk tarih |
| Yarım taslağı yayınla | `400`, `details`'te `translations.en.title`; taslak `draft` kalır |
| Başka projenin EN slug'ı TR slug olarak | `409 SLUG_TAKEN`, yol `translations.tr.slug` |
| Aynı slug iki dilde / slug'ı değişmeden yeniden yayın | `200` |
| Veritabanının slug kuralı | `writePublishedProject` doğrudan çağrılır → `"slug-taken"`; hiçbir satır yazılmaz |
| Eski sürümle yayın | `409 EDIT_CONFLICT` |
| Kaldır / tekrar kaldır / yeniden yayınla | `unpublished` + sitede `404`; ikinci kaldırma `409 NOT_PUBLISHED`; yeniden yayında ilk tarih |
| Değişiklikleri at | İçerik yayındakine döner, `version: 3`, `hasUnpublishedChanges: false`; hiç yayınlanmamışta `409 NEVER_PUBLISHED` |
| Sil | `204`; admin'de ve sitede `404`; çeviri satırı kalmaz |
| Silinmiş projeye işlem | yayınla/kaldır/at/sil → `404` |

## Kod üzerinden açıklama
```ts
const outcome = await writePublishedProject({ id, version: 1, rows: toProjectRows(clash), sortOrder: 5 });
expect(outcome).toBe("slug-taken");
expect(await prisma.project.findUnique({ where: { id } })).toBeNull();
```
Servisin slug kontrolü atlanıp repository doğrudan çağrılır: iki admin'in aynı anda aynı slug'ı yayınladığı durumun benzetimi. Veritabanı yazmayı reddeder; transaction geri alındığı için ne yayın satırı oluşur ne de taslağın "bekleyen değişiklik" işareti silinir (**rollback**).

## Bağlantılı dosyalar
- `adminProjects.ts`, `signIn.ts`, `resetDatabase.ts`
- `src/modules/projects/projects.admin.service.ts`, `projectDrafts.repository.ts`
