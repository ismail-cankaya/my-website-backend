# `src/modules/posts/posts.admin.service.test.ts`

> **Özet:** Admin yazı servisinin birim testleri: kaydetmede `EDIT_CONFLICT` / `NotFoundError` ayrımı; yayında slug çakışmasının doğru alanı ve dili göstermesi; veritabanının slug reddinin `SLUG_TAKEN`'a dönüşmesi.

## Kod üzerinden açıklama
```ts
vi.mock("./postDrafts.repository.js", () => ({ findPostDraft: vi.fn(), savePostDraft: vi.fn(), writePublishedPost: vi.fn() }));
vi.mock("./posts.repository.js", () => ({ findPostSlugOwners: vi.fn() }));
```
İki repository de sahtelenir (**mock**); veritabanı gerekmez. Test yalnızca servisin kararlarını sınar.

```ts
writePublishedMock.mockResolvedValue("slug-taken");
await expect(publishPost(…)).rejects.toMatchObject({ code: "SLUG_TAKEN" });
```
Ön kontrolden geçen ama veritabanında çakışan bir slug (iki admin aynı anda yayınlarken): repository'nin `"slug-taken"` sonucu servis tarafından `409 SLUG_TAKEN`'a çevrilmeli. Gerçek veritabanıyla aynı durum `projects.publish.integration.test.ts`'te denenir.

## Bağlantılı dosyalar
- `posts.admin.service.ts`
