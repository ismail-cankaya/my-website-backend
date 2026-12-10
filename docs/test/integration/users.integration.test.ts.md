# `test/integration/users.integration.test.ts`

> **Özet:** Kullanıcılar service'inin gerçek test veritabanıyla testleri: hesap açma, aynı e-postanın reddi, şifre değişince sürümün artması, bilinmeyen e-postada şifre değiştirme.

## Ne işe yarar?
Birim testleri repository'yi sahteliyordu. Burada her şey gerçektir: PostgreSQL, benzersiz e-posta dizini, argon2.

## Kod üzerinden açıklama
```ts
expect(row.passwordHash).not.toBe(PASSWORD);
expect(row.passwordHash.startsWith("$argon2id$")).toBe(true);
```
Veritabanına doğrudan bakılır: şifre düz metin olarak değil, argon2id özeti olarak durmalı.

```ts
await expect(createAdmin({ email: "ADMIN@example.com", … })).rejects.toMatchObject({ code: "EMAIL_TAKEN", status: 409 });
```
Büyük harfli yazım da aynı hesap sayılır; e-posta küçük harfe çevrildiği için ikinci hesap açılamaz.

```ts
await changePassword({ email: "admin@example.com", password: NEW_PASSWORD });
expect(row.tokenVersion).toBe(1);
await expect(verifyCredentials("admin@example.com", PASSWORD)).resolves.toBeNull();
```
Şifre değişince eski şifre artık geçmez, yeni şifre geçer ve sürüm 1 olur.

## Kullanılan kavramlar
- **Integration test**.

## Bağlantılı dosyalar
- `src/modules/users/users.service.ts`
- `resetDatabase.ts`: `User` tablosunu da boşaltır
