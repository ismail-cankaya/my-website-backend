# `src/modules/projects/projects.draft.mapper.test.ts`

> **Özet:** Taslak dönüştürücülerinin testleri: taslak → yayın satırları → taslak gidiş-dönüşü aynı içeriği verir; rakamlar 1'den numaralanır; eksik dil boş metin olur; panel yanıtı doğru durum ve tarihleri taşır; bozuk taslak hata verir.

## Kod üzerinden açıklama
```ts
function toRecord(rows: ProjectRows): ProjectRecord
```
Veritabanının, `rows` yazıldıktan sonra geri vereceği satırı elle kurar. Böylece gidiş-dönüş testi veritabanı olmadan çalışır.

```ts
expect(toProjectDraftContent(toRecord(rows))).toEqual(CONTENT);
```
**Round-trip test:** İki yöndeki çeviri birbirinin tersi olmalı. "Değişiklikleri at" bu sayede yayındaki içeriği taslağa eksiksiz geri getirir; bir alan unutulursa bu test kırılır.

```ts
expect(() => toAdminProject(draftRecord({ content: { year: "soon" } }))).toThrow();
```
Veritabanında bozuk bir taslak varsa sessizce yanlış yanıt vermek yerine hata fırlatılır (**fail fast**).

## Bağlantılı dosyalar
- `projects.draft.mapper.ts`
