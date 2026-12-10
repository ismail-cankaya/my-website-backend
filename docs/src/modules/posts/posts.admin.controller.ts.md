# `src/modules/posts/posts.admin.controller.ts`

> **Özet:** Admin yazı uçlarının HTTP katmanı: doğrulanmış girdiyi okur, giriş yapmış admin'i alır, servisi çağırır, yanıtı yazar. Proje controller'ıyla aynı düzende.

## Kod üzerinden açıklama
```ts
const query = getValidated(response, "query", listAdminPostsQuerySchema);
const { posts, meta } = await listAdminPosts(query);
response.json({ data: posts, meta });
```
Liste yanıtı herkese açık yazı listesiyle aynı biçimdedir: `data` ve sayfa bilgisi `meta`. Panel `meta.total`'dan sayfa sayısını hesaplar.

```ts
const user = getAuthenticatedUser(response);
```
Kimin kaydettiği oturumdan gelir, istekten değil.

Yanıt kodları: oluşturma `201`, silme `204` (gövdesiz), ötekiler `200` ve yazının yeni hâli.

## Kullanılan kavramlar
- **Thin controller**, **HTTP 200 / 201 / 204**.

## Bağlantılı dosyalar
- `posts.admin.routes.ts`, `posts.admin.service.ts`, `src/modules/auth/requireAuth.ts`
