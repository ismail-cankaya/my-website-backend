# `src/cli/create-admin.ts`

> **Özet:** `npm run admin:create` komutu: yeni bir admin hesabı açar. Sitede kayıt ekranı yoktur; hesaplar yalnızca bu komutla açılır (Phase 5a, Karar 2 → A).

## Kullanım
```bash
npm run admin:create -- --email admin@example.com --name "Ad Soyad"
Password:
Password again:
Admin account created: admin@example.com
```
Kurallar: e-posta geçerli olmalı (küçük harfe çevrilerek kaydedilir), şifre en az 12 karakter, aynı e-postayla ikinci hesap açılmaz.

Canlı sunucuda derlenmiş hâli çalıştırılır: `node --env-file=.env dist/cli/create-admin.js --email … --name …`.

## Kod üzerinden açıklama
```ts
await runCommand(async () => {
  const { email, name = "" } = parseAdminArgs(process.argv.slice(2), ["email", "name"]);
  const password = await promptNewPassword();
  const admin = await createAdmin({ email, name, password });
  return `Admin account created: ${admin.email}`;
});
```
- `process.argv.slice(2)`: ilk iki eleman Node'un ve betiğin yoludur; bayraklar sonrasındadır.
- `name = ""`: `parseAdminArgs` `name`'i zorunlu tuttuğu için burada hep doludur; varsayılan değer yalnızca tipi (`string | undefined` → `string`) daraltır.
- Betik kendi kuralını yazmaz; `users.service.ts`'teki `createAdmin`'i çağırır. Kurallar tek yerde kalır (**Layered Architecture**: `cli → service → repository`).
- **Top-level await:** ESM modüllerinde `await` fonksiyon dışında da yazılabilir.

## Kullanılan kavramlar
- **CLI**, **Layered Architecture**, **top-level await**.

## Bağlantılı dosyalar
- `adminArgs.ts`, `promptPassword.ts`, `runCommand.ts`
- `src/modules/users/users.service.ts` → `createAdmin`
