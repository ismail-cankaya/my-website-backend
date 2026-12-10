# `src/modules/auth/auth.schema.ts`

> **Özet:** Giriş isteğinin gövde şeması: `email` (geçerli bir e-posta, en çok 254 karakter) ve `password` (1–1024 karakter).

## Kod üzerinden açıklama
```ts
email: z.string().trim().max(254).pipe(z.email()),
```
Önce baştaki ve sondaki boşluklar silinir, sonra e-posta biçimi kontrol edilir (`pipe`: birinci şemanın çıktısı ikinciye girer). `"  admin@example.com "` geçerlidir. Büyük/küçük harf burada değil, `users.service.ts`'te eşitlenir. 254, bir e-posta adresinin standarttaki en büyük uzunluğudur.

```ts
password: z.string().min(1).max(1024),
```
Üst sınır neden? argon2 bilerek yavaştır. Megabaytlarca uzunlukta bir "şifre" göndermek sunucuyu meşgul etmenin kolay bir yolu olurdu (**DoS**). Gerçek bir şifre 1024 karakteri asla geçmez.

Şifrenin en az 12 karakter olma kuralı burada **yoktur**: o kural hesap açılırken uygulanır. Girişte uzunluğa göre farklı yanıt vermek bilgi sızdırırdı; kısa bir şifre de yalnızca "yanlış şifre" alır.

## Kullanılan kavramlar
- **Validation at the Boundary**, **DoS (Denial of Service)**.

## Bağlantılı dosyalar
- `auth.routes.ts`, `auth.controller.ts`
