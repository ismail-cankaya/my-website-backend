# `src/shared/errors/ForbiddenError.ts`

> **Özet:** `403 Forbidden` hatası: istek anlaşıldı ama bu kaynaktan gelen birine izin yok. Şimdilik tek kodu var: `FORBIDDEN_ORIGIN` (başka bir siteden başlatılmış yazma isteği).

## Ne işe yarar?
`requireSameOrigin` ara katmanı, `/admin` ve `/auth` altındaki bir yazma isteğinin `Origin` başlığı sitenin adresi değilse bu hatayı verir. `errorHandler` onu şu yanıta çevirir:

```json
{ "error": { "code": "FORBIDDEN_ORIGIN", "message": "Requests must come from the site" } }
```

`401` ile farkı: `401` "kim olduğunu bilmiyorum, giriş yap" der; `403` "kim olduğun önemli değil, bu isteği bu yoldan kabul etmiyorum" der. Giriş yapmış bir admin'in tarayıcısı bile başka bir siteden yönlendirilirse `403` alır.

## Kod üzerinden açıklama
```ts
type ForbiddenCode = "FORBIDDEN_ORIGIN";
```
**Union type** (şimdilik tek üyeli): yeni bir 403 nedeni gerekirse buraya eklenir; yanlış yazılmış bir kod derleme hatası verir.

## Kullanılan kavramlar
- **HTTP 403 Forbidden**, **inheritance** (`AppError`'dan türer), **CSRF** (bkz. `requireSameOrigin.ts.md`).

## Bağlantılı dosyalar
- `AppError.ts`, `index.ts`, `src/shared/middleware/requireSameOrigin.ts`
