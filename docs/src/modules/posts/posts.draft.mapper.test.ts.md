# `src/modules/posts/posts.draft.mapper.test.ts`

> **Özet:** Yazı taslağı dönüştürücüsünün birim testleri: taslak → yayın satırları → taslak aynı kalır, eksik dil boş doldurulur, panel yanıtı ve liste özeti doğru alanları taşır.

## Kod üzerinden açıklama
```ts
function toRecord(rows: PostRows): PostRecord { … }
```
Veritabanı olmadan, `rows` yazılıp geri okunsaydı Prisma'nın döneceği kaydı kurar. Böylece **round trip** (gidiş-dönüş) veritabanısız test edilir: `toPostDraftContent(toRecord(toPostRows(x)))` yine `x` olmalı.

```ts
expect(summary).not.toHaveProperty("content");
```
Liste yanıtı içeriği taşımaz: 50 yazının gövdesini listeye koymak yanıtı gereksiz büyütür.

## Bağlantılı dosyalar
- `posts.draft.mapper.ts`
