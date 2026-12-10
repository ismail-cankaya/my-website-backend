# `src/modules/health/health.types.ts`

> **Özet:** Health ucunun döndürdüğü raporun tipi: API'nin genel durumu ve veritabanının durumu.

## Ne işe yarar?
Servis, controller ve testler aynı tipi kullanır. Bir değer yanlış yazılırsa (`"okay"`) derleme hatası olur.

## Kod üzerinden açıklama
```ts
export type HealthReport = {
  status: "ok" | "degraded";
  database: "ok" | "unreachable";
};
```
Alanlar düz `string` değil, **literal union** tipler: yalnızca listelenen değerler yazılabilir. `degraded` (kısmen bozuk) şu anlama gelir: API açık ve yanıt veriyor, ama işini tam yapamıyor.

## Kullanılan kavramlar
- **Literal union type:** Bir değişkenin alabileceği sabit değerlerin listesi.
- **Module types file:** Modülün tiplerinin tek dosyada durması (`architecture.md`: `*.types.ts`).

## Bağlantılı dosyalar
- `health.service.ts`: raporu üretir
- `health.controller.ts`: raporu yanıta yazar
