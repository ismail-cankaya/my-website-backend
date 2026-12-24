# `src/shared/errors/ConflictError.ts`

> **Özet:** `409 Conflict` hatası: istek doğru biçimde ama verinin şu anki hâliyle çakışıyor. Dört kodu var: `EDIT_CONFLICT`, `SLUG_TAKEN`, `NOT_PUBLISHED`, `NEVER_PUBLISHED`.

## Ne işe yarar?
| Kod | Ne zaman |
|---|---|
| `EDIT_CONFLICT` | Admin'in elindeki `version` eski: arada başkası kaydetti |
| `SLUG_TAKEN` | Slug başka bir içerikte, herhangi bir dilde kullanılıyor |
| `NOT_PUBLISHED` | Zaten sitede olmayan içerik yayından kaldırılmak istendi |
| `NEVER_PUBLISHED` | Hiç yayınlanmamış içeriğin değişiklikleri atılmak istendi |

`400` "isteğin kendisi yanlış" demektir; `409` "istek doğru, ama şu an yapılamaz" der. Panel bu kodlara göre farklı mesaj gösterir ("Başka biri kaydetti, sayfayı yenileyin").

## Kod üzerinden açıklama
```ts
type ConflictCode = "EDIT_CONFLICT" | "SLUG_TAKEN" | "NOT_PUBLISHED" | "NEVER_PUBLISHED";
```
**Union type:** Yalnızca bu dört metin kabul edilir; yazım hatası derleme hatası verir. `details` isteğe bağlı: `SLUG_TAKEN` hangi dildeki slug'ın çakıştığını söyler.

## `MEDIA_IN_USE` (Phase 7b)
Bir içerikte kullanılan dosya silinmek istendiğinde döner.

## Kullanılan kavramlar
- **HTTP 409 Conflict**, **union type**, **inheritance** (`AppError`'dan türer).

## Bağlantılı dosyalar
- `AppError.ts`, `index.ts`
