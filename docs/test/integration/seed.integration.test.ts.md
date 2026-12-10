# `test/integration/seed.integration.test.ts`

> **Özet:** Seed'in testleri: doğru sayıda proje, yazı ve çeviri yazılıyor mu, rakamlar tek yerde mi duruyor, iki kez çalıştırınca kayıtlar çoğalıyor mu, her içeriğin taslağı var mı, yazı gövdesi Tiptap JSON'u olarak mı saklanıyor?

## Ne işe yarar?
| Test | Kontrol |
|---|---|
| Her şey iki dilde yazılıyor | Özet `{ projects: 4, posts: 6 }`; 8 proje çevirisi, 12 yazı çevirisi; 4 `BLOG` + 2 `NEWS`; hepsi `PUBLISHED` |
| Rakamlar tek yerde | "gorev-takibi"nin 3 rakamı var, her rakamın 2 çevirisi; ilki `40`, `percent`, TR "daha az toplantı süresi", EN "less time in meetings" |
| İki kez çalışabilir | Seed iki kez üst üste → sayılar yine 4 / 6 / 8 / 12 |
| Her içeriğin taslağı var (Phase 5b) | 10 taslak; hepsi `version: 1`, `hasUnpublishedChanges: false`; proje taslağının `id`'si ve `sortOrder`'ı yayın kopyasınınkiyle aynı |
| Proje taslağı yayın kopyasıyla aynı (Phase 5b) | Her taslak `projectDraftContentSchema`'dan geçer ve `toProjectDraftContent(yayın satırları)` ile birebir eşit |
| Yazı taslağı yayın kopyasıyla aynı (Phase 5b) | 6 yazı; her taslak `postDraftContentSchema`'dan geçer, `toPostDraftContent(yayın satırları)` ile eşit ve yayın şemasından da geçer (sitede oldukları için) |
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

```ts
const projects = await prisma.project.findMany({ include: { draft: true } });
expect(projects.every((project) => project.draft.id === project.id)).toBe(true);
```
Yayın kopyası taslağına `draft` ilişkisiyle ulaşır. `draft` zorunlu bir ilişki olduğu için tipi `null` olamaz; test `id`'lerin eşit olduğunu yine de açıkça gösterir (**shared primary key**).

```ts
for (const { draft, ...published } of projects) {
  expect(projectDraftContentSchema.parse(draft.content)).toEqual(toProjectDraftContent(published));
}
```
Seed taslağı ve yayın kopyasını aynı örnek veriden ayrı ayrı yazar. Bu test ikisinin gerçekten aynı içeriği taşıdığını ve taslağın uygulamanın şemasına uyduğunu kanıtlar. Uymasaydı admin paneli seed'den gelen projeleri açamazdı.

## Kullanılan kavramlar
- **Integration test:** Seed, Prisma ve PostgreSQL birlikte.
- **Idempotency:** Aynı işlemi tekrar etmenin sonucu değiştirmemesi.

## Bağlantılı dosyalar
- `prisma/seed-data/seedDatabase.ts`: test edilen fonksiyon
- `test/integration/resetDatabase.ts`: her testten önce temizlik
