# `src/shared/date.test.ts`

> **Özet:** `toIsoDate`'in testleri: tarih frontend biçiminde mi, gün UTC'ye göre mi seçiliyor?

## Kod üzerinden açıklama
```ts
expect(toIsoDate(new Date("2026-12-04T23:30:00Z"))).toBe("2026-12-04");
```
UTC'de gece 23.30, Türkiye'de ertesi günün 02.30'u. Sonuç yine 4 Aralık olmalı: tarih sunucunun yerel saatine göre değil, UTC'ye göre seçilir.

## Bağlantılı dosyalar
- `date.ts`
