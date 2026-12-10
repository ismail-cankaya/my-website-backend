# `src/modules/projects/projects.service.ts`

> **Özet:** Projeler modülünün iş kuralları: listeyi ve tek projeyi istenen dilde verir, bulunamayan proje için `NotFoundError` fırlatır.

## Ne işe yarar?
Controller HTTP'yi, repository veritabanını bilir; service ikisinin arasında kuralları uygular. Bugün kurallar az: kaydı repository'den al, mapper ile istenen dile çevir, yoksa "bulunamadı" de. Phase 5b'de yazma işlemleri ve "bir slug her dilde tek kayda ait" kuralı da buraya gelecek.

## Kod üzerinden açıklama
```ts
export async function getProject({ locale, slug }: GetProjectInput): Promise<LocalizedProject> {
  const record = await findPublishedProjectBySlug(slug);
  if (!record) throw new NotFoundError("Project not found");
  return toLocalizedProject(record, locale);
}
```
Service `res.status(404)` yazmaz; HTTP'yi bilmez. Hata fırlatır, `errorHandler` onu `404 NOT_FOUND` yanıtına çevirir (**Centralized Error Handling**).

Slug herhangi bir dilden gelebilir; proje `locale` dilinde döner. Frontend, yanıttaki `slugs[locale]` istenen slug'dan farklıysa doğru adrese yönlendirir. Bu sayede "slug'ın öbür dildeki karşılığını bul" için ayrı bir uç gerekmez.

Parametreler tek nesnede (`{ locale, slug }`): çağıran taraf hangi değerin hangisi olduğunu adıyla yazar.

## Kullanılan kavramlar
- **Service layer:** İş kurallarının HTTP'den ve veritabanından ayrı tutulduğu katman.
- **Layered Architecture:** route → controller → service → repository.

## Bağlantılı dosyalar
- `projects.repository.ts`, `projects.mapper.ts`: kullandıkları
- `projects.controller.ts`: çağıran
- `projects.service.test.ts`: testleri
