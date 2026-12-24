# `src/modules/profile/profile.service.ts`

> **Özet:** Profil okuma ve kaydetme kuralları.

## Ne işe yarar?
Kayıt yoksa boş profil döner; site 404 almaz. Eski sürümle kaydetme `409 EDIT_CONFLICT` alır.

## Bağlantılı dosyalar
- `src/modules/profile/profile.repository.ts`: veritabanı
- `src/modules/profile/profile.mapper.ts`: dil
