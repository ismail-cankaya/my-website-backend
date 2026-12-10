# `src/modules/posts/posts.admin.types.ts`

> **Özet:** Admin paneline giden yazı yanıtlarının tipleri: tek yazı (`AdminPost`) ve liste satırı (`AdminPostSummary`).

## Kod üzerinden açıklama
```ts
export type AdminPost = DraftState & { content: PostDraftContent };
export type AdminPostSummary = DraftState & { type: PostTypeName; titles: Record<Locale, string> };
```
`DraftState` her taslakta ortak olan kısımdır (`id`, `status`, `version`, `hasUnpublishedChanges`, `publishedAt`, `updatedAt`, `updatedBy`). `&` (**intersection type**) iki tipi birleştirir. Tek yazı içeriğin tamamını taşır; liste satırı yalnızca türü ve iki başlığı. Panel listede filtre ve başlık gösterir, içeriği yazıyı açınca alır.

## Bağlantılı dosyalar
- `src/shared/drafts.ts`: `DraftState`
- `posts.draft.mapper.ts`: bu tipleri üretir
- `src/modules/projects/projects.admin.types.ts`: projelerdeki karşılığı
