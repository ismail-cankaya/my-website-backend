# `src/shared/errors/AppError.ts`

> **Özet:** API'nin "beklenen" hatalarının ortak sınıfı. Her `AppError` bir HTTP durum kodu (`404`) ve frontend'in tanıyabileceği sabit bir kod (`"NOT_FOUND"`) taşır.

## Ne işe yarar?
Bir servis "bu proje yok" demek istediğinde `res.status(404)` yazmaz; servis HTTP'yi bilmez. Bunun yerine bir hata fırlatır: `throw new NotFoundError("Project not found")`. Hata yukarı çıkar ve `errorHandler` onu yanıta çevirir. Böylece hata yanıtının biçimi tek bir yerde belirlenir.

## Nasıl çalışır? (adım adım)
1. `AppError`, JavaScript'in yerleşik `Error` sınıfını genişletir (**inheritance**). Yığın izi (stack trace) gibi özellikler kendiliğinden gelir.
2. Kurucu tek bir nesne alır: `{ code, message, status }`.
3. `code` ve `status` `readonly`'dir: hata oluşturulduktan sonra değiştirilemez.
4. Özel hatalar (`NotFoundError`, `ValidationError`) bu sınıfı genişletip kendi kod ve durumunu sabitler.

## Kod üzerinden açıklama
```ts
constructor({ code, message, status }: AppErrorOptions) {
  super(message);
  this.name = new.target.name;
```
Parametreler tek bir nesnede: `new AppError({ code: "X", message: "...", status: 400 })`. Üç ayrı sıralı parametre olsaydı `400` ile mesajın yerini karıştırmak kolay olurdu (**named parameters**).

`super(message)` üst sınıfın (`Error`) kurucusunu çağırır. `new.target.name`, gerçekten oluşturulan sınıfın adıdır. `NotFoundError` oluşturulunca `"NotFoundError"` olur ve log'larda hangi hata olduğu görünür.

## Kullanılan kavramlar
- **Custom error class (özel hata sınıfı):** Hatanın türünü `instanceof` ile ayırt etmeyi sağlar.
- **Centralized Error Handling:** Hatayı oluşturan yer ile yanıta çeviren yerin ayrılması.
- **Inheritance (kalıtım):** Bir sınıfın başka bir sınıfın özelliklerini devralması.

## Bağlantılı dosyalar
- `NotFoundError.ts`, `ValidationError.ts`: bu sınıfın özel hâlleri
- `src/shared/middleware/errorHandler.ts`: hatayı yanıta çevirir

## Dikkat
- `message` geliştirici içindir ve İngilizcedir. Ziyaretçiye gösterilecek metni frontend `code`'a göre çevirir; bu yüzden bir kod bir kez yayınlandıktan sonra adı değiştirilmez.
