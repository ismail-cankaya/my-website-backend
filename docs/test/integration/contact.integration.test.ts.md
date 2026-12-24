# `test/integration/contact.integration.test.ts`

> **Özet:** İletişim formu ve gelen kutusunun gerçek veritabanıyla testi.

## Ne işe yarar?
Mesaj gönderme, hatalı alanlar, hız sınırı, oturumsuz erişim, okundu işaretleme ve silme.

## Bağlantılı dosyalar
- `src/modules/contact/contact.routes.ts`: denenen uçlar

## Dikkat / sık yapılan hatalar
- Her test yeni bir uygulama kurar; yoksa hız sınırı testler arasında birikirdi.
