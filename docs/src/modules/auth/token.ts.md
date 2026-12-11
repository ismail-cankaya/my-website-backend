# `src/modules/auth/token.ts`

> **Özet:** Admin oturumunun belirteci (JWT): imzalama ve doğrulama. Belirteç "bu kullanıcı, bu şifre sürümü, şu saate kadar" der ve sunucunun gizli anahtarıyla imzalıdır.

## Ne işe yarar?
Girişte bir belirteç üretilir ve çereze konur. Sonraki her istekte tarayıcı çerezi geri gönderir; sunucu imzayı kontrol ederek belirteci kendisinin ürettiğini ve kimsenin değiştirmediğini anlar. Sunucu ayrıca bir oturum listesi tutmaz (**stateless**).

Bir JWT nokta ile ayrılmış üç parçadır: `başlık.içerik.imza`. İlk iki parça yalnızca base64 ile kodlanmıştır, **şifreli değildir**; herkes okuyabilir. Bu yüzden içine gizli bilgi konmaz. Burada yalnızca kullanıcı kimliği ve sürüm numarası var.

## Kod üzerinden açıklama
```ts
new SignJWT({ ver: tokenVersion })
  .setProtectedHeader({ alg: "HS256" })
  .setSubject(userId)
  .setIssuer(ISSUER).setAudience(AUDIENCE)
  .setIssuedAt().setExpirationTime(`${SESSION_TTL_SECONDS}s`)
  .sign(secretKey);
```
- `sub` (subject): kullanıcının kimliği.
- `ver`: kullanıcının `tokenVersion`'ı. Şifre değişince veritabanındaki sürüm artar; bu belirteç eski sürümü taşıdığı için reddedilir.
- `iss`/`aud`: belirteci kimin ürettiği ve kimin için olduğu. Aynı anahtarla başka bir amaçla üretilmiş bir belirteç burada geçmez.
- `exp`: 8 saat sonra geçersiz.
- **HS256:** HMAC + SHA-256. İmza, `JWT_SECRET` ile hesaplanır; anahtarı bilmeyen geçerli bir imza üretemez.

```ts
const { payload } = await jwtVerify(token, secretKey, { algorithms: ["HS256"], issuer: ISSUER, audience: AUDIENCE });
```
`algorithms: ["HS256"]` önemli bir korumadır: bilinen bir saldırıda başlığa `"alg": "none"` yazılır ve imzasız bir belirteç gönderilir; dikkatsiz bir kütüphane bunu kabul eder. Burada yalnızca HS256 kabul edilir.

```ts
const userId = userIdSchema.safeParse(payload.sub);
if (!userId.success || typeof payload.ver !== "number") return null;
```
İmzası doğru olsa bile `sub` bir UUID değilse belirteç reddedilir (Phase 5b). Kullanıcı kimlikleri her zaman UUID'dir; başka bir değer veritabanı sorgusuna ulaşırsa PostgreSQL hata verir ve istek `500` ile biterdi. Böyle bir belirteci yalnızca `JWT_SECRET`'ı bilen biri üretebilir, ama cevap yine "geçersiz oturum" (`401`) olmalıdır. Kontrol Zod'un `z.uuid()` şemasıyla yapılır; `safeParse` başarılıysa `userId.data` artık tipi kesin bir `string`'dir (tip dönüştürme, `as`, gerekmez).

```ts
} catch {
  return null;
}
```
Süresi dolmuş, başka anahtarla imzalanmış, imzasız, bozuk: hepsi `null`. Çağıran taraf yalnızca "geçerli mi" sorusunun cevabını ister; nedenini dışarıya söylemek saldırgana bilgi verirdi.

## Kullanılan kavramlar
- **JWT (JSON Web Token)**, **HMAC (imza)**, **stateless session**.
- **Claims:** Belirtecin içindeki alanlar (`sub`, `exp`, `iss`, `aud`, `ver`).
- **Algorithm confusion / `alg: none` saldırısı:** Doğrulamada algoritmayı sabitlemenin nedeni.

## Bağlantılı dosyalar
- `auth.service.ts`: belirteci üretir ve doğrular
- `sessionCookie.ts`: belirteci çereze koyar; ömrü `SESSION_TTL_SECONDS`'tan alır
- `src/config/env.ts` → `JWT_SECRET`
- `token.test.ts`: testleri

## Dikkat
- `JWT_SECRET` değişirse bütün açık oturumlar düşer (eski imzalar artık doğrulanmaz). Anahtar sızdıysa yapılacak şey tam olarak budur.
