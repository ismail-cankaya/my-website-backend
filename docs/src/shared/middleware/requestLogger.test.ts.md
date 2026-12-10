# `src/shared/middleware/requestLogger.test.ts`

> **Özet:** İstek log'larında oturum çerezinin ve yetki başlığının gizlendiğini kanıtlayan testler.

## Ne işe yarar?
Admin oturumu bir çerezde taşınır. Bu çerez log'a düşerse, log'u okuyabilen herkes onu kopyalayıp admin olarak giriş yapabilir. Testler bunun olmadığını gösterir.

## Nasıl çalışır? (adım adım)
1. `createLogCollector` log satırlarını ekrana değil, bellekteki bir diziye yazan bir akış (`Writable`) kurar.
2. Bu akışa yazan bir logger (`createLogger`) ve onu kullanan istek logger'ı (`createRequestLogger`) küçük bir uygulamaya takılır.
3. `Cookie` ve `Authorization` başlıklarıyla istek gönderilir; ayrıca uygulama yanıtta `Set-Cookie` yazar.
4. Toplanan log metninde gizli değer (`secret-token`) **yoktur**, yerine `[redacted]` vardır.

## Kod üzerinden açıklama
```ts
expect(log.read()).toContain("[redacted]");
expect(log.read()).not.toContain("secret-token");
```
İki kontrol birlikte anlamlıdır: yalnızca "içermiyor" denseydi, başlıklar hiç log'lanmadığında da test geçerdi. `[redacted]`'ın varlığı, başlığın log'a yazıldığını ama değerinin maskelendiğini gösterir.

## Kullanılan kavramlar
- **Redaction:** Gizli bilgiyi log'a yazmadan önce maskelemek.
- **Test double (test yedeği):** Gerçek çıktı (ekran) yerine okunabilen bir akış kullanmak.

## Bağlantılı dosyalar
- `requestLogger.ts`, `src/shared/logger.ts`: test edilen kod
