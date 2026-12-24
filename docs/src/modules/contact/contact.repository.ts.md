# `src/modules/contact/contact.repository.ts`

> **Özet:** `ContactMessage` tablosunun sorguları.

## Ne işe yarar?
Mesaj ekler, sayfa sayfa okur, okundu işaretler, siler.

## Nasıl çalışır? (adım adım)
1. `findMessages` sayfayı, toplamı ve okunmamış sayısını tek işlemde okur; üç sayı aynı ana aittir.
2. Güncelleme ve silme `updateMany` / `deleteMany` kullanır: kayıt yoksa hata yerine `false` döner.

## Kullanılan kavramlar
- **Transaction:** Birlikte çalışan, birlikte başarılı olan sorgular.

## Bağlantılı dosyalar
- `src/modules/contact/contact.service.ts`: kullanan
