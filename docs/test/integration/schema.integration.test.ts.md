# `test/integration/schema.integration.test.ts`

> **Özet:** Veritabanı şemasının kurallarını gerçek PostgreSQL üzerinde dener: aynı dilde aynı adres iki kez alınamaz, bir proje silinince çevirileri ve rakamları da silinir.

## Ne işe yarar?
`schema.prisma`'daki kısıtlar kâğıt üzerinde doğru görünebilir. Bu testler onların gerçekten veritabanına işlendiğini kanıtlar.

## Nasıl çalışır? (adım adım)
| Test | Ne yapılır | Beklenen |
|---|---|---|
| Aynı dilde aynı slug | İki projeye `tr` / `"ayni"` | İkincisi `P2002` hatası |
| Bir yazının iki dili aynı slug | TR ve EN `"nextjs-16"` | Kabul edilir, 2 çeviri |
| Proje silinince | Çeviri + rakam + rakam çevirisi olan proje silinir | Üç tablo da 0 kayıt |
| Aynı dilde ikinci çeviri | Aynı projeye ikinci `tr` | `P2002` hatası |

Projeler ve yazılar burada doğrudan yayın tablolarına yazılır; Phase 5b'den beri her birinin içine boş bir taslak (`draft: { create: { content: {} } }`) eklenir, çünkü yayın satırı taslağı olmadan var olamaz. Testlerin konusu yayın tablolarının kısıtları; taslağın içeriği önemsiz.

## Kod üzerinden açıklama
```ts
await expect(createProject("ayni")).rejects.toMatchObject({ code: "P2002" });
```
`P2002`, Prisma'nın "benzersizlik kısıtı çiğnendi" hata kodudur. Yalnızca "hata verdi" demek yetmez; başka bir nedenle (ör. eksik alan) verilen hata da testi geçirirdi. Kodu kontrol etmek hatanın **doğru nedenden** geldiğini gösterir.

```ts
beforeEach(async () => { await resetDatabase(); });
afterAll(async () => { await prisma.$disconnect(); });
```
Her test boş bir veritabanıyla başlar. Dosya bitince bağlantı havuzu kapatılır.

`projectTranslation(locale, slug)` ve `createProject(slug)` **test veri kurucuları**dır: testte yalnızca önemli olan alan (`slug`) görünür, geri kalan zorunlu alanlar tek yerde doldurulur.

## Kullanılan kavramlar
- **Integration test:** Prisma ve PostgreSQL birlikte.
- **Test data builder:** Test verisini kısa ve okunur kuran yardımcı fonksiyonlar.
- **Referential actions (`onDelete: Cascade`):** Üst kayıt silinince alt kayıtlara ne olacağı.

## Bağlantılı dosyalar
- `prisma/schema.prisma`: test edilen kurallar
- `test/integration/resetDatabase.ts`: her testten önce temizlik
