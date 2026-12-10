# `src/modules/auth/token.test.ts`

> **Özet:** Oturum belirtecinin testleri: geçerli belirteç geri okunuyor mu; süresi dolmuş, başka anahtarla imzalanmış, imzasız ve bozuk belirteçler reddediliyor mu.

## Kod üzerinden açıklama
```ts
vi.useFakeTimers();
const token = await signSessionToken(CLAIMS);
vi.advanceTimersByTime((SESSION_TTL_SECONDS + 1) * 1000);
```
**Sahte saat:** 8 saat beklemek yerine Vitest'in saatini ileri alırız. Belirteç "8 saat + 1 saniye sonra" doğrulanır ve reddedilmelidir. `afterEach` gerçek saate geri döner.

```ts
const header = toBase64Url({ alg: "none", typ: "JWT" });
await expect(verifySessionToken(`${header}.${payload}.`)).resolves.toBeNull();
```
`alg: none` saldırısının elle kurulmuş hâli: içerik doğru, ama imza yok. Reddedilmelidir.

## Kullanılan kavramlar
- **Fake timers**, **negative testing (olumsuz test):** Sistemin yanlış girdiyi reddettiğini göstermek.

## Bağlantılı dosyalar
- `token.ts`
