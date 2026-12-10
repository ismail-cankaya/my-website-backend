# `src/modules/users/users.service.test.ts`

> **Özet:** Kullanıcılar service'inin birim testleri: bilinmeyen e-postada sahte özet kontrolü, kısa ve 1024 karakterden uzun şifrenin reddi, e-postanın küçük harfe çevrilmesi.

## Ne işe yarar?
Repository ve `password.ts` `vi.mock` ile sahtelenir; veritabanı ve gerçek argon2 kullanılmaz. Böylece service'in **ne yaptığı** (hangi fonksiyonu kaç kez, hangi değerle çağırdığı) kontrol edilir.

## Kod üzerinden açıklama
```ts
findUserByEmailMock.mockResolvedValue(null);
const session = await verifyCredentials("nobody@example.com", "any password");
expect(verifyPasswordMock).toHaveBeenCalledTimes(1);
```
E-posta bulunamasa da bir şifre kontrolü yapılmalı (timing attack önlemi). Bu kontrol kaldırılırsa test kırılır.

```ts
expect(createUserMock).toHaveBeenCalledWith(expect.objectContaining({ email: "admin@example.com" }));
```
`"  Admin@Example.COM "` ile açılan hesap veritabanına küçük harfle ve boşluksuz yazılmalı. `objectContaining` yalnızca bu alana bakar; özet ve ad testin konusu değildir.

İki uzunluk testi (11 ve 1025 karakter) sınırın iki ucunu dener: ikisinde de `ValidationError` fırlar ve `createUser` hiç çağrılmaz (**boundary testing**).

## Kullanılan kavramlar
- **Mock**, **interaction testing**.

## Bağlantılı dosyalar
- `users.service.ts`
