# `src/modules/posts/posts.mapper.test.ts`

> **Özet:** Yazı mapper'ının birim testleri: tür adı, listede gövdenin olmaması, tek yazıda gövdenin korunması.

## Ne işe yarar?
`buildRecord()` repository'nin döneceği şekilde elle bir yazı kurar (veritabanı gerekmez) ve mapper'ın çıktısı kontrol edilir.

## Kod üzerinden açıklama
Tarih biçiminin testi Phase 5b'de `src/shared/date.test.ts`'e taşındı.

```ts
expect(summary).not.toHaveProperty("body");
expect(summary).not.toHaveProperty("status");
```
Kayıt gövdeli bile olsa özet gövdesizdir; iç alanlar (`status`) da dışarı çıkmaz.

## Kullanılan kavramlar
- **Unit test**, **test fixture / builder**.

## Bağlantılı dosyalar
- `posts.mapper.ts`
