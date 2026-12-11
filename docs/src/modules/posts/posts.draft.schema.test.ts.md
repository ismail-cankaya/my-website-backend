# `src/modules/posts/posts.draft.schema.test.ts`

> **Özet:** Yazı taslağı şemalarının birim testleri: yarım taslak kaydedilebilir, `javascript:` bağlantısı taslakta bile reddedilir, bilinmeyen tür reddedilir; yayın şeması boş gövdeyi, eksik kapağı ve boş metni doğru yolla bildirir.

## Kod üzerinden açıklama
```ts
const EMPTY_BODY = { type: "doc", content: [{ type: "paragraph" }] };
```
Tiptap'ın boş editörü tam olarak budur. Taslakta geçerlidir, yayında `translations.en.body` hatası verir.

```ts
function publishErrorPaths(content: unknown): string[] { … issue.path.join(".") … }
```
Zod hata yollarını dizi olarak verir (`["translations", "tr", "title"]`); API'nin `details[].path` biçimi gibi noktayla birleştirilir. Testler tam listeyi karşılaştırır: beklenmeyen ek bir hata da yakalanır.

## Bağlantılı dosyalar
- `posts.draft.schema.ts`
