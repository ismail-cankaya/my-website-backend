# `src/modules/auth/auth.service.test.ts`

> **Özet:** `getSessionUser`'ın birim testleri: güncel sürümlü belirteç kabul ediliyor mu, şifre değişmeden önceki belirteç reddediliyor mu, çerezsiz istek veritabanına gitmeden reddediliyor mu.

## Ne işe yarar?
`users.service.ts` `vi.mock` ile sahtelenir; belirteç gerçek `token.ts` ile imzalanır. Böylece sürüm karşılaştırması veritabanı olmadan sınanır.

## Kod üzerinden açıklama
```ts
findSessionMock.mockResolvedValue({ user: USER, tokenVersion: 1 });
const token = await signSessionToken({ userId: USER.id, tokenVersion: 0 });
await expect(getSessionUser(token)).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
```
Belirteç 0. sürümle imzalanmış, veritabanında sürüm 1 (şifre bir kez değişmiş): imza geçerli olsa da oturum reddedilmeli.

```ts
expect(findSessionMock).not.toHaveBeenCalled();
```
Çerez yoksa veritabanına hiç sorulmaz.

## Kullanılan kavramlar
- **Mock**, **unit test**.

## Bağlantılı dosyalar
- `auth.service.ts`, `token.ts`
