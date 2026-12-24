# `src/modules/media/media.repository.ts`

> **Özet:** `Media` tablosunun sorguları ve "bu dosya kullanılıyor mu?" kontrolü.

## Ne işe yarar?
Dosya kimlikleri içeriğin JSON'unda durduğu için kullanım, JSON metninde kimlik aranarak bulunur.

## Phase 7e: profil
Profil fotoğrafı ve CV de "kullanımda" sayılır, silinemez.

## Kullanılan kavramlar
- **Tagged template sorgu:** `$queryRaw` içindeki `${pattern}` metne eklenmez, parametre olarak gönderilir; SQL injection olmaz.

## Bağlantılı dosyalar
- `src/modules/media/media.service.ts`: çağıran

## Dikkat / sık yapılan hatalar
- Görsel tutan yeni bir tablo eklenirse `isMediaInUse` de güncellenmeli.
