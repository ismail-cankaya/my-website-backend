# `src/modules/contact/contact.mailer.ts`

> **Özet:** Yeni mesajı isteğe bağlı olarak e-postayla haber verir.

## Ne işe yarar?
`SMTP_URL` ve `CONTACT_NOTIFY_EMAIL` birlikte doluysa her mesaj o adrese de gönderilir. Boşsa hiçbir şey gönderilmez, mesaj panelde bekler.

## Nasıl çalışır? (adım adım)
1. Gönderen, sitenin kendi adresidir; ziyaretçinin adresi yazılsaydı posta sahte görünür ve istenmeyenlere düşerdi.
2. `replyTo` ziyaretçinin adresidir: "Yanıtla" ona gider.
3. Posta sunucusu çalışmazsa hata yalnızca günlüğe yazılır; mesaj zaten kaydedilmiştir.

## Kullanılan kavramlar
- **SMTP:** E-posta gönderme protokolü.
- **nodemailer:** Node.js için e-posta kütüphanesi.

## Bağlantılı dosyalar
- `src/modules/contact/contact.service.ts`: çağıran
- `src/config/env.ts`: ayarlar
