# `src/modules/contact/contact.service.ts`

> **Özet:** Mesaj alma ve gelen kutusu kuralları.

## Ne işe yarar?
Mesaj önce kaydedilir, sonra haber verilir. Ziyaretçi e-postanın gitmesini beklemez.

## Nasıl çalışır? (adım adım)
1. `receiveMessage`: kaydeder, haberi başlatır (`void`: sonucu beklenmez).
2. `listMessages`: sayfa numarasını atlanacak kayıt sayısına çevirir.
3. `markMessage`, `removeMessage`: kayıt yoksa `404`.

## Bağlantılı dosyalar
- `src/modules/contact/contact.repository.ts`: veritabanı
- `src/modules/contact/contact.mailer.ts`: e-posta
