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
export const logger = pino({ level: env.LOG_LEVEL });
```
Seviyeler önem sırasıyla: `fatal` > `error` > `warn` > `info` > `debug`. `info` seçiliyse `debug` satırları yazılmaz. `silent` her şeyi kapatır; testlerde çıktı temiz kalır.

Kullanım: `logger.info({ port }, "API listening")`. İlk parametre ek alanlar, ikincisi mesaj.

## Kullanılan kavramlar
- **Structured logging (yapılandırılmış loglama):** Log'ları metin yerine alanları olan kayıtlar olarak yazmak.
- **Log levels:** Ortama göre ne kadar ayrıntı yazılacağını seçmek.
- **Singleton:** Uygulamada tek bir `logger` nesnesi; her dosya aynısını içe aktarır.

## Bağlantılı dosyalar
- `src/shared/middleware/requestLogger.ts`: her isteği bu logger ile yazar
- `src/shared/middleware/errorHandler.ts`: beklenmeyen hataları bu logger ile yazar
