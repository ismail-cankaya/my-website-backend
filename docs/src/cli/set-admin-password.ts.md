# `src/cli/set-admin-password.ts`

> **Özet:** `npm run admin:password` komutu: bir admin'in şifresini değiştirir. Eski şifreyle açılmış bütün oturumlar hemen geçersiz olur.

## Kullanım
```bash
npm run admin:password -- --email admin@example.com
Password:
Password again:
Password changed for admin@example.com; older sessions are signed out
```
Şifre sıfırlama e-postası yoktur (e-posta gönderimi yok); şifresini unutan admin'in şifresi sunucuya erişimi olan biri tarafından bu komutla değiştirilir. Bir şifrenin çalındığından şüpheleniliyorsa da bu komut çalıştırılır: saldırganın açık oturumu düşer.

## Kod üzerinden açıklama
```ts
await changePassword({ email, password });
```
`users.service.ts` şifreyi özetler ve `tokenVersion`'ı bir artırır. Oturum belirteçleri eski sürümü taşıdığı için artık eşleşmez (bkz. `src/modules/auth/auth.service.ts`). Bilinmeyen e-postada "User not found" yazılır ve komut 1 koduyla biter.

## Kullanılan kavramlar
- **CLI**, **session invalidation (oturumları geçersiz kılma)**.

## Bağlantılı dosyalar
- `adminArgs.ts`, `promptPassword.ts`, `runCommand.ts`
- `src/modules/users/users.service.ts` → `changePassword`
