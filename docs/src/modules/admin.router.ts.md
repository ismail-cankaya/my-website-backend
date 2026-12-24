# `src/modules/admin.router.ts`

> **Özet:** `/api/v1/admin` altındaki bütün uçların ortak girişi. Önce oturumu denetler (`requireAuth`), sonra gövdeyi 1 MB'a kadar okur, sonra projelerin ve yazıların admin route'larına yönlendirir.

## Ne işe yarar?
Admin uçlarının hepsi giriş ister. Koruma her route'a tek tek eklenseydi biri unutulabilirdi; burada router'ın başında **bir kez** eklenir ve altındaki her uç korunur (**secure by default**).

## Nasıl çalışır? (adım adım)
1. `requireAuth`: geçerli oturum çerezi yoksa `401 UNAUTHENTICATED`; istek burada biter.
2. `express.json({ limit: "1mb" })`: gövdeyi okur. İki dilde uzun bir yazı gövdesi 100 KB'ı geçebilir; admin uçları bu yüzden daha büyük gövde kabul eder.
3. `/projects` → `projectsAdminRouter`, `/posts` → `postsAdminRouter`.

## Kod üzerinden açıklama
```ts
adminRouter.use(requireAuth);
adminRouter.use(express.json({ limit: ADMIN_BODY_LIMIT }));
```
Sıra önemli: oturum **önce** denetlenir. Tersi olsaydı giriş yapmamış biri 1 MB'lık gövdeler göndererek sunucuya boşuna iş yaptırabilirdi. Oturum kontrolü gövdeye bakmaz, yalnızca çereze bakar.

## Dosyalar (Phase 7b)
`/media` da bu router'a bağlıdır. `express.json()` yalnızca JSON gövdeyi okur; dosyanın gövdesini kendi route'undaki `express.raw()` okur.

## Phase 7c
`/messages` gelen kutusu eklendi.

## Phase 7e: profil
`/profile` panel uçları eklendi.

## Kullanılan kavramlar
- **Secure by default**, **Middleware Pattern**, **DoS (hizmet engelleme) önlemi**: kimliği doğrulanmamış isteğe pahalı iş yaptırmamak.

## Bağlantılı dosyalar
- `src/modules/router.ts`: bu router'ı `/admin`'e bağlar
- `src/modules/auth/requireAuth.ts`: oturum kontrolü
- `src/modules/projects/projects.admin.routes.ts`: `/projects`
- `src/modules/posts/posts.admin.routes.ts`: `/posts`
- `test/integration/admin.integration.test.ts`: testleri
