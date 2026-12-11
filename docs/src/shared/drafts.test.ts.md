# `src/shared/drafts.test.ts`

> **Özet:** `toDraftState`'in testleri (yayın kopyası yoksa `draft`, `PUBLISHED` ise `published` tarihiyle, `DRAFT` ise `unpublished`) ve `toSlugClashes`'in testleri (hata bu içeriğin alanını gösterir ve öteki içeriğin dilini söyler; bir slug iki dilde kullanılıyorsa iki alan da işaretlenir).

## Kod üzerinden açıklama
```ts
function record(published: DraftStateRecord["published"]): DraftStateRecord
```
Her test yalnızca yayın kopyasını değiştirir; geri kalan alanlar aynıdır. Böylece testler arasındaki tek fark göze çarpar (**test data builder**).

```ts
updatedAt: "2026-12-10T19:40:00.000Z",
```
`Date` nesnesi JSON'a çevrilebilen ISO metnine dönüşmeli.

## Bağlantılı dosyalar
- `drafts.ts`
