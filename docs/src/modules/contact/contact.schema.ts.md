# `src/modules/contact/contact.schema.ts`

> **Özet:** İletişim mesajının ve gelen kutusu isteklerinin kuralları.

## Ne işe yarar?
Sitedeki form aynı sınırları ziyaretçinin dilinde önceden denetler; API o denetime güvenmez, burada yeniden bakar.

## Nasıl çalışır? (adım adım)
1. `contactBodySchema`: ad, e-posta, konu, mesaj ve sayfanın dili.
2. `listMessagesQuerySchema`: sayfa numarası ve sayfa boyu (en çok 50).
3. `markMessageBodySchema`: okundu / okunmadı.

## Kullanılan kavramlar
- **Zod `pipe`:** Önce boşluklar atılır, sonra kalan metnin e-posta olup olmadığına bakılır.

## Bağlantılı dosyalar
- `src/modules/contact/contact.routes.ts`: `validate()` ile kullanır

## Dikkat / sık yapılan hatalar
- Sınırlar değişirse frontend’deki `src/features/contact/schema.ts` de değişmelidir.
