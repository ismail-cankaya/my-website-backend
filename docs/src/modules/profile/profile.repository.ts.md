# `src/modules/profile/profile.repository.ts`

> **Özet:** Tek satırlık `Profile` tablosu.

## Ne işe yarar?
Site bir kişiye aittir; tabloda `id = 1` dışında satır olmaz.

## Nasıl çalışır? (adım adım)
1. Sürüm 0: satır yoktur, eklenir. Aynı anda iki ilk kayıt gelirse ikincisi eklenmez.
2. Sonraki kayıtlar yalnızca sürüm aynıysa yazılır.

## Kullanılan kavramlar
- **Optimistic locking:** Kaydı kilitlemek yerine sürüm numarasını karşılaştırma.

## Bağlantılı dosyalar
- `src/modules/profile/profile.service.ts`: kullanan
