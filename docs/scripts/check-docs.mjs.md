# `scripts/check-docs.mjs`

> **Özet:** Rehberi olmayan kod dosyası var mı diye bakan küçük bir Node.js script'i. Eksik varsa listeler ve hata koduyla çıkar; bu da commit'i durdurur. Frontend'deki betiğin backend'e uyarlanmış kopyası.

## Ne işe yarar?
Proje kuralı: her kod dosyasının `docs/` altında aynı yolda bir `.md` rehberi olmalı. İnsanlar unutur; script unutmaz. `npm run docs:check` ile ve her commit öncesi `.husky/pre-commit` ile çalışır.

## Nasıl çalışır? (adım adım)
1. `src`, `prisma`, `scripts`, `test` klasörlerindeki bütün dosyalar (alt klasörler dahil) listelenir. `src/generated` atlanır.
2. Yalnızca kod uzantılı dosyalar tutulur (`.ts`, `.mts`, `.js`, `.mjs`, `.cjs`).
3. Kökteki yapılandırma dosyaları (`prisma.config.ts`, `vitest.config.mts`…) eklenir.
4. Uzantısı kod olmayan ama veritabanını biçimlendiren dosyalar eklenir: `compose.yaml`, `prisma/schema.prisma`, `docker/postgres/create-test-database.sql`.
5. Her dosya için beklenen rehber yolu hesaplanır: `docs/` + dosya yolu + `.md`.
6. Rehberi olmayanlar yazdırılır ve `process.exit(1)` ile çıkılır.

## Kod üzerinden açıklama
```js
const IGNORED_FOLDERS = new Set([path.join("src", "generated")]);
```
`src/generated/prisma/` klasörünü `prisma generate` komutu üretir ve repoya girmez. Elle yazılmayan koda rehber yazılmaz.

```js
function listFilesRecursively(folder) {
  if (!existsSync(folder) || IGNORED_FOLDERS.has(folder)) return [];
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(folder, entry.name);
    return entry.isDirectory() ? listFilesRecursively(entryPath) : [entryPath];
  });
}
```
Bu bir **özyinelemeli (recursive) fonksiyon**: klasör görünce kendini o klasör için tekrar çağırır, dosya görünce dosyayı döndürür. `flatMap`, iç içe gelen listeleri tek düz liste yapar. İlk satır bir **guard clause** (koruma koşulu): klasör yoksa ya da atlanacaksa hemen boş liste döner.

`prisma/migrations/` içindeki `.sql` dosyaları taranmaz, çünkü `.sql` kod uzantıları arasında yok: onları Prisma üretir. Elle yazılan tek SQL dosyası `EXTRA_FILES`'ta adıyla durur.

```js
process.exit(1);
```
Komut satırı programlarında `0` başarı, `0` dışı her değer hata demektir. Husky çıkış kodu `1` görünce commit'i iptal eder.

## Phase 9: dağıtım dosyaları
`Dockerfile`, `deploy/` altındaki dosyalar ve GitHub iş akışı da rehber ister.

## Kullanılan kavramlar
- **Recursion (özyineleme):** Bir fonksiyonun problemi küçülterek kendini çağırması.
- **Exit code:** Programın işletim sistemine bildirdiği sonuç kodu.
- **Docs as Code:** Dokümantasyonun kodla aynı repoda ve aynı kurallarla tutulması.

## Bağlantılı dosyalar
- `.husky/pre-commit`: script'i commit öncesi çalıştırır
- `docs/README.md`: rehber kuralının açıklaması

## Dikkat
- Yeni bir kök yapılandırma dosyası eklenirse `ROOT_FILES` listesine de eklenmelidir.
- Windows'ta yollar `\` ile yazdırılır; script `path.join` kullandığı için iki sistemde de doğru çalışır.
