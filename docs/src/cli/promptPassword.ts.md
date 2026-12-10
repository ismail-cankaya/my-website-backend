# `src/cli/promptPassword.ts`

> **Özet:** Komut satırında yeni şifreyi iki kez soran fonksiyon (`promptNewPassword`). Terminalde yazılan karakterler ekranda görünmez; iki şifre eşleşmezse hata verir.

## Ne işe yarar?
```
Password:
Password again:
Admin account created: admin@example.com
```
İki kez sormak yazım hatasına karşıdır: göremediğin bir şifreyi yanlış yazarsan hesabına giremezdin.

## Nasıl çalışır? (adım adım)
1. `createMutableOutput` ekrana yazan ama istenince susturulabilen bir çıkış akışı kurar.
2. `readline` arayüzü bu akışa bağlanır. Terminalde `readline` yazılan her karakteri çıkışa yansıtır (echo); çıkış susturulduğu için şifre görünmez.
3. Soru metni doğrudan ekrana yazılır, sonra çıkış susturulur, bir satır beklenir, çıkış açılır.
4. İki yanıt karşılaştırılır.

## Kod üzerinden açıklama
```ts
const lines = reader[Symbol.asyncIterator]();
const line = await lines.next();
```
Satırlar `readline`'ın **async iterator**'ı ile okunur. Neden `question()` değil? Şifre borudan verildiğinde (`printf "…\n…\n" | npm run admin:create …`) iki satır tek parça hâlinde gelir. `question()` yalnızca çağrıldıktan **sonra** gelen satırı yakalar; ikinci satır, ikinci soru sorulmadan okunup kaybolur ve komut sonsuza kadar bekler. Iterator gelen satırları sıraya koyar, hiçbiri kaybolmaz.

```ts
if (line.done) throw new Error("No password was given");
```
Girdi bittiyse (boş boru, `Ctrl+D`) beklemek yerine açık bir hata verilir.

## Kullanılan kavramlar
- **Stream (akış):** Verinin parça parça aktığı yapı; `stdin` girdi, `stdout` çıktı akışıdır.
- **TTY:** Gerçek bir terminal. `process.stdin.isTTY` girdinin terminalden mi borudan mı geldiğini söyler.
- **Async iterator:** `for await` ile ya da `next()` ile sırayla okunan, değerleri bekleyen yapı.

## Bağlantılı dosyalar
- `create-admin.ts`, `set-admin-password.ts`: kullananlar

## Dikkat
- Git Bash (mintty) gibi bazı Windows terminalleri Node'a gerçek bir TTY olarak görünmez; orada yazılan karakterler görünebilir. Windows Terminal, PowerShell ya da `winpty npm run …` ile görünmez.
