# `src/modules/projects/projects.admin.types.ts`

> **Özet:** Admin paneline giden proje yanıtlarının tipleri: `AdminProject` (tek proje: durum + taslağın tamamı) ve `AdminProjectSummary` (listedeki satır: durum + iki dilin başlığı).

## Kod üzerinden açıklama
```ts
export type AdminProject = DraftState & { sortOrder: number; content: ProjectDraftContent };
```
**Intersection type (`&`):** Ortak durum alanları (`DraftState`: `id`, `version`, `status`…) ile projeye özgü alanlar birleşir. Yazılar aynı `DraftState`'i kullanır; panel iki türü aynı kodla gösterebilir.

Liste özetinde içerik yok: 20 projenin bütün metinlerini listede göndermek gereksiz yük olurdu.

## Bağlantılı dosyalar
- `src/shared/drafts.ts`: `DraftState`
- `projects.draft.mapper.ts`: bu tipleri üretir
