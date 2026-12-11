# `src/modules/projects/projects.admin.schema.ts`

> **Özet:** Admin proje uçlarının istek gövdesi şemaları: yeni taslak, kaydetme (`version` + `content`) ve sıralama (`ids`).

## Kod üzerinden açıklama
```ts
export const saveProjectBodySchema = z.object({
  version: z.number().int().min(1),
  content: projectDraftContentSchema,
});
```
Kaydetme, admin'in hangi sürümden başladığını da gönderir. Arada başkası kaydettiyse servis bunu `409 EDIT_CONFLICT` ile reddeder. `content` gevşek taslak şemasıdır: yarım form kaydedilebilir.

```ts
export const reorderProjectsBodySchema = z.object({ ids: z.array(z.uuid()).min(1) });
```
Sıralama ucu için (Phase 5b'nin sonraki adımı). Biçim burada, "her proje tam bir kez" kuralı serviste denetlenir: o kural veritabanındaki listeye bakmayı gerektirir.

## Bağlantılı dosyalar
- `projects.draft.schema.ts`: `projectDraftContentSchema`
- `projects.admin.routes.ts`, `projects.admin.controller.ts`
