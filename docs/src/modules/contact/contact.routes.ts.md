# `src/modules/contact/contact.routes.ts`

> **Özet:** Herkese açık uç: `POST /api/v1/contact`.

## Ne işe yarar?
Önce hız sınırı, sonra doğrulama, en son controller çalışır. Fonksiyon olması, her uygulamanın (her testin) kendi sayacını almasını sağlar.

## Bağlantılı dosyalar
- `src/shared/middleware/rateLimit.ts`: 15 dakikada 10 mesaj
