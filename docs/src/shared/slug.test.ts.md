# `src/shared/slug.test.ts`

> **Özet:** Yayın slug kuralının (`publishedSlugSchema`) testleri: doğru biçimler geçer; Türkçe harf, büyük harf, boşluk, çift/baştaki/sondaki tire ve 200'den uzun slug reddedilir.

## Kod üzerinden açıklama
```ts
for (const slug of ["görev", "Gorev", "a b", "a--b", "-a", "a-", ""]) {
  expect(publishedSlugSchema.safeParse(slug).success, slug).toBe(false);
}
```
Her değer ayrı bir durum; kırılırsa mesajda hangi değer olduğu görünür. Boş metin de reddedilir: düzenli ifade en az bir harf ya da rakam ister.

## Kullanılan kavramlar
- **Table-driven test**, **boundary testing** (200 / 201 karakter).

## Bağlantılı dosyalar
- `slug.ts`
