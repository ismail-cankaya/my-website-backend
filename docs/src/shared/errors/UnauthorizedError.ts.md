# `src/shared/errors/UnauthorizedError.ts`

> **Özet:** "Kim olduğunu doğrulayamadım" hatası. `401` durumuyla yanıtlanır; iki kodu vardır: `INVALID_CREDENTIALS` ve `UNAUTHENTICATED`.

## Ne işe yarar?
| Kod | Ne zaman |
|---|---|
| `INVALID_CREDENTIALS` | Girişte e-posta ya da şifre yanlış |
| `UNAUTHENTICATED` | Oturum gerektiren bir istekte geçerli çerez yok (hiç yok, süresi dolmuş, bozuk, kullanıcı silinmiş ya da şifre değişmiş) |

Frontend iki durumu farklı gösterir: ilkinde "e-posta veya şifre hatalı", ikincisinde giriş sayfasına yönlendirme.

## Kod üzerinden açıklama
```ts
type UnauthorizedCode = "INVALID_CREDENTIALS" | "UNAUTHENTICATED";
constructor(code: UnauthorizedCode, message: string)
```
Kod serbest metin değil, iki seçenekten biridir (**union type**). Yanlış yazılmış bir kod (`"UNAUTHENTICATD"`) derlemede yakalanır.

## Kullanılan kavramlar
- **HTTP 401 Unauthorized:** Adı "yetkisiz" olsa da anlamı "kimliği doğrulanmamış"tır. "Kim olduğunu biliyorum ama iznin yok" durumu ise `403 Forbidden`'dır; Karar 2 → A ile şimdilik rol yok, bu yüzden 403 kullanılmıyor.
- **Inheritance:** `AppError`'ın özel bir hâli.

## Bağlantılı dosyalar
- `AppError.ts`: üst sınıf
- `src/modules/auth/auth.service.ts`, `src/shared/middleware/requireAuth.ts`: fırlatan yerler (Phase 5a)

## Dikkat
- Yanlış e-posta ile yanlış şifre **aynı** kodu ve mesajı alır. Ayrı mesaj ("böyle bir hesap yok"), dışarıdan hangi e-postaların kayıtlı olduğunu öğrenmeyi sağlar (**user enumeration**).
