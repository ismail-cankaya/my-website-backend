# `src/modules/posts/posts.admin.service.ts`

> **Özet:** Admin yazı işlerinin kuralları: listele (süzgeç + sayfa), oku, oluştur, kaydet, yayınla, yayından kaldır, değişiklikleri at, sil. Proje servisiyle aynı akış (`projects.admin.service.ts.md`); farkları aşağıda.

## Ne işe yarar?
| Fonksiyon | Kural |
|---|---|
| `listAdminPosts` | Sayfa numarasını `skip`/`take`'e çevirir; yanıt `{ posts, meta: { page, pageSize, total } }` |
| `getAdminPost` | Yoksa `404` |
| `createPost` | Yarım taslak olabilir |
| `savePost` | Yazılmadıysa: taslak yoksa `404`, varsa `409 EDIT_CONFLICT` |
| `publishPost` | Sürüm → sıkı kontrol (`400`) → boş slug (`409 SLUG_TAKEN`) → tek transaction'da yazma |
| `unpublishPost` | Sitede değilse `409 NOT_PUBLISHED` |
| `discardPostChanges` | Hiç yayınlanmadıysa `409 NEVER_PUBLISHED` |
| `deletePost` | Yoksa `404` |

## Kod üzerinden açıklama
```ts
if (!(await savePostDraft(input))) {
  await findDraftOrThrow(input.id);
  throw editConflict();
}
```
Yazma başarısızsa önce taslağın hâlâ var olup olmadığına bakılır: yoksa `findDraftOrThrow` `404` fırlatır, varsa başkası önce kaydetmiştir (`409`).

```ts
const owners = await findPostSlugOwners({ slugs: [tr.slug, en.slug], exceptId: id });
const clashes = toSlugClashes({ tr: tr.slug, en: en.slug }, owners, "post");
```
Slug kontrolü türden bağımsızdır: bir haber, bir blog yazısının slug'ını alamaz (`findPostSlugOwners` türe bakmaz). Hata ayrıntısı projelerle ortak `toSlugClashes` ile kurulur.

**Tür değiştirmek:** türü taslakta `blog`'dan `news`'e çevirip yayınlamak, yayın satırının türünü de değiştirir; yazı sitede haberlerin arasına geçer. Ayrı bir uç gerekmez.

## Kullanılan kavramlar
- **Service layer**, **optimistic locking**, **pagination** (`skip = (page - 1) × pageSize`), **guard clause**.

## Bağlantılı dosyalar
- `postDrafts.repository.ts`, `posts.repository.ts` (`findPostRecord`, `findPostSlugOwners`)
- `posts.draft.mapper.ts`, `posts.draft.schema.ts`
- `src/shared/drafts.ts`: `toSlugClashes`
