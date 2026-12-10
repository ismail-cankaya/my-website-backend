# `test/integration/posts.publish.integration.test.ts`

> **Özet:** Admin yazı uçlarının testleri, ikinci kısım: yayınlama, slug çakışmaları (türler arası dahil), türü değiştirme, yayından kaldırma, değişiklikleri atma, silme.

## Ne işe yarar?
| Test | Beklenen |
|---|---|
| Yeni yazıyı yayınla | `published`, `publishedAt` bugün; sitede `type: "blog"` |
| Yarım taslağı yayınla | `400`; `details`'te `cover` ve `translations.en.body` |
| Başka yazının EN slug'ı TR slug olarak | `409 SLUG_TAKEN`, `translations.tr.slug`, `Used by another post (en)` |
| Haber, blog yazısının slug'ını alamaz | `409 SLUG_TAKEN` |
| Türü değiştir | Blog yazısı taslakta `news` yapılıp yayınlanır; sitede `type: "news"` |
| Eski sürümle yayın | `409 EDIT_CONFLICT` |
| Kaldır / tekrar kaldır / yeniden yayınla | `unpublished` + sitede `404`; `409 NOT_PUBLISHED`; ilk tarih korunur |
| Değişiklikleri at | İçerik yayındakine döner, `version: 3`; hiç yayınlanmamışta `409 NEVER_PUBLISHED` |
| Sil | `204`; admin'de ve sitede `404`; çeviri satırı kalmaz |
| Silinmiş yazıya işlem | `404` |

## Kod üzerinden açıklama
```ts
const content = { ...completeContent("monolitten-servislere-gecis"), type: "news" as const };
```
Blog ve haber aynı adres uzayını paylaşır: site yazıyı slug'ıyla, türüne bakmadan bulur. Bir haberin blog yazısının slug'ını alması iki yazıyı aynı adrese koyardı.

## Bağlantılı dosyalar
- `adminPosts.ts`, `signIn.ts`, `resetDatabase.ts`
- `src/modules/posts/posts.admin.service.ts`, `postDrafts.repository.ts`
