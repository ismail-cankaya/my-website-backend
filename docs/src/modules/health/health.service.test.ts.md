# `src/modules/health/health.service.test.ts`

> **Özet:** Health servisinin birim testleri. Veritabanı yerine sahte bir repository kullanır: biri "veritabanı yanıt verdi", diğeri "veritabanı kapalı" durumunu taklit eder.

## Ne işe yarar?
Veritabanını gerçekten kapatmak yavaş ve zahmetli. Sahte repository ile "kapalı veritabanı" durumu milisaniyede denenir ve servisin hata fırlatmadığı kanıtlanır.

## Nasıl çalışır? (adım adım)
1. `vi.mock("./health.repository.js", ...)` repository modülünü tamamen değiştirir; gerçek dosya hiç yüklenmez, Prisma'ya dokunulmaz.
2. `beforeEach` sahte fonksiyonu sıfırlar; testler birbirini etkilemez.
3. İlk test: sahte `pingDatabase` başarıyla biter → rapor `ok`.
4. İkinci test: sahte `pingDatabase` bağlantı hatası fırlatır → rapor `degraded` ve `getHealth` yine **başarıyla** biter (`resolves`).

## Kod üzerinden açıklama
```ts
vi.mock("./health.repository.js", () => ({ pingDatabase: vi.fn() }));
const pingDatabaseMock = vi.mocked(pingDatabase);
```
Vitest `vi.mock` satırını dosyanın en üstüne taşır (**hoisting**); bu yüzden servis içe aktarıldığında repository zaten sahtedir. `vi.mocked` yalnızca tip içindir: TypeScript'e bu fonksiyonun bir sahte olduğunu ve `mockResolvedValue` gibi yöntemleri olduğunu söyler.

```ts
await expect(getHealth()).resolves.toEqual({ status: "degraded", database: "unreachable" });
```
`resolves`: Promise hata fırlatmadan bitmeli. Servis hatayı dışarı sızdırsaydı bu test düşerdi.

## Kullanılan kavramlar
- **Test double / mock (sahte nesne):** Gerçek bağımlılığın yerine geçen, davranışı testte belirlenen nesne.
- **Test pyramid:** Hızlı birim testi burada; gerçek veritabanlı kontrol `test/integration/health.integration.test.ts`'te.

## Bağlantılı dosyalar
- `health.service.ts`: test edilen kod
- `health.repository.ts`: sahtesiyle değiştirilen modül
