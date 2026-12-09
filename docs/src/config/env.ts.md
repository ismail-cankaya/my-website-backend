# `src/config/env.ts`

> **Özet:** Uygulamanın ayarlarını (port, veritabanı adresi, frontend adresi…) ortam değişkenlerinden okur ve açılışta bir kez doğrular. Bir ayar eksik ya da hatalıysa uygulama hiç açılmaz ve hangi ayarın sorunlu olduğunu yazar.

## Ne işe yarar?
Ayarlar koda yazılmaz; her ortamda (geliştirme, test, canlı) farklıdır ve şifre içerebilir. Bu yüzden **ortam değişkenlerinden** (`process.env`) okunur. Yerelde bu değerler `.env` dosyasından gelir (`npm run dev` → `--env-file-if-exists=.env`).

`process.env`'deki her şey metindir ve eksik olabilir. Bu dosya o belirsiz veriyi bir kez kontrol eder ve uygulamanın geri kalanına tipli, güvenilir bir `env` nesnesi verir. Başka hiçbir dosya `process.env`'i doğrudan okumaz.

## Nasıl çalışır? (adım adım)
1. `envSchema`, her ayarın kuralını Zod ile tanımlar.
2. `parseEnv(source)` verilen nesneyi bu şemaya göre kontrol eder.
3. Her şey doğruysa varsayılanları doldurulmuş, doğru tipte bir nesne döner (`PORT` artık metin değil sayı).
4. Hata varsa **bütün** hatalı alanları tek mesajda listeleyen bir `Error` fırlatır.
5. Dosyanın sonunda `env = parseEnv(process.env)` çalışır. Dosya ilk içe aktarıldığında, yani uygulama açılırken, doğrulama bir kez yapılır.

## Kod üzerinden açıklama
```ts
PORT: z.coerce.number().int().positive().default(4000),
```
`coerce` (zorlama): `"4000"` metnini `4000` sayısına çevirir. Sonra tam sayı ve pozitif mi diye bakar. Değer hiç verilmemişse `4000` kullanılır. `"four thousand"` sayıya çevrilemez, doğrulama düşer.

```ts
DATABASE_URL: z.url(),
FRONTEND_URL: z.url(),
```
Zorunlu alanlar: varsayılan yok. `"localhost"` gibi şemasız bir metin geçerli adres sayılmaz (`http://localhost:3000` olmalı).

```ts
export type Env = z.infer<typeof envSchema>;
```
Tip elle yazılmaz, şemadan çıkarılır (**type inference**). Şemaya alan eklenince tip kendiliğinden güncellenir; ikisi birbirinden kopamaz.

```ts
throw new Error(`Invalid environment: ${describeIssues(result.error.issues)}`);
```
`safeParse` hata fırlatmak yerine sonucu döndürür; böylece mesajı biz biçimlendiririz. Örnek çıktı: `Invalid environment: DATABASE_URL (Invalid input: expected string, received undefined), FRONTEND_URL (...)`. Kullanıcı ilk hatayı düzeltip ikincisini görmek için yeniden denemek zorunda kalmaz.

```ts
export const env = parseEnv(process.env);
```
Test edilebilirlik için iki parça var: `parseEnv` saf bir fonksiyondur, testler ona istediği nesneyi verir. `env` ise gerçek uygulamanın kullandığı sonuçtur.

## Kullanılan kavramlar
- **Fail Fast (erken çökme):** Yanlış yapılandırma ilk istekte değil, açılışta yakalanır. Yarı çalışan bir sunucu, hiç açılmayan bir sunucudan daha tehlikelidir.
- **Twelve-Factor App, "Config" ilkesi:** Ayarlar koddan ayrı, ortamda tutulur.
- **Schema validation:** Dışarıdan gelen veriyi tek bir kural tanımıyla kontrol etmek (Zod; frontend'deki iletişim formunda da kullanılıyor).
- **Pure function (saf fonksiyon):** `parseEnv` yalnızca aldığı girdiye bakar, dış dünyayı değiştirmez; bu yüzden kolay test edilir.

## Bağlantılı dosyalar
- `src/config/env.test.ts`: doğrulamanın testleri
- `.env.example`: hangi ayarların gerektiğini gösteren örnek dosya
- `vitest.config.mts`: testler için geçerli bir ortam sağlar

## Dikkat
- Yeni bir ayar eklerken üç yeri güncelle: `envSchema`, `.env.example`, bu rehber.
- `env` dosya yüklenince hesaplanır. Bu yüzden testlerde `process.env`'i sonradan değiştirmek `env`'i değiştirmez; test için `parseEnv` çağrılır.
