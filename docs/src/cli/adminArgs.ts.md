# `src/cli/adminArgs.ts`

> **Özet:** Admin komutlarının satırdaki bayraklarını (`--email`, `--name`) okuyan fonksiyon. Eksik bayrakta anlaşılır bir hata verir.

## Ne işe yarar?
```bash
npm run admin:create -- --email admin@example.com --name "Ad Soyad"
```
`--` işareti, ardından gelenlerin npm'e değil betiğe ait olduğunu söyler. Betik bu bayrakları `parseAdminArgs` ile okur.

## Kod üzerinden açıklama
```ts
const { values } = parseArgs({ args: argv, options: { email: { type: "string" }, name: { type: "string" } } });
```
`parseArgs` Node.js'in yerleşik bayrak okuyucusudur; ek paket gerekmez. Tanınmayan bir bayrak (`--emial`) hata verir, yazım hatası sessizce yok sayılmaz.

```ts
if (!email) throw new Error("Missing --email");
```
Boş ya da yalnızca boşluktan oluşan değer de eksik sayılır.

**Şifre neden bayrak değil?** `--password gizli` yazılsaydı şifre terminal geçmişinde (`history`) ve çalışan süreçlerin listesinde görünürdü. Şifre ayrı olarak sorulur (`promptPassword.ts`).

## Kullanılan kavramlar
- **CLI (Command Line Interface)**, **command-line flags (bayraklar)**.

## Bağlantılı dosyalar
- `create-admin.ts`, `set-admin-password.ts`: kullananlar
- `adminArgs.test.ts`: testleri
