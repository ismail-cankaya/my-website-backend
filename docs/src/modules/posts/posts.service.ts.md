# `src/modules/posts/posts.service.ts`

> **Özet:** Yazılar modülünün iş kuralları: sayfa numarasını veritabanı sorgusuna çevirir, listeyi ve tek yazıyı istenen dilde verir.

## Ne işe yarar?
Controller'dan `{ locale, type, page, pageSize }` gelir. Service bunu veritabanının anladığı dile çevirir:

| Gelen | Repository'ye giden |
|---|---|
| `type: "news"` | `type: "NEWS"` |
| `page: 3, pageSize: 12` | `skip: 24, take: 12` (ilk iki sayfanın 24 yazısını atla, 12 al) |

Dönüşte kayıtları mapper ile tek dile çevirir ve `meta`'yı ekler.

## Kod üzerinden açıklama
```ts
skip: (page - 1) * pageSize,
```
Sayfalar 1'den başlar; 1. sayfa hiçbir şey atlamaz. Son sayfadan sonrası istenirse veritabanı boş liste döner; bu bir hata değildir, `meta.total` yine doğrudur.

```ts
if (!record) throw new NotFoundError("Post not found");
```
Slug herhangi bir dilden ve herhangi bir türden gelebilir. Yanıttaki `type` ve `slugs` ile frontend, `/haberler` altında istenmiş bir blog yazısını ya da yanlış dildeki bir adresi doğru sayfaya yönlendirir.

## Kullanılan kavramlar
- **Service layer**, **offset pagination**.

## Bağlantılı dosyalar
- `posts.repository.ts`, `posts.mapper.ts`, `posts.controller.ts`, `posts.service.test.ts`
