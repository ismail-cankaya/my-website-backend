# `src/modules/media/media.schema.ts`

> **Özet:** Hangi dosya türlerinin, hangi boyutta yükleneceğini ve hangi dosya adreslerinin geçerli olduğunu söyler.

## Ne işe yarar?
JPEG, PNG, WebP, AVIF ve PDF kabul edilir; sınır 10 MB. Dosya adresi yalnızca `<id>.webp`, `<id>-800.webp` ya da `<id>.pdf` olabilir.

## Kullanılan kavramlar
- **Path traversal:** `../../.env` gibi adreslerle klasör dışına çıkma saldırısı. Adres sıkı bir kalıba uymadığı için baştan `400` alır.

## Bağlantılı dosyalar
- `src/modules/media/media.routes.ts`: dosya adresini denetler
- `src/modules/media/media.admin.routes.ts`: yüklemeyi denetler

## Dikkat / sık yapılan hatalar
- SVG bilerek yok: içinde JavaScript taşıyabilir.
