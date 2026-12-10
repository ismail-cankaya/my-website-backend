# `src/modules/health/health.service.ts`

> **Özet:** "API işini yapabiliyor mu?" sorusunun cevabını üretir. Veritabanı yanıt verirse `ok`, vermezse `degraded` raporu döndürür; hiçbir durumda hata fırlatmaz.

## Ne işe yarar?
Health ucu, yayın ortamında (Phase 9) sunucuyu izleyen araçların düzenli olarak çağırdığı adrestir. Veritabanı çöktüğünde bu ucun da çökmesi değil, "veritabanına ulaşamıyorum" demesi gerekir.

## Nasıl çalışır? (adım adım)
1. `pingDatabase()` çağrılır.
2. Başarılıysa `{ status: "ok", database: "ok" }`.
3. Hata fırlatırsa hata `warn` seviyesinde log'a yazılır ve `{ status: "degraded", database: "unreachable" }` döner.

## Kod üzerinden açıklama
```ts
try {
  await pingDatabase();
  return { status: "ok", database: "ok" };
} catch (error) {
  logger.warn({ err: error }, "Database is unreachable");
  return { status: "degraded", database: "unreachable" };
}
```
Kuralımız "controller'da `try/catch` yazılmaz" der: beklenmeyen hatalar `errorHandler`'a gitmelidir. Burada durum farklı: veritabanının kapalı olması bu servisin **ölçtüğü şeydir**, beklenmeyen bir hata değil. Hata bir değere (rapor) çevrilir. Bu bilinçli istisna servis katmanında durur, controller sade kalır.

## Kullanılan kavramlar
- **Health check:** Bir servisin çalışıp çalışmadığını dışarıya bildiren uç.
- **Graceful degradation (zarif bozulma):** Bir parça çalışmadığında bütünün çökmesi yerine durumunu bildirmesi.
- **Business logic in service:** Kararı (ok mu, degraded mı) servis verir; HTTP kodunu controller seçer.

## Bağlantılı dosyalar
- `health.repository.ts`: veritabanına sorar
- `health.controller.ts`: raporu HTTP yanıtına çevirir
- `health.service.test.ts`: testleri
