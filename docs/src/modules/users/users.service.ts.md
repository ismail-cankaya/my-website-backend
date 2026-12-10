# `src/modules/users/users.service.ts`

> **Özet:** Admin hesaplarının kuralları: hesap açma, şifre değiştirme ve girişte e-posta + şifre kontrolü. Şifre özeti bu dosyadan dışarı çıkmaz.

## Ne işe yarar?
| Fonksiyon | Kim kullanır | Ne yapar |
|---|---|---|
| `createAdmin` | `npm run admin:create` | E-postayı küçük harfe çevirir, biçimini ve şifre uzunluğunu (en az 12, en çok 1024) denetler, aynı e-posta varsa `409 EMAIL_TAKEN`, yoksa özetleyip kaydeder |
| `changePassword` | `npm run admin:password` | Şifreyi değiştirir; `tokenVersion` artar, eski oturumlar düşer |
| `verifyCredentials` | giriş (`auth.service.ts`) | E-posta + şifre doğruysa `UserSession`, değilse `null` |
| `findSession` | her oturumlu istek | Kimliği verilen kullanıcı hâlâ var mı, sürümü ne |
| `normalizeEmail` | hepsi | `" Admin@Example.COM "` → `"admin@example.com"` |

## Kod üzerinden açıklama
```ts
if (!user) {
  await verifyPassword(await getDummyHash(), password);
  return null;
}
```
**Timing attack'a karşı:** E-posta kayıtlı değilse hemen `null` dönmek kolaydır ama yanıt çok hızlı gelir; kayıtlı bir e-postada ise argon2 kontrolü onda bir saniye sürer. Saldırgan yanıt süresinden hangi e-postaların kayıtlı olduğunu çıkarabilirdi (**user enumeration**). Bu yüzden bilinmeyen e-postada da sahte bir özet kontrol edilir; iki durum yaklaşık aynı sürer.

```ts
let dummyHash: Promise<string> | undefined;
function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword(randomUUID());
  return dummyHash;
}
```
Sahte özet ilk gerektiğinde bir kez üretilir, sonra hep aynısı kullanılır (**lazy initialization**). `??=`: değişken boşsa doldur. `Promise` saklandığı için aynı anda gelen iki istek bile ikinci bir özet üretmez.

```ts
if (await findUserByEmail(normalizedEmail)) { throw new AppError({ code: "EMAIL_TAKEN", … status: 409 }); }
```
Aynı e-postayla ikinci hesap açılmaz. Önce kontrol edilip açık bir mesaj verilir; veritabanındaki benzersizlik kısıtı ise iki komut aynı anda çalışırsa bile son güvencedir. `409 Conflict`: istek, mevcut durumla çelişiyor.

## Kullanılan kavramlar
- **Service layer**, **user enumeration**, **timing attack**, **lazy initialization**.
- **Normalization:** Aynı anlama gelen farklı yazımları (`Admin@…`, `admin@…`) tek biçime getirmek.

## Bağlantılı dosyalar
- `users.repository.ts`, `password.ts`, `users.types.ts`
- `src/cli/create-admin.ts`, `src/cli/set-admin-password.ts`, `src/modules/auth/auth.service.ts`: kullananlar

## Dikkat
- Bu modülden dışarı yalnızca `PublicUser` ve `UserSession` çıkar; yeni bir fonksiyon `User` satırını olduğu gibi dönmemelidir.
