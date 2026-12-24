# `src/modules/media/media.storage.ts`

> **Özet:** Dosyaları sunucunun diskine yazar ve siler (`MEDIA_DIR`).

## Ne işe yarar?
Dosyaların nerede durduğunu yalnızca bu dosya bilir. Bulut depoya (S3, R2) geçilirse yalnızca burası değişir.

## Kullanılan kavramlar
- **Facade:** ayrıntıyı tek bir arayüzün arkasına saklamak.

## Bağlantılı dosyalar
- `src/modules/media/media.service.ts`: çağıran
- `src/config/env.ts`: `MEDIA_DIR`

## Dikkat / sık yapılan hatalar
- Yedek alırken veritabanıyla birlikte bu klasör de yedeklenmeli.
