# `test/integration/sameOrigin.integration.test.ts`

> **Özet:** Origin kontrolünün gerçek uygulama ve veritabanıyla testi: başlıksız ya da başka siteden giriş `403`, sitenin adresinden giriş `200`; giriş yapmış bir admin'in başka siteden başlatılmış yazma isteği `403` ve hiçbir şey değişmez; herkese açık okuma başlık istemez.

## Nasıl çalışır?
| Test | Beklenen |
|---|---|
| `POST /auth/login` `Origin`'siz | `403 FORBIDDEN_ORIGIN` |
| aynısı `Origin: https://evil.example` ile | `403` |
| aynısı `Origin: TEST_ORIGIN` ile | `200` |
| giriş yapmış ajan, `Origin: https://evil.example` ile `POST /admin/projects` | `403`; öncesi ve sonrası liste aynı uzunlukta (taslak oluşmadı) |
| `GET /projects?locale=tr` `Origin`'siz | `200` |

Dördüncü test önemli: ajan geçerli bir oturum çerezi taşıyor, yani tek başına `SameSite` olmasaydı bile Origin kontrolü isteği durdurur (**defense in depth**). Ajanın varsayılan başlığı (`signIn.ts`) `.set("Origin", …)` ile bu istek için ezilir.

## Bağlantılı dosyalar
- `src/shared/middleware/requireSameOrigin.ts`, `src/modules/router.ts`, `signIn.ts`
