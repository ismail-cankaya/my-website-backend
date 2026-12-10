# `src/modules/projects/projectDrafts.repository.ts`

> **Özet:** Proje taslaklarının veritabanı erişimi. Prisma yalnızca burada (ve `projects.repository.ts`'te) kullanılır.

## Ne işe yarar?
Bu adımda yalnızca bir taslak sorgusunun ne yükleyeceğini tanımlar: son kaydeden admin (yalnızca `id` ve `name`) ve yayın kopyasının durumu. Okuma, kaydetme ve yayınlama fonksiyonları Phase 5b'nin sonraki adımlarında eklenir.

## Kod üzerinden açıklama
```ts
export const projectDraftInclude = {
  updatedBy: { select: { id: true, name: true } },
  published: { select: { status: true, publishedAt: true } },
} satisfies Prisma.ProjectDraftInclude;
```
`select` yalnızca istenen sütunları getirir: admin'in şifre özeti hiçbir zaman sorgudan çıkmaz (**least privilege**). `satisfies` nesnenin Prisma'nın beklediği şekle uyduğunu denetler, ama tipini daraltmaz; böylece `ProjectDraftRecord` tam olarak yüklenen alanları bilir.

## Kullanılan kavramlar
- **Repository Pattern**, **least privilege**, **`satisfies` operatörü**.

## Bağlantılı dosyalar
- `projects.draft.mapper.ts`: `ProjectDraftRecord`'u kullanır
