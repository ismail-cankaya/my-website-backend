# `src/modules/health/health.repository.ts`

> **Özet:** Health modülünün veritabanına dokunan tek dosyası. Veritabanına `SELECT 1` sorar; yanıt gelmezse hata fırlatır.

## Ne işe yarar?
`SELECT 1` hiçbir tabloya bakmayan, en küçük SQL sorusudur. Yanıt geldiyse bağlantı kurulabiliyor, kullanıcı adı ve şifre doğru, veritabanı sorgu kabul ediyor demektir.

## Kod üzerinden açıklama
```ts
export async function pingDatabase(): Promise<void> {
  await prisma.$queryRaw`SELECT 1`;
}
```
Sonuç kullanılmaz; önemli olan sorgunun hata vermeden bitmesi. Dönüş tipi `Promise<void>`: "bitti ya da hata fırlattı" dışında bilgi taşımaz. Hatayı burada yakalamayız; ne anlama geldiğine servis karar verir.

## Kullanılan kavramlar
- **Repository Pattern:** Veri erişimi yalnızca `*.repository.ts` dosyalarında. Servis "veritabanı ayakta mı?" diye sorar, nasıl sorulduğunu bilmez. Yarın veritabanı değişse yalnızca bu dosya değişir.
- **Layered architecture:** `routes → controller → service → repository` zincirinin en alt halkası.

## Bağlantılı dosyalar
- `src/database/prisma.ts`: kullanılan istemci
- `health.service.ts`: bu fonksiyonu çağırır
