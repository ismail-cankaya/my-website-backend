# `src/shared/logger.ts`

> **Özet:** Uygulamanın tek log yazıcısı. Her log satırı JSON olarak yazılır: zamanı, seviyesi ve ek bilgileri ayrı alanlardadır.

## Ne işe yarar?
`console.log("port 4000")` düz bir metindir; canlıda binlerce satır arasında aramak zordur. `pino` her satırı JSON yazar:

```json
{"level":30,"time":1796848194986,"port":4000,"msg":"API listening"}
```

Log toplama araçları bu alanlarla filtreleyebilir ("yalnızca `level` 50 olanlar"). Seviye `LOG_LEVEL` ayarından gelir.

## Kod üzerinden açıklama
```ts
const REDACTED_PATHS = ["req.headers.cookie", "req.headers.authorization", 'res.headers["set-cookie"]'];
```
**Redaction (gizleme):** Bu yollardaki değerler log satırı yazılmadan önce `"[redacted]"` ile değiştirilir. Oturum çerezi bir log dosyasına düşseydi, log'u okuyabilen biri o çerezle admin olarak giriş yapabilirdi. `res.headers["set-cookie"]` köşeli parantezle yazılır, çünkü adında `-` var.

```ts
export function createLogger({ level, destination }: LoggerOptions): Logger
export const logger = createLogger({ level: env.LOG_LEVEL });
```
Uygulama tek bir `logger` kullanır. `createLogger` ayrıca dışa açıktır: testler log'u ekran yerine okuyabilecekleri bir akışa (`destination`) yazan bir logger kurar ve gizlemenin çalıştığını kontrol eder.
Seviyeler önem sırasıyla: `fatal` > `error` > `warn` > `info` > `debug`. `info` seçiliyse `debug` satırları yazılmaz. `silent` her şeyi kapatır; testlerde çıktı temiz kalır.

Kullanım: `logger.info({ port }, "API listening")`. İlk parametre ek alanlar, ikincisi mesaj.

## Kullanılan kavramlar
- **Structured logging (yapılandırılmış loglama):** Log'ları metin yerine alanları olan kayıtlar olarak yazmak.
- **Log levels:** Ortama göre ne kadar ayrıntı yazılacağını seçmek.
- **Singleton:** Uygulamada tek bir `logger` nesnesi; her dosya aynısını içe aktarır.
- **Factory function (üretici fonksiyon):** `createLogger` ayarlara göre yeni bir logger üretir; uygulama ve testler aynı ayarları paylaşır.
- **Redaction:** Gizli bilgiyi log'a yazmadan önce maskelemek.

## Bağlantılı dosyalar
- `src/shared/middleware/requestLogger.ts`: her isteği bu logger ile yazar
- `src/shared/middleware/errorHandler.ts`: beklenmeyen hataları bu logger ile yazar
