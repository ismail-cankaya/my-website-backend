# `src/modules/auth/sessionCookie.ts`

> **Özet:** Oturum çerezinin adı, ayarları ve onu yazan/silen/okuyan üç küçük fonksiyon.

## Ne işe yarar?
Belirteç tarayıcıda bir çerezde durur; tarayıcı onu her API isteğinde kendiliğinden geri gönderir. Çerezin ayarları güvenliğin büyük kısmıdır:

| Ayar | Değer | Ne sağlar |
|---|---|---|
| `httpOnly` | `true` | Sayfadaki JavaScript çerezi okuyamaz. Sayfaya kötü bir betik sızsa bile (**XSS**) oturumu çalamaz |
| `sameSite` | `"strict"` | Başka bir siteden başlatılan isteklerde çerez gönderilmez. Kötü bir site ziyaretçinin tarayıcısıyla admin işlemi yaptıramaz (**CSRF**) |
| `path` | `"/"` | Site ve API aynı adreste (Phase 6); `/admin` sayfaları da çerezi görmeli: giriş kontrolü ve sunucuda çizilen sayfanın çerezi API'ye iletmesi için |
| `maxAge` | 8 saat | Belirtecin ömrüyle aynı |
| `secure` | canlıda `true` | Yalnızca HTTPS üzerinden gönderilir; yerelde HTTPS olmadığı için kapalı |

## Kod üzerinden açıklama
```ts
export function getSessionCookieOptions(isProduction: boolean): CookieOptions
```
Ayarlar ortamı parametre olarak alan saf bir fonksiyondan gelir; böylece "canlıda `secure`" kuralı test edilebilir (`sessionCookie.test.ts`). Uygulama `env.NODE_ENV === "production"` ile çağırır.

```ts
const { httpOnly, sameSite, path, secure } = getSessionCookieOptions(isProduction);
response.clearCookie(SESSION_COOKIE, { httpOnly, sameSite, path, secure });
```
Tarayıcı bir çerezi yalnızca **aynı** `path` ve bayraklarla silme isteği gelirse siler. Express, silme yanıtına geçmiş bir tarih yazar (`Expires=Thu, 01 Jan 1970`); `maxAge` bu yüzden verilmez.

```ts
const value: unknown = request.cookies?.[SESSION_COOKIE];
return typeof value === "string" ? value : undefined;
```
`request.cookies`'i `cookie-parser` doldurur (`app.ts`). Değer dışarıdan gelir; metin olduğu kontrol edilmeden kullanılmaz.

## Kullanılan kavramlar
- **HttpOnly / Secure / SameSite cookie**, **XSS**, **CSRF**.

## Bağlantılı dosyalar
- `auth.controller.ts`: girişte yazar, çıkışta siler
- `src/modules/auth/requireAuth.ts`: okur
- `token.ts`: `SESSION_TTL_SECONDS`

## Dikkat
- Çerezler port ayırmaz: yerelde `localhost:3000` ve `localhost:4000` aynı çerez alanını paylaşır. Phase 6'da panel API'ye sitenin kendi adresinden bağlandı (Next.js `rewrites`); bu yüzden `path` `/api/v1`'den `/`'e alındı. Tarayıcı `Path=/api/v1` bir çerezi `/admin` sayfa isteklerinde göndermezdi.
