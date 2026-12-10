# `test/integration/seed.integration.test.ts`

> **Özet:** Seed'in testleri: doğru sayıda proje, yazı ve çeviri yazılıyor mu, rakamlar tek yerde mi duruyor, iki kez çalıştırınca kayıtlar çoğalıyor mu, yazı gövdesi Tiptap JSON'u olarak mı saklanıyor?

## Ne işe yarar?
| Test | Kontrol |
|---|---|
| Her şey iki dilde yazılıyor | Özet `{ projects: 4, posts: 6 }`; 8 proje çevirisi, 12 yazı çevirisi; 4 `BLOG` + 2 `NEWS`; hepsi `PUBLISHED` |
| Rakamlar tek yerde | "gorev-takibi"nin 3 rakamı var, her rakamın 2 çevirisi; ilki `40`, `percent`, TR "daha az toplantı süresi", EN "less time in meetings" |
| İki kez çalışabilir | Seed iki kez üst üste → sayılar yine 4 / 6 / 8 / 12 |
| Gövde Tiptap JSON'u | "monolitten-servislere-gecis" gövdesinin `type`'ı `"doc"` ve ilk bloğu var |

## Kod üzerinden açıklama
```ts
await prisma.projectTranslation.findUniqueOrThrow({
  where: { locale_slug: { locale: "tr", slug: "gorev-takibi" } },
```
`locale_slug`, şemadaki `@@unique([locale, slug])` kısıtından Prisma'nın ürettiği addır. Proje, ziyaretçinin kullandığı yolla (dil + adres) bulunur; Phase 5'teki "projeyi adresinden bul" sorgusunun ilk hâli.

```ts
await seedDatabase(prisma);
await seedDatabase(prisma);
```
**Idempotency testi:** "Sil, sonra yaz" yaklaşımı doğru çalışmasaydı ikinci çalıştırma ya kayıtları ikiye katlardı ya da `slug` benzersizlik kısıtına takılırdı.

## Kullanılan kavramlar
- **Integration test:** Seed, Prisma ve PostgreSQL birlikte.
- **Idempotency:** Aynı işlemi tekrar etmenin sonucu değiştirmemesi.

## Bağlantılı dosyalar
- `prisma/seed-data/seedDatabase.ts`: test edilen fonksiyon
- `test/integration/resetDatabase.ts`: her testten önce temizlik
