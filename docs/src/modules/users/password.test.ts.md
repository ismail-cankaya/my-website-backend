# `src/modules/users/password.test.ts`

> **Özet:** `hashPassword` ve `verifyPassword`'ün testleri: özet argon2id mi, şifreyi içeriyor mu, doğru ve yanlış şifre, bozuk özet.

## Kod üzerinden açıklama
```ts
expect(hash.startsWith("$argon2id$")).toBe(true);
expect(hash).not.toContain(PASSWORD);
```
Özetin başı kullanılan algoritmayı söyler; `argon2i` ya da `argon2d` değil, `argon2id` olmalı. İkinci satır şifrenin özete düz metin olarak karışmadığını gösterir.

```ts
await expect(verifyPassword("not-a-hash", PASSWORD)).resolves.toBe(false);
```
Bozuk özet hata fırlatmaz, `false` döner.

Bu testler gerçek argon2 ile çalışır (sahte değil); her özet onda bir saniye civarı sürer.

## Kullanılan kavramlar
- **Unit test**, **password hashing**.

## Bağlantılı dosyalar
- `password.ts`
