# `src/shared/middleware/errorHandler.ts`

> **Özet:** Uygulamadaki her hatayı tek biçimde yanıta çeviren yer: `{ "error": { "code": "...", "message": "..." } }`. Beklenmeyen bir hatanın ayrıntısını asla yanıta koymaz, yalnızca log'a yazar.

## Ne işe yarar?
Bir route, servis ya da Express'in kendisi hata fırlattığında istek buraya gelir. Üç tür hata ayırt edilir:

| Hata | Yanıt |
|---|---|
| `AppError` (ör. `NotFoundError`) | Kendi durumu ve kodu: `404 NOT_FOUND` |
| `express.json()`'ın gövde hataları | Bozuk JSON → `400 INVALID_JSON`, sınırdan büyük (herkese açık uçlarda 100 KB, admin uçlarında 1 MB) → `413 PAYLOAD_TOO_LARGE` |
| İsteğin neden olduğu diğer hatalar (`status` 4xx + `expose: true`) | Desteklenmeyen karakter kümesi veya sıkıştırma → `415 UNSUPPORTED_MEDIA_TYPE`, diğerleri → kendi 4xx durumu + `BAD_REQUEST` |
| Çözülemeyen adres (`/projects/%ZZ`): router'ın `URIError`'ı | `400 BAD_REQUEST` |
| Geri kalan her şey | `500 INTERNAL_ERROR`, mesaj hep aynı: `"Internal server error"` |

## Nasıl çalışır? (adım adım)
1. Yanıt zaten gönderilmeye başlandıysa (`headersSent`) hata Express'e bırakılır; yarım yanıtın üzerine yeni yanıt yazılamaz.
2. `toAppError` hatayı bir `AppError`'a çevirir.
3. Hata beklenmeyense önce `logger.error` ile log'a yazılır, sonra genel 500 hatası seçilir.
4. Yanıt `status(...).json(...)` ile gönderilir.

## Kod üzerinden açıklama
```ts
export function errorHandler(error: unknown, _request: Request, response: Response, next: NextFunction)
```
Express bir middleware'in hata işleyici olduğunu **parametre sayısından** anlar: dört parametre (`error, req, res, next`) varsa hata işleyicidir. `_request` kullanılmadığı hâlde bu yüzden yazılır; baştaki `_` "bilerek kullanılmıyor" demektir.

`error` tipi `unknown`: JavaScript'te her şey fırlatılabilir (metin, sayı…). `unknown`, kontrol etmeden kullanmaya izin vermez.

```ts
if (typeof error !== "object" || error === null || !("type" in error)) return undefined;
return typeof error.type === "string" ? BODY_PARSER_ERRORS[error.type] : undefined;
```
`express.json()` hatalarını sınıfla değil `type` alanıyla işaretler (`"entity.parse.failed"`). Bu satırlar `unknown` bir değeri adım adım daraltır (**type narrowing**): önce nesne mi, sonra `type` alanı var mı, sonra metin mi.

```ts
logger.error({ err: error }, "Unhandled error");
return internalError;
```
```ts
if (typeof error.status !== "number" || error.expose !== true) return undefined;
if (error.status < 400 || error.status > 499) return undefined;
```
Express ve middleware'leri (`http-errors` paketi) isteğin yol açtığı hatalara bir `status` (ör. `415`) ve `expose: true` ("bu hata istemciye gösterilebilir") ekler. Bunları tek tek saymak yerine bu işarete bakılır: yarın başka bir middleware'in 4xx hatası da kendiliğinden doğru yanıtlanır. Bu kontrol olmasaydı, `charset=latin1` gibi istemcinin hatası `500` olarak döner, log'a "sunucu hatası" diye yazılır ve izleme araçları yanlış alarm verirdi. Mesaj yine bizimdir (genel ve İngilizce); kütüphanenin mesajı yanıta konmaz.

```ts
error: details ? { code, message, details } : { code, message },
```
`details` yalnızca hatada varsa yanıta eklenir. `NotFoundError` yanıtında `details` anahtarı hiç bulunmaz (boş dizi ya da `undefined` değil).

```ts
if (error instanceof URIError) return malformedAddress;
```
Adresteki `%` işaretinden sonra iki onaltılık rakam gelir (`%C3%A7` = `ç`). `%ZZ` gibi bozuk bir dizi çözülemez; Express'in router'ı `status: 400` taşıyan bir `URIError` fırlatır ama `expose` işaretini koymaz, bu yüzden yukarıdaki genel kurala uymaz. Ayrıca yakalanmasaydı herkesin yazabileceği bir adres `500` ve log'da "Unhandled error" üretirdi (Phase 5a son gözden geçirmesinde bulundu).

**Bilgi sızıntısını önleme:** Bir veritabanı hatası tablo adlarını, bir kütüphane hatası dosya yollarını içerebilir. Bunlar saldırgana sistemin içini gösterir. Ayrıntı log'a gider (geliştirici görür), yanıta yalnızca genel mesaj gider (ziyaretçi görür).

## Kullanılan kavramlar
- **Centralized Error Handling:** Hata yanıtının biçimi tek bir dosyada.
- **Error-handling middleware:** Express'te dört parametreli özel middleware.
- **Type narrowing:** `unknown` bir değerin türünü kontrollerle daraltmak.
- **Information disclosure (bilgi ifşası):** OWASP'ın güvenlik riskleri arasında; hata ayrıntısının dışarı sızması.

## Bağlantılı dosyalar
- `src/shared/errors/`: `AppError` ve özel hatalar
- `src/app.ts`: bu middleware'i zincirin en sonuna ekler
- `errorHandler.test.ts`: testleri

## Dikkat
- Express 5, `async` route'lardaki hataları (reddedilen Promise) kendiliğinden buraya iletir. Bu yüzden controller'larda `try/catch` ya da ayrı bir "async sarmalayıcı" yazılmaz.
- Yeni bir hata türü eklemek için `AppError`'dan yeni bir sınıf türetmek yeterli; bu dosya değişmez.
