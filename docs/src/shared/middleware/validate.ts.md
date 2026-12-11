# `src/shared/middleware/validate.ts`

> **Özet:** İsteğin adres parametrelerini, sorgusunu ve gövdesini controller'dan **önce** Zod şemalarıyla kontrol eden middleware. Kurala uymayan istek `400 VALIDATION_ERROR` ile burada biter.

## Ne işe yarar?
Bir route şöyle yazılır:

```ts
projectsRouter.get("/", validate({ query: listProjectsQuerySchema }), listProjects);
```

Controller çalıştığında `locale`'in `"tr"` ya da `"en"` olduğu, `page`'in pozitif bir tam sayı olduğu kesindir. Kontrol her controller'a tek tek yazılmaz; içeri giren her veri sınırda bir kez denetlenir.

## Nasıl çalışır? (adım adım)
1. `validate({ params, query, body })` hangi parçaların hangi şemayla denetleneceğini alır ve bir middleware döner.
2. Her parça `safeParse` ile denetlenir. `safeParse` hata fırlatmaz, sonucu döner; böylece **bütün** hatalı alanlar toplanır, kullanıcı hepsini bir kerede görür.
3. Hata varsa `ValidationError("Invalid request", details)` fırlatılır; `errorHandler` yanıtlar.
4. Hata yoksa dönüştürülmüş değerler (`"2"` → `2`) `response.locals.validated`'a yazılır ve sıradaki fonksiyon çağrılır.
5. Controller değeri `getValidated(response, "query", listProjectsQuerySchema)` ile tipli olarak okur.

## Kod üzerinden açıklama
```ts
response.locals.validated = validated;
```
Neden `request.query`'nin üzerine yazmıyoruz? Express 5'te `req.query` **salt okunurdur** (her okunuşta adresten yeniden hesaplanır). `res.locals`, Express'in bir isteğe ait verileri middleware'ler arasında taşımak için ayırdığı alandır.

```ts
declare global {
  namespace Express {
    interface Locals { validated?: Partial<Record<PartName, unknown>>; }
  }
}
```
**Declaration merging:** Express'in kendi `Locals` tipine yeni bir alan eklenir. Böylece `response.locals.validated` yazımı TypeScript'te tanınır. Değer `unknown`'dır; tipini `getValidated` verir.

```ts
export function toErrorDetails(issues: z.core.$ZodIssue[]): ErrorDetail[]
```
Zod'un hata listesini API'nin `details` biçimine çevirir: `{ path: "translations.en.title", message }`. Phase 5b'de dışa açıldı: "yayınla" ucu, istekte değil veritabanındaki taslakta bulunan eksikleri de aynı biçimde bildirir.

```ts
export function getValidated<Schema extends z.ZodType>(response, part, _schema: Schema): z.output<Schema>
```
**Generic (tip parametresi):** Fonksiyon hangi şemayla çağrılırsa dönüş tipi o şemanın çıktısıdır: `{ locale: "tr" | "en"; featured?: boolean }`. Değer zaten `validate`'te aynı şemayla üretildiği için tip ile değer örtüşür; `_schema` yalnızca tipi taşır, ikinci kez çalıştırılmaz. Route'ta `validate` unutulmuşsa değer yoktur ve bir programcı hatası (`Error` → 500) fırlatılır; böylece hata ilk testte görünür.

```ts
issue.path.join(".")
```
Zod hatalı alanın yolunu dizi olarak verir: `["translations", 0, "title"]` → `"translations.0.title"`. Gövdenin kendisi hiç yoksa yol boştur: `""`.

## Kullanılan kavramlar
- **Validation at the Boundary (sınırda doğrulama):** Dışarıdan gelen veri sisteme girerken bir kez kontrol edilir; içeride güvenle kullanılır.
- **DTO (Data Transfer Object):** Zod şeması, isteğin beklenen şeklinin tanımıdır.
- **Higher-order function:** `validate` bir fonksiyon döndüren fonksiyondur; ayarları alır, middleware üretir.
- **Generic:** Tipin çağrı anında belirlenmesi.

## Bağlantılı dosyalar
- `src/shared/errors/ValidationError.ts`: fırlatılan hata
- `validate.test.ts`: testleri
- `src/modules/*/*.schema.ts`: kullanılan şemalar

## Dikkat
- `getValidated`'a route'taki şemanın **aynısı** verilmelidir. Farklı bir şema verilirse TypeScript yanlış tipi kabul eder; değer o şemayla üretilmemiştir.
