# `deploy/Caddyfile`

> **Özet:** Öndeki sunucunun ayarı: HTTPS ve hangi adrese kimin cevap vereceği.

## Ne işe yarar?
Sertifikaları kendisi alır ve yeniler. `/api/v1` doğrudan Express'e, geri kalan her şey Next.js'e gider.

## Nasıl çalışır? (adım adım)
1. HTTP istekleri HTTPS'e, `www` asıl adrese yönlenir.
2. HSTS başlığı eklenir; süresi `HSTS_MAX_AGE` ile verilir.
3. Ziyaretçinin gerçek adresi `X-Forwarded-For` ile iletilir.

## Kullanılan kavramlar
- **Reverse proxy:** Ziyaretçiyi karşılayıp isteği arkadaki programa ileten sunucu.
- **HSTS:** Tarayıcıya "bu siteyi yalnızca HTTPS ile aç" demek. Süresi dolmadan geri alınamaz, bu yüzden kısa başlanır.

## Bağlantılı dosyalar
- `deploy/compose.yaml`: servisi çalıştıran dosya

## Dikkat / sık yapılan hatalar
- Ziyaretçinin kendi yazdığı `X-Forwarded-For` atılır; yoksa giriş sınırı her denemede başka adres yazarak aşılırdı (provada denendi).
