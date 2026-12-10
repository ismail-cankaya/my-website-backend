# `src/modules/auth/auth.service.ts`

> **Özet:** Girişin iş kuralları: şifre doğruysa imzalı bir oturum belirteci üretir (`login`); bir çerezin hangi admin'e ait olduğunu bulur (`getSessionUser`).

## Ne işe yarar?
Şifre kontrolünü kendisi yapmaz; `users` modülüne sorar (`verifyCredentials`). Bu modül şifre özetini hiç görmez. Kendi işi oturumdur: belirteç üretmek ve doğrulamak.

## Nasıl çalışır? (adım adım)
**Giriş (`login`):**
1. `verifyCredentials(email, password)` → `UserSession` ya da `null`.
2. `null` ise `401 INVALID_CREDENTIALS`. E-posta yok mu, şifre mi yanlış, söylenmez.
3. Doğruysa kullanıcı kimliği ve `tokenVersion` ile belirteç imzalanır.

**Oturum (`getSessionUser`):**
1. Çerez yoksa → `401 UNAUTHENTICATED`.
2. İmza, süre, `iss`/`aud` geçersizse → 401.
3. Kullanıcı silinmişse → 401.
4. Belirteçteki sürüm veritabanındakiyle aynı değilse (şifre değişmiş) → 401.
5. Hepsi tamamsa kullanıcı döner.

## Kod üzerinden açıklama
```ts
const session = await findSession(claims.userId);
if (!session || session.tokenVersion !== claims.tokenVersion) throw notSignedIn();
```
Geçerli bir imza **tek başına yetmez**. JWT durumsuzdur: imzalandıktan sonra süresi dolana kadar kendi başına geçerlidir. Her istekte kullanıcıya bakılması iki şeyi mümkün kılar: silinen hesap hemen erişimini kaybeder, şifre değişince eski bütün oturumlar düşer. Bedeli istek başına küçük bir veritabanı sorgusudur.

## Kullanılan kavramlar
- **Authentication (kimlik doğrulama)**, **session invalidation**.
- **Separation of Concerns:** Şifre `users`'ta, oturum `auth`'ta.

## Bağlantılı dosyalar
- `src/modules/users/users.service.ts`: `verifyCredentials`, `findSession`
- `token.ts`: belirteç
- `auth.controller.ts`, `src/shared/middleware/requireAuth.ts`: kullananlar

## Dikkat
- Çıkış (`logout`) yalnızca tarayıcıdaki çerezi siler. Çıkıştan önce kopyalanmış bir belirteç süresi dolana kadar geçerlidir; bütün oturumları hemen kapatmanın yolu şifreyi değiştirmektir (`npm run admin:password`).
