# `test/integration/signIn.ts`

> **Özet:** Admin uçlarını deneyen testler için yardımcı: yeni bir admin hesabı açar, giriş yapar ve oturum çerezini saklayan bir Supertest "ajanı" döndürür.

## Ne işe yarar?
Her admin testi önce giriş yapmalı. Bu adımı her dosyada tekrar yazmak yerine tek bir fonksiyon yapar.

## Kod üzerinden açıklama
```ts
const email = `admin-${randomUUID()}@example.com`;
```
Her çağrı yeni bir hesap açar. Aynı testte iki admin gerekebilir (ikisi aynı taslağı düzenlerken sürüm çakışması).

```ts
const agent = request.agent(app).set("Origin", TEST_ORIGIN);
await agent.post("/api/v1/auth/login").send({ email, password });
```
**Agent**, bir tarayıcı gibi davranır: girişte gelen `Set-Cookie`'yi saklar ve sonraki her isteğe `Cookie` olarak ekler.

```ts
export type Agent = Awaited<ReturnType<typeof signIn>>["agent"];
```
Ajanın tipi, fonksiyonun dönüş tipinden türetilir (`ReturnType` → Promise, `Awaited` → içindeki değer, `["agent"]` → o alan). Yardımcı dosyalar (`adminProjects.ts`, `adminPosts.ts`) bu tiple ajan alır.

## Kullanılan kavramlar
- **Test helper**, **cookie jar** (çerez kavanozu: istemcinin çerezleri sakladığı yer).

## Bağlantılı dosyalar
- `src/modules/users/users.service.ts`: `createAdmin`
- `test/integration/*.admin.integration.test.ts`, `*.publish.integration.test.ts`: kullananlar

## `TEST_ORIGIN` (Phase 6)
API, `/admin` ve `/auth` altındaki yazma isteklerini yalnızca `Origin` başlığı sitenin adresi olduğunda kabul eder (`requireSameOrigin`). `TEST_ORIGIN`, `.env.test.example`'daki `FRONTEND_URL` ile aynıdır. Ajana bir kez `.set("Origin", TEST_ORIGIN)` denince o ajanın **bütün** istekleri başlığı taşır; admin testleri tek tek değişmez. Ajansız istek atan testler (`auth`, `admin`) başlığı kendileri ekler.
