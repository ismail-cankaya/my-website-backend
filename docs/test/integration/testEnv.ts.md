# `test/integration/testEnv.ts`

> **Özet:** Entegrasyon testlerinin ayarlarını `.env.test` dosyasından okur. Veritabanının adı `_test` ile bitmiyorsa testleri hiç başlatmaz.

## Ne işe yarar?
Entegrasyon testleri her testten önce bütün tabloları boşaltır. `.env.test`'e yanlışlıkla geliştirme (ya da bir gün canlı) veritabanının adresi yazılırsa bütün içerik silinirdi. Bu dosya o hatayı test başlamadan yakalar.

## Nasıl çalışır? (adım adım)
1. `.env.test` yoksa ne yapılacağını söyleyen bir hata fırlatır.
2. Dosyayı Node.js'in yerleşik `parseEnv` fonksiyonuyla okur (`ANAHTAR=değer` satırları → nesne).
3. `DATABASE_URL`'deki veritabanı adını alır ve `_test` ile bitip bitmediğine bakar.
4. Değeri olmayan anahtarları atar ve sade bir `Record<string, string>` döndürür.

## Kod üzerinden açıklama
```ts
const databaseName = databaseUrl ? new URL(databaseUrl).pathname.slice(1) : "";
```
`postgresql://user:pass@localhost:5434/my_website_test` adresinde yol (`pathname`) `/my_website_test`'tir. `slice(1)` baştaki `/`'ı atar. Adresi metin olarak aramak yerine `URL` ile ayrıştırmak, şifrenin içinde `_test` geçmesi gibi durumlarda yanılmaz.

```ts
function isDefined(entry: [string, string | undefined]): entry is [string, string] {
```
`entry is [string, string]` bir **type guard**'dır: `filter` sonrası TypeScript değerlerin artık `undefined` olamayacağını bilir.

## Kullanılan kavramlar
- **Guard / safety check (güvenlik kontrolü):** Geri alınamaz bir işlemden (tabloları boşaltmak) önce koşulu doğrulamak.
- **Type guard:** Bir değerin tipini daraltan, `boolean` döndüren fonksiyon.

## Bağlantılı dosyalar
- `vitest.integration.config.mts`: test ortamını bu fonksiyonla kurar
- `test/integration/setup.ts`: migration'ları bu ayarlarla uygular
- `.env.test.example`: örnek dosya
