# `prisma/seed-data/projects.ts`

> **Özet:** Sitenin 4 örnek projesi (Görev Takibi, Saha Ekibi ve diğerleri), Türkçe ve İngilizce. Frontend'deki `src/features/projects/mock-data.ts`'in birebir kopyası.

## Ne işe yarar?
`seedDatabase.ts` bu listeyi veritabanına yazar. İçerik frontend'dekiyle aynı olduğu için Phase 7'de site API'ye geçtiğinde ziyaretçi hiçbir fark görmez.

## Nasıl okunur?
Her proje iki parçadan oluşur:
- **Ortak alanlar:** `year`, `technologies`, `isFeatured`, `order`, `visual`. Dile göre değişmez.
- **`translations.tr` / `translations.en`:** adres (`slug`), başlık, özet, problem / çözüm / sonuç ve rakamlar (`metrics`).

```ts
metrics: [
  { value: 40, format: "percent", label: "daha az toplantı süresi" },
```
Rakam frontend'de her dilde tekrar yazılır. Veritabanında ise değer bir kez (`ProjectMetric`), açıklama her dilde (`ProjectMetricTranslation`) saklanır; ayrımı `seedDatabase.ts` yapar.

## Kullanılan kavramlar
- **Seed data / fixture:** Geliştirme ve test için hazır örnek veri.

## Bağlantılı dosyalar
- `types.ts`: `Project` tipi
- `seedDatabase.ts`: bu listeyi okur
- `my-website-frontend/src/features/projects/mock-data.ts`: aslı

## Dikkat
- Frontend'deki içerik değişirse bu kopya da güncellenmeli (Phase 7'ye kadar). Kopyalarken yalnızca içe aktarma satırları ve liste adı (`MOCK_PROJECTS` → `SAMPLE_PROJECTS`) farklıdır.
