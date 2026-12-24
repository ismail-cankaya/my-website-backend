# `src/modules/projects/projects.mapper.ts`

> **Özet:** Veritabanından gelen proje satırını, frontend'in beklediği tek dilli `LocalizedProject` şekline çeviren saf fonksiyonlar.

## Ne işe yarar?
Veritabanında bir proje paylaşılan alanlar + dil başına bir çeviri + rakamlar (+ rakam çevirileri) olarak durur (**Translation Table Pattern**). Frontend ise tek dilde, düz bir nesne ister. Aradaki çeviriyi bu dosya yapar. Veritabanına dokunmaz; aynı girdiye her zaman aynı çıktıyı verir (**pure function**). Bu yüzden veritabanı olmadan birim testi yazılır.

## Nasıl çalışır? (adım adım)
1. `pickTranslation` istenen dildeki çeviriyi bulur; yoksa hata fırlatır.
2. Paylaşılan alanlar ve o dildeki alanlar tek nesnede birleşir; `sortOrder` → `order` olur.
3. Her rakam, istenen dildeki etiketiyle `ProjectMetricView`'a çevrilir.
4. `slugs`, iki dildeki adresi taşır.

## Kod üzerinden açıklama
```ts
function pickTranslation<Item extends Translated>(items: Item[], locale: Locale, owner: string): Item
```
**Generic** bir yardımcı: hem proje çevirilerinde hem rakam çevirilerinde çalışır; ne verilirse onun tipini döner.

Neden çeviri yoksa hata? Repository yalnızca her dilde çevirisi olan projeleri döner. Buraya eksik bir çeviri geliyorsa veri bozuktur. Yarım bir proje göndermek yerine hata fırlatılır: `errorHandler` 500 döner ve ayrıntıyı log'a yazar, sorun görünür olur (**Fail Fast**).

```ts
if (metric.decimals !== null) view.decimals = metric.decimals;
```
Veritabanında "ondalık yok" `null`'dır; frontend'de ise alan hiç yoktur. Alan yalnızca bir değer varsa eklenir.

Dönen nesne alan alan yazılır (`id: record.id, …`). `...record` ile kopyalamak daha kısa olurdu ama `status`, `createdAt` gibi iç alanları da dışarı sızdırırdı. Açık liste, dışarıya yalnızca sözleşmedeki alanların çıktığını garanti eder.

## Görsel (Phase 7b)
Yanıta `image` (`{ id, width, height }` ya da `null`) ve `imageAlt` eklenir. `toProjectLinks` üç bağlantı sütununu `links` nesnesine çevirir.

## Kullanılan kavramlar
- **Mapper / DTO mapping:** İç veri modelini dış sözleşmeye çevirmek.
- **Pure function (saf fonksiyon):** Yan etkisi olmayan, aynı girdiye aynı çıktıyı veren fonksiyon.
- **Generic:** Farklı tiplerle çalışan tek fonksiyon.

## Bağlantılı dosyalar
- `projects.repository.ts`: `ProjectRecord` tipi
- `projects.types.ts`: çıktı tipi
- `projects.mapper.test.ts`: testleri

## Dikkat
- Frontend sözleşmesine alan eklenirse burada da açıkça eklenmelidir; kendiliğinden geçmez.
