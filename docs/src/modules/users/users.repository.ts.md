# `src/modules/users/users.repository.ts`

> **Özet:** `User` tablosunun sorguları: e-postayla ve kimlikle bulma, oluşturma, şifre değiştirme.

## Ne işe yarar?
Prisma yalnızca repository'lerde kullanılır. Komut satırı betikleri ve giriş modülü kullanıcıya bu dosya üzerinden değil, `users.service.ts` üzerinden ulaşır (`architecture.md` → modüller birbirinin repository'sine dokunmaz).

## Kod üzerinden açıklama
```ts
data: { passwordHash, tokenVersion: { increment: 1 } },
```
Yeni şifre yazılırken `tokenVersion` aynı sorguda bir artırılır. `increment` veritabanında `tokenVersion = tokenVersion + 1` olarak çalışır; önce okuyup sonra yazmaktan farklı olarak araya başka bir işlem giremez (**atomic update**). Böylece eski şifreyle açılmış bütün oturumlar aynı anda geçersiz olur.

```ts
return prisma.user.findUnique({ where: { email } });
```
`email` benzersiz (`@unique`) olduğu için `findUnique` kullanılabilir; veritabanı bunu dizinden (index) tek adımda bulur.

## Kullanılan kavramlar
- **Repository Pattern**, **atomic update**, **unique index**.

## Bağlantılı dosyalar
- `users.service.ts`: tek kullanıcısı
- `prisma/schema.prisma` → `model User`
