# `eslint.config.mjs`

> **Özet:** ESLint'in ayar dosyası. ESLint kodu çalıştırmadan okur ve hata riski taşıyan veya kurallarımıza uymayan satırları bulur.

## Ne işe yarar?
`npm run lint` ve her commit öncesi (Husky + lint-staged) çalışır. Örneğin `any` kullanımını, kullanılmayan değişkenleri veya unutulmuş `console.log`'ları yakalar. Hatalar sunucu daha çalışmadan fark edilir.

## Nasıl çalışır? (adım adım)
1. JavaScript'in önerilen kuralları (`@eslint/js`) yüklenir.
2. TypeScript kuralları (`typescript-eslint`) eklenir.
3. Node.js'in genel değişkenleri (`process`, `console`…) tanıtılır; yoksa ESLint onları "tanımsız" sanar.
4. Bizim ek kurallarımız eklenir.
5. En sona `eslint-config-prettier` gelir; biçim kurallarını Prettier'a bırakır.
6. `globalIgnores` ile denetlenmeyecek klasörler belirtilir.

## Kod üzerinden açıklama
```js
languageOptions: { globals: globals.node },
```
Frontend tarayıcıda çalışır (`window`, `document`); backend Node.js'te (`process`, `Buffer`). ESLint'e hangi ortamda olduğumuzu bu satır söyler.

```js
"@typescript-eslint/no-explicit-any": "error",
```
Proje kuralı: `any` yasak. `any`, TypeScript'in tip kontrolünü kapatır. Bilinmeyen veri için `unknown` kullanılıp kontrol edilir.

```js
"no-console": ["warn", { allow: ["warn", "error"] }],
```
Backend'de log'lar `pino` ile yazılır (`src/shared/logger.ts`): her satır JSON, seviyeli ve aranabilir. Unutulmuş `console.log` bu yüzden uyarı verir.

```js
"@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
```
Adı `_` ile başlayan parametre "bilerek kullanılmıyor" demektir. Bazen bir parametre yalnızca imza gerektirdiği için (`errorHandler`'daki `_request`) ya da yalnızca tip bilgisi taşıdığı için (`getValidated`'daki `_schema`) yazılır. Diğer kullanılmayan değişkenler hata olmaya devam eder.

```js
globalIgnores(["dist/**", "coverage/**", "src/generated/**"]),
```
`dist/` derleme çıktısı, `src/generated/` Prisma'nın ürettiği kod: ikisini de biz yazmıyoruz, denetlemek anlamsız.

## Kullanılan kavramlar
- **Linter / static analysis (statik analiz):** Kodu çalıştırmadan okuyup sorun arayan araç.
- **Flat config:** ESLint'in yeni ayar biçimi; ayarlar sırayla uygulanan bir dizidir, sonraki öncekini ezer.

## Bağlantılı dosyalar
- `prettier.config.mjs`: biçim kuralları
- `package.json` → `lint-staged`: commit öncesi yalnızca değişen dosyalarda çalıştırma

## Dikkat
- `prettier` satırı dizinin sonunda kalmalı; araya eklenen yeni ayar Prettier'ın kapattığı bir kuralı geri açabilir.
