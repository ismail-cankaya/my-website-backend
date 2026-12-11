# `src/config/env.test.ts`

> **Özet:** `parseEnv` fonksiyonunun testleri. Doğru ayarların okunduğunu ve eksik ya da hatalı her ayarın adıyla birlikte reddedildiğini kanıtlar.

## Ne işe yarar?
Ortam doğrulaması bozulursa uygulama yanlış ayarla açılabilir (ör. port `NaN`). Bu testler o durumun sessizce oluşmasını engeller.

## Nasıl çalışır? (adım adım)
1. `validSource` geçerli bir ortam örneğidir. Her test onu kopyalayıp (`{ ...validSource, ... }`) tek bir alanı bozar.
2. Geçerli durumda: `"4000"` → `4000` sayısı; verilmeyen `LOG_LEVEL` → `"info"`, `NODE_ENV` → `"development"`.
3. Hatalı durumlarda `toThrow(/DATABASE_URL/)`: fırlatılan hata mesajında alanın adı geçmeli.
4. `TRUST_PROXY` verilmezse `0` olur; `-1` reddedilir (Phase 6).
5. `JWT_SECRET` 31 karakterse reddedilmeli; kısa bir anahtar tahmin edilebilir.
   - `.env.example` olduğu gibi kopyalanırsa uygulama açılmamalı: dosya Node'un `util.parseEnv`'i ile okunur ve `JWT_SECRET` hatası beklenir. Örnek dosyada herkesin bildiği bir anahtar olsaydı, düzenlenmeden yapılan bir kurulum herkesin admin oturumu imzalayabildiği bir sunucu açardı.
5. Şemasız adres testleri: `FRONTEND_URL: "localhost:3000"` ve `DATABASE_URL: "localhost:5434/my_website"` reddedilmeli. İkisi de "adres gibi" görünür; sık yapılan bir yazım hatasıdır.
5. Son test iki alanı birden siler ve mesajda ikisinin de geçtiğini kontrol eder.

## Kod üzerinden açıklama
```ts
expect(() => parseEnv({ ...validSource, DATABASE_URL: undefined })).toThrow(/DATABASE_URL/);
```
Hata fırlatması beklenen kod bir fonksiyon içine (`() => ...`) sarılır; yoksa hata `expect`'e ulaşmadan testi düşürür. `/DATABASE_URL/` bir **düzenli ifade** (regex): mesajın içinde bu kelime var mı diye bakar.

```ts
toThrow(/DATABASE_URL.*FRONTEND_URL|FRONTEND_URL.*DATABASE_URL/)
```
İki alanın hangi sırayla yazıldığı önemli değil; `|` "ya da" demek.

## Kullanılan kavramlar
- **Arrange–Act–Assert:** Hazırla (`validSource`), çalıştır (`parseEnv`), kontrol et (`expect`).
- **Spread operator (`...`):** Nesneyi kopyalayıp bir alanını değiştirmek; asıl `validSource` hiç değişmez.

## Bağlantılı dosyalar
- `src/config/env.ts`: test edilen kod
