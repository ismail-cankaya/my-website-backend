# `src/modules/media/media.service.ts`

> **Özet:** Yükleme, listeleme ve silme kuralları.

## Ne işe yarar?
Panel bir dosya yüklediğinde tür denetlenir, dosya dönüştürülür, diske ve tabloya yazılır.

## Nasıl çalışır? (adım adım)
1. Türüne göre resim işlenir ya da PDF imzası (`%PDF-`) denetlenir.
2. Önce dosyalar, sonra satır yazılır. Satır yazılamazsa dosyalar geri silinir.
3. Kullanılan dosya silinmez: `409 MEDIA_IN_USE`.

## Bağlantılı dosyalar
- `src/modules/media/media.storage.ts`: disk
- `src/modules/media/media.repository.ts`: veritabanı
- `src/modules/media/media.image.ts`: dönüştürme
