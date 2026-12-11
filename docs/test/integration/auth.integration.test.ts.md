# `test/integration/auth.integration.test.ts`

> **Özet:** Giriş uçlarının gerçek test veritabanıyla testleri: giriş ve çerez ayarları, aynı hata yanıtı, büyük harfli e-posta, bozuk gövdeler, hız sınırı, `me`, şifre değişince ve kullanıcı silinince oturumun düşmesi, sahte çerezler, çıkış.

## Nasıl çalışır? (adım adım)
1. Her testten önce veritabanı boşaltılır ve `createAdmin` ile bir admin açılır (gerçek argon2).
2. Testler `createApp()` ile kendi uygulamalarını kurar; böylece her birinin hız sınırı sayacı sıfırdan başlar.
3. `getSessionCookie` yanıttaki `Set-Cookie`'den tarayıcının geri göndereceği kısmı (`session=…`) alır.

## Kod üzerinden açıklama
```ts
expect(unknownEmail.status).toBe(wrongPassword.status);
expect(unknownEmail.body).toEqual(wrongPassword.body);
```
Yanlış şifre ile kayıtlı olmayan e-posta **birebir aynı** yanıtı almalı. Farklı olsaydı dışarıdan hangi e-postaların kayıtlı olduğu öğrenilebilirdi.

```ts
for (let attempt = 1; attempt <= 5; attempt += 1) { … expect(response.status).toBe(401); }
const sixth = await signIn(app);           // doğru şifreyle
expect(sixth.status).toBe(429);
expect((await signIn(createApp())).status).toBe(200);
```
5 yanlış denemeden sonra doğru şifre bile engellenir: sınır "denemeyi" durdurur, şifreyi bilen saldırganı ayırt etmez. Son satır, yeni bir uygulamanın kendi sayacıyla başladığını gösterir.

```ts
await changePassword({ email: EMAIL, password: "a brand new password" });
expect((await request(app).get(ME).set("Cookie", cookie)).status).toBe(401);
```
Şifre değişince elde kalan eski çerez artık işe yaramaz.

```ts
for (const token of ["abc", forged, unsigned]) { … expect(response.status).toBe(401); }
```
Çöp değer, başka anahtarla imzalanmış belirteç ve imzasız (`alg: none`) belirteç: hepsi 401, hiçbiri 500 değil.

```ts
.type("form").send(`email=${EMAIL}&password=${PASSWORD}`)
```
Form biçimindeki (`application/x-www-form-urlencoded`) gövde kabul edilmez: API yalnızca JSON okur, gövde boş sayılır ve 400 döner. Bu aynı zamanda CSRF'e karşı bir katmandır: başka bir sitedeki HTML formu JSON gönderemez.

## Kullanılan kavramlar
- **Integration test**, **user enumeration**, **rate limiting**, **session invalidation**, **CSRF**.

## Bağlantılı dosyalar
- `src/modules/auth/`, `src/modules/auth/requireAuth.ts`, `rateLimit.ts`
- `src/modules/users/users.service.ts`: hesap açma ve şifre değiştirme

## Phase 6 değişiklikleri
- Girişteki çerez beklentisi `Path=/` oldu (site ve API aynı adreste; `/admin` sayfaları da çerezi görmeli).
- Giriş ve çıkış istekleri `Origin: TEST_ORIGIN` başlığıyla atılır (`signIn.ts`). Başlık olmasaydı API `403 FORBIDDEN_ORIGIN` verirdi; bu kural `sameOrigin.integration.test.ts`'te ayrıca sınanır.
