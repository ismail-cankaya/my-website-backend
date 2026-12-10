# `src/modules/projects/projects.draft.schema.test.ts`

> **Özet:** Proje taslağı şemalarının testleri: yarım taslak kaydedilebilir ama yayınlanamaz; eksikler doğru yollarla bildirilir; boşluk boş sayılır; Türkçe harfli slug ve eksik rakam reddedilir.

## Kod üzerinden açıklama
```ts
function completeContent() { … }
function emptyContent() { … }
```
İki **test data builder**: biri yayınlanabilir tam bir proje, öteki panelin yeni ve boş formu. Her test birini alıp tek bir alanı değiştirir; böylece testin neyi sınadığı tek satırdan okunur.

```ts
expect(publishErrorPaths(content)).toEqual(["translations.en.title"]);
```
`toEqual` (içerir değil, eşittir): `"   "` başlık **tek** hatadır; başka bir alan yanlışlıkla hata vermiyor.

## Bağlantılı dosyalar
- `projects.draft.schema.ts`
