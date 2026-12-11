# `src/modules/posts/postDrafts.repository.ts`

> **Özet:** Yazı taslaklarının veritabanı erişimi: süzülmüş ve sayfalanmış liste, tek taslak, yeni taslak, kaydetme, yayınlama (yayın satırlarını yazma), yayından kaldırma, değişiklikleri atma, silme. Proje taslaklarıyla aynı düzende (`projectDrafts.repository.ts`); farkları aşağıda.

## Ne işe yarar?
| Fonksiyon | Ne yapar |
|---|---|
| `findPostDrafts` | Bir sayfa taslak (tür ve durum süzgeciyle), son değişen önce; toplam sayıyla |
| `findPostDraft` | Tek taslak, yoksa `null` |
| `createPostDraft` | Yeni taslak (yazılarda sıra yok) |
| `savePostDraft` | Taslağı yalnızca `version` hâlâ aynıysa kaydeder (**optimistic locking**) |
| `writePublishedPost` | Yayın satırlarını taslaktan yazar, tek transaction'da; `"published"`, `"edit-conflict"` ya da `"slug-taken"` döner |
| `unpublishPostRow` | Yayındaki satırı `DRAFT` yapar (satırlar durur) |
| `restorePostDraft` | Taslağa yayındaki içeriği geri yazar |
| `deletePostDraft` | Taslağı siler; yayın kopyası ve çevirileri cascade ile gider |

## Kod üzerinden açıklama
```ts
content: type ? { path: ["type"], equals: type } : undefined,
```
**JSON yolu ile süzme.** Yazının türü taslağın `jsonb` sütununun içinde (`content.type`). Prisma, PostgreSQL'de JSON içindeki bir alana göre süzmeye izin verir: "`content` içindeki `type` alanı `blog`'a eşit olanlar". Değer `undefined` ise Prisma o koşulu hiç eklemez; süzgeç verilmemişse bütün türler gelir.

```ts
const STATUS_WHERE = {
  draft: { is: null },
  published: { is: { status: "PUBLISHED" } },
  unpublished: { is: { status: "DRAFT" } },
} satisfies Record<DraftStatus, …>;
```
Panelin durum süzgeci, yayın kopyası üzerine bir koşuldur: kopya yoksa `draft`, varsa durumuna göre `published` / `unpublished`. `toDraftState`'teki kuralın veritabanı sorgusu hâli. `Record<DraftStatus, …>` her durumun karşılığı olduğunu derleyiciye denetletir; yeni bir durum eklenirse burası derlenmez.

```ts
orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
```
Son değişen önce: panelde en son üzerinde çalışılan yazı en üstte. İkinci ölçüt `id`, aynı anda değişen iki yazının sayfalar arasında yer değiştirmesini önler (**stable ordering**).

```ts
const [records, total] = await prisma.$transaction([ findMany(…), count(…) ]);
```
Sayfa ve toplam aynı anda okunur; arada eklenen bir yazı ikisini tutarsız yapamaz.

Yayınlama, `StaleVersion` ile geri alma, `P2002`'nin `"slug-taken"`'a çevrilmesi ve ilk yayın tarihinin korunması proje taslaklarındakiyle aynıdır; ayrıntı `projectDrafts.repository.ts.md`'de. Yazılarda rakam (metric) ve sıra yoktur; yalnızca çeviriler silinip yeniden yazılır.

## Kullanılan kavramlar
- **Repository Pattern**, **optimistic locking**, **transaction / rollback**, **JSON path filter**, **stable ordering**, **least privilege** (`updatedBy` yalnızca `id` ve `name`).

## Bağlantılı dosyalar
- `posts.admin.service.ts`: kullanan
- `posts.draft.mapper.ts`: `PostDraftRecord`'u panel yanıtına çevirir, `PostRows` üretir
- `src/shared/drafts.ts`: `DraftStatus`
