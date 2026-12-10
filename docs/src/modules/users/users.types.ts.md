# `src/modules/users/users.types.ts`

> **Özet:** Kullanıcılar modülünün dışarıya verdiği tipler: `PublicUser` (şifresiz kullanıcı), `UserSession` (oturum için gereken bilgi) ve `NewAdmin` (hesap açma girdisi).

## Ne işe yarar?
Veritabanındaki `User` satırında şifre özeti (`passwordHash`) vardır. Bu alan `users` modülünden dışarı hiç çıkmaz: service yalnızca bu dosyadaki tipleri döner. Bir controller yanlışlıkla kullanıcıyı olduğu gibi yanıta koysa bile özet yanıtta olmaz, çünkü elinde yoktur.

## Kod üzerinden açıklama
```ts
export type UserSession = { user: PublicUser; tokenVersion: number };
```
Oturum belirteci (JWT) kullanıcının kimliğiyle birlikte `tokenVersion`'ı da taşır. Şifre değişince veritabanındaki sürüm artar; belirteçteki eski sürüm artık eşleşmez ve oturum düşer (bkz. `src/modules/auth/auth.service.ts`).

## Kullanılan kavramlar
- **DTO:** Dışarıya verilen şeklin iç modelden ayrı tanımlanması.
- **Principle of least privilege (en az yetki):** Her parçaya yalnızca ihtiyacı olan bilgiyi vermek.

## Bağlantılı dosyalar
- `users.service.ts`: bu tipleri döner
- `src/modules/auth/`: `PublicUser` ve `UserSession`'ı kullanır
