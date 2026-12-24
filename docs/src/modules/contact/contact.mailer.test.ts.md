# `src/modules/contact/contact.mailer.test.ts`

> **Özet:** `notifyOwner` testleri.

## Ne işe yarar?
Gerçek posta gönderilmez; nodemailer sahtesiyle değiştirilir.

## Nasıl çalışır? (adım adım)
1. Mesaj sahibine gider, yanıt ziyaretçiye gider.
2. Ayar yoksa gönderilmez.
3. Sunucu hata verirse fonksiyon hata fırlatmaz.

## Kullanılan kavramlar
- **Mock:** Gerçeğinin yerine geçen sahte modül.
