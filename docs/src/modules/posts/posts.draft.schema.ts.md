# `src/modules/posts/posts.draft.schema.ts`

> **Özet:** Bir yazı taslağının (blog ya da haber) biçimi, iki seviyede: kaydederken gevşek (`postDraftContentSchema`), yayınlarken sıkı (`postPublishSchema`). Gövde her iki seviyede de tam denetlenir.

## Ne işe yarar?
Taslak veritabanında tek bir `jsonb` sütunudur (`PostDraft.content`). Veritabanı içine ne yazıldığını bilmez; biçimi bu şemalar tanımlar. Proje taslağındaki yaklaşımın aynısı (`projects.draft.schema.ts`).

| Alan | Taslakta | Yayında |
|---|---|---|
| `type` | `"blog"` / `"news"` | aynı |
| `cover` | kapak görseli ya da `null` | zorunlu |
| `slug` | ≤ 200, boş olabilir | `publishedSlugSchema` (`kucuk-harf-ve-tire`) |
| `title`, `excerpt`, `author` | ≤ 200 / 500 / 100, boş olabilir | kırpılmış, boş değil |
| `tags` | en çok 10, her biri ≤ 40 | aynı, boş etiket yok |
| `body` | geçerli Tiptap belgesi | geçerli **ve boş değil** |

## Kod üzerinden açıklama
```ts
body: richTextSchema,
```
Gövde taslakta da tam denetlenir. Editör yalnızca geçerli belge üretir; geçersiz bir belge (bilinmeyen blok, `javascript:` bağlantısı) bir hatadır, "yarım iş" değildir. Böylece veritabanına güvensiz bağlantı hiçbir aşamada giremez (**defense in depth**: frontend de aynı kontrolü yapar).

```ts
body: richTextSchema.refine((body) => !isBlankRichText(body), "Required"),
```
Boş editör (`[{ type: "paragraph" }]`) geçerli bir belgedir ama yazı değildir. `refine` şemaya ek bir kural ekler; hata yolu `translations.en.body` olur, panel doğru alanı işaretler.

```ts
function requiredText(max: number) {
  return z.string().trim().min(1, "Required").max(max);
}
```
`trim()` önce boşlukları atar: `"   "` boş sayılır.

```ts
export type PostDraftContent = z.output<typeof postDraftContentSchema>;
```
Tip şemadan türetilir (**single source of truth**). `z.output`, dönüşümlerden **sonraki** tiptir (ör. `codeBlock`'taki `language: null` atılmış hâli).

## Görsel (Phase 7b)
`image` yüklenen görseldir, `cover` hazır çizimdir. Yayınlamak için ikisinden biri yeter. Bu kural `when: () => true` ile öteki alanlar hatalıyken de çalışır; eksiklerin tamamı bir kerede görünür. `imageAlt` isteğe bağlıdır.

## Kullanılan kavramlar
- **Zod şeması**, **iki seviyeli doğrulama** (taslak / yayın), **defense in depth**, **refine**, **type inference**.

## Bağlantılı dosyalar
- `src/shared/richText.schema.ts`: gövde şeması ve `isBlankRichText`
- `src/shared/slug.ts`: `publishedSlugSchema`
- `posts.draft.mapper.ts`: taslak ↔ yayın satırları
