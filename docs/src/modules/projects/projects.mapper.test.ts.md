# `src/modules/projects/projects.mapper.test.ts`

> **Özet:** `toLocalizedProject`'in birim testleri: doğru dili seçiyor mu, iç alanları gizliyor mu, rakamları doğru çeviriyor mu, eksik çeviride hata veriyor mu.

## Ne işe yarar?
Mapper saf bir fonksiyon olduğu için veritabanı gerekmez. `buildRecord()` repository'nin döneceği şekilde elle bir proje kurar; test bunu mapper'a verip çıktıyı kontrol eder. Çalışması milisaniyeler sürer.

## Kod üzerinden açıklama
```ts
expect(project.order).toBe(3);
expect(project).not.toHaveProperty("sortOrder");
expect(project).not.toHaveProperty("status");
```
Hem doğru adla geldiği (`order`) hem iç alanların dışarı sızmadığı kontrol edilir.

```ts
{ ...metric(2, 99.9, { … }), decimals: 1 }
```
İki rakamdan biri ondalıklıdır: çıktıda yalnızca onda `decimals` alanı olmalı. Öbüründe `decimals: null` gelseydi `toEqual` farkı yakalar ve test kırılırdı.

```ts
record.translations = record.translations.filter((item) => item.locale === "tr");
expect(() => toLocalizedProject(record, "en")).toThrow(/en/);
```
Bozuk veri sessizce yarım bir projeye dönüşmemeli; hangi dilin eksik olduğunu söyleyen bir hata vermeli.

## Kullanılan kavramlar
- **Unit test (birim testi):** Tek bir fonksiyonu dış bağımlılık olmadan test etmek.
- **Test fixture / builder:** Testlerde kullanılan örnek veriyi üreten yardımcı (`buildRecord`).

## Bağlantılı dosyalar
- `projects.mapper.ts`: test edilen kod
