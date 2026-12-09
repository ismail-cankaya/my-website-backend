# `prettier.config.mjs`

> **Özet:** Kod biçimlendirici Prettier'ın ayarları. Satır uzunluğu, tırnak tipi ve sondaki virgül gibi kararlar burada verilir; böylece tüm kod aynı görünür.

## Ne işe yarar?
Biçim tartışmalarını ortadan kaldırır. Kim yazarsa yazsın, commit öncesi Prettier dosyayı aynı biçime sokar (`npm run format` veya lint-staged). Ayarlar frontend ile birebir aynıdır; iki repo aynı görünür.

## Kod üzerinden açıklama
```js
printWidth: 100,      // bir satır en fazla ~100 karakter
singleQuote: false,   // "çift tırnak"
trailingComma: "all", // çok satırlı listelerin son öğesinden sonra da virgül
```
`trailingComma: "all"` sayesinde listeye yeni öğe eklendiğinde git farkında yalnızca yeni satır görünür, bir önceki satır "virgül eklendi" diye değişmiş görünmez.

`/** @type {import("prettier").Config} */` satırı bir **JSDoc tip açıklamasıdır**: dosya JavaScript olsa da editör ayarları otomatik tamamlar ve hatalı anahtarı işaretler.

## Kullanılan kavramlar
- **Code formatter:** Kodun anlamına dokunmadan görünümünü standartlaştıran araç.

## Bağlantılı dosyalar
- `.prettierignore`: biçimlendirilmeyecek dosyalar (derleme çıktısı `dist/`, Prisma'nın ürettiği `src/generated/` ve `prisma/migrations/`, `docs/`, `CLAUDE.md`)
- `eslint.config.mjs`: Prettier ile çakışmayı önleyen ayar
