# `src/shared/errors/TooManyRequestsError.ts`

> **Özet:** "Çok fazla deneme yaptın, biraz bekle" hatası. `429` durumu ve `"TOO_MANY_REQUESTS"` koduyla yanıtlanır.

## Ne işe yarar?
Giriş ucuna hız sınırı konur (15 dakikada 5 başarısız deneme). Sınır aşılınca bu hata fırlatılır ve `errorHandler` onu diğer hatalarla aynı biçimde yanıtlar. Yanıtta ayrıca `Retry-After` başlığı bulunur: kaç saniye sonra yeniden denenebileceğini söyler.

## Kod üzerinden açıklama
```ts
super({ code: "TOO_MANY_REQUESTS", message, status: 429 });
```
`429 Too Many Requests`, HTTP'nin hız sınırı için ayrılmış durum kodudur.

## Kullanılan kavramlar
- **Rate limiting (hız sınırı):** Belli bir sürede belli sayıda isteğe izin vermek.
- **Brute force:** Şifreyi tek tek deneyerek bulmaya çalışmak; hız sınırı bunu pratikte imkânsız kılar.

## Bağlantılı dosyalar
- `AppError.ts`: üst sınıf
- `src/shared/middleware/rateLimit.ts`: fırlatan yer (Phase 5a)
