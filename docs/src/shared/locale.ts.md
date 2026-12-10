# `src/shared/locale.ts`

> **Özet:** Sitenin dilleri (`tr`, `en`) tek bir yerde. Dil alan her uç `?locale=` parametresini buradaki şemayla doğrular.

## Ne işe yarar?
Projeler ve yazılar uçları aynı dil listesini kullanır. Liste iki modülde ayrı ayrı yazılsaydı, yeni bir dil eklenince birini unutmak kolay olurdu. Liste frontend'dekiyle (`src/lib/i18n/routing.ts`) aynıdır.

## Kod üzerinden açıklama
```ts
export const LOCALES = ["tr", "en"] as const;
export type Locale = (typeof LOCALES)[number];
```
`as const` diziyi "iki metin" değil "tam olarak `"tr"` ve `"en"`" olarak tanıtır. `(typeof LOCALES)[number]` bu dizinin elemanlarından bir tip üretir: `"tr" | "en"`. Böylece tip ve liste tek kaynaktan gelir.

```ts
export const localeSchema = z.enum(LOCALES);
```
Zod şeması: `?locale=de` gelirse doğrulama başarısız olur ve istek `400 VALIDATION_ERROR` ile biter.

Repository'ler de bu listeyi kullanır: bir kaydın "her dilde çevirisi var mı" kontrolü `LOCALES` üzerinden kurulur.

## Kullanılan kavramlar
- **Single source of truth (tek doğruluk kaynağı):** Bir bilginin tek yerde tutulup her yerin oradan okuması.
- **Const assertion (`as const`):** TypeScript'e değerlerin değişmeyeceğini, en dar tipleriyle alınmasını söylemek.

## Bağlantılı dosyalar
- `src/modules/projects/`, `src/modules/posts/`: şemalarında `localeSchema`, sorgularında `LOCALES`
- `prisma/schema.prisma` → `enum Locale`: veritabanındaki karşılığı

## Dikkat
- Yeni bir dil eklemek üç yeri değiştirir: bu dosya, Prisma'daki `enum Locale` (+ migration) ve frontend'deki dil listesi.
