# `src/modules/posts/posts.mapper.test.ts`

> **Özet:** Yazı mapper'ının birim testleri: tarih biçimi, tür adı, listede gövdenin olmaması, tek yazıda gövdenin korunması.

## Ne işe yarar?
`buildRecord()` repository'nin döneceği şekilde elle bir yazı kurar (veritabanı gerekmez) ve mapper'ın çıktısı kontrol edilir.

## Kod üzerinden açıklama
```ts
expect(toIsoDate(new Date("2026-12-04T00:00:00Z"))).toBe("2026-12-04");
```
Tarih UTC gece yarısı. Saat dilimine göre çevrilseydi Türkiye saatinde de aynı gün çıkardı, ama Amerika'da bir önceki güne kayardı; `toISOString` bunu önler.

```ts
expect(summary).not.toHaveProperty("body");
expect(summary).not.toHaveProperty("status");
```
Kayıt gövdeli bile olsa özet gövdesizdir; iç alanlar (`status`) da dışarı çıkmaz.

## Kullanılan kavramlar
- **Unit test**, **test fixture / builder**.

## Bağlantılı dosyalar
- `posts.mapper.ts`
