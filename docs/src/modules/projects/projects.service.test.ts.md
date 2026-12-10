# `src/modules/projects/projects.service.test.ts`

> **Özet:** `getProject`'in birim testi: proje bulunamazsa `NotFoundError` fırlatılıyor mu.

## Ne işe yarar?
Service veritabanı olmadan test edilir: `vi.mock` repository modülünü sahte fonksiyonlarla değiştirir. Test, sahte repository'nin `null` döndüğü durumda service'in doğru hatayı fırlattığını ve repository'ye doğru slug'ı sorduğunu kontrol eder.

## Kod üzerinden açıklama
```ts
vi.mock("./projects.repository.js", () => ({ findPublishedProjects: vi.fn(), findPublishedProjectBySlug: vi.fn() }));
```
`vi.mock` dosyanın en üstüne taşınır (Vitest bunu kendisi yapar); böylece service içe aktarıldığında gerçek repository yerine sahtesini alır ve veritabanına hiç bağlanmaz.

```ts
await expect(getProject({ locale: "tr", slug: "yok" })).rejects.toBeInstanceOf(NotFoundError);
```
`rejects`: `async` fonksiyonun hata ile bittiğini kontrol eder. Gerçek veritabanıyla davranış `test/integration/projects.integration.test.ts`'te ayrıca sınanır.

## Kullanılan kavramlar
- **Mock (sahte nesne):** Bir bağımlılığın yerine geçen, davranışı testte belirlenen nesne.
- **Test pyramid:** Hızlı birim testleri çok, gerçek veritabanlı entegrasyon testleri daha az.

## Bağlantılı dosyalar
- `projects.service.ts`: test edilen kod
