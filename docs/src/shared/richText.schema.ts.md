# `src/shared/richText.schema.ts`

> **Özet:** Yazı gövdesinin (Tiptap JSON) Zod şeması. Sitenin çizebildiği yapıya birebir uymayan bir gövde veritabanına giremez. Ayrıca bağlantı güvenliği (`isSafeHref`) ve "gövde boş mu" kontrolü (`isBlankRichText`) burada.

## Ne işe yarar?
Admin panelindeki editör (Phase 6) gövdeyi JSON olarak üretir; API bunu olduğu gibi saklar ve site (`ArticleBody.tsx`) çizer. Site yalnızca 8 blok türünü tanır. Tanımadığı bir blok, seviye 1 başlık ya da `javascript:` bağlantısı veritabanına girerse sitede bozuk ya da tehlikeli bir sayfa çıkar. Bu şema yazarken (taslak kaydında ve yayında) gövdeyi denetler: hata baştan engellenir (**validation at the boundary**).

## Nasıl çalışır? (adım adım)
1. `doc` → `content`: blokların listesi.
2. Her blok `type` alanına göre tanınır: `paragraph`, `heading` (yalnızca seviye 2–3), `blockquote`, `codeBlock`, `bulletList`, `orderedList`, `callout`, `figure`.
3. Liste öğeleri ve alıntılar paragraf içerir; paragraf metin düğümleri (`text`) içerir. Metnin işaretleri: kalın, italik, kod, bağlantı.
4. Bilinmeyen alanlar atılır, bilinmeyen bloklar reddedilir.

## Kod üzerinden açıklama
```ts
export function isSafeHref(href: string): boolean
```
Frontend'deki kuralın (`RichText.tsx`) kopyası: bağlantı `https://`, `http://`, `mailto:` ya da `/` ile başlamalı, ama `//` ya da `/\` ile başlamamalı (tarayıcılar bunları başka sitenin adresi olarak açar). `" javascript:"` gibi başında boşluk olan bir adres hiçbir güvenli önekle başlamadığı için reddedilir. Frontend aynı kuralla çizerken bir kez daha süzer; iki katman (**defense in depth**).

```ts
href: z.string().max(2000).refine(isSafeHref, "A link must start with …")
```
`refine`, Zod'a kendi kuralımızı ekler. Hata yolu (`content.0.content.0.marks.0.attrs.href`) panelde hangi bağlantının hatalı olduğunu gösterir.

```ts
// Zod objects drop keys they do not know
```
Tiptap düğümlere sitenin kullanmadığı öznitelikler koyar (`textAlign: null`, bağlantıda `target: null`). `z.object` tanımadığı anahtarları hata vermeden **atar** (strip); veritabanına yalnızca sitenin şekli girer.

```ts
const codeBlockSchema = z.object({ … attrs: z.object({ language: z.string().max(40).nullish() }).optional() })
  .transform(({ attrs, ...node }) => attrs?.language ? { ...node, attrs: { language: attrs.language } } : node);
```
Tiptap dil seçilmemiş kod bloğuna `language: null` yazar; sitenin tipinde `null` yok, alan ya vardır ya yoktur. `transform` çıktıyı düzeltir: dil varsa kalır, yoksa `attrs` hiç yazılmaz. `nullish()` = `null` ya da `undefined` olabilir.

```ts
content: textListSchema.default([]),
```
Tiptap boş bir başlığın `content` alanını hiç yazmaz; site ise başlıkta liste bekler. `default([])` eksik alanı boş listeyle doldurur.

```ts
const blockSchema = z.union([paragraphSchema, headingSchema, …]);
```
Blok, sekiz şemadan biri olmalı. `discriminatedUnion` yerine `union` kullanılır: `codeBlock` şeması bir `transform` taşıdığı için "type alanına bakıp doğru şemayı seç" kısayolunun beklediği düz nesne şeması değildir.

```ts
export function isBlankRichText(body: RichText): boolean
```
Yayında gövde boş olamaz. "Boş" = görünür metin yok **ve** görsel yok: boş editörün ürettiği `[{ type: "paragraph" }]` de, yalnızca boşluktan oluşan metin de boştur. `switch` bütün blok türlerini sayar; TypeScript yeni bir tür eklenip burası unutulursa uyarır (**exhaustive switch**).

## Yüklenen görsel (Phase 7b)
`figure` düğümü isteğe bağlı `image` ve `alt` taşır. Görsel yoksa alanlar hiç yazılmaz; eski yazılar aynı kalır.

## Kullanılan kavramlar
- **Validation at the boundary**, **schema**, **defense in depth**, **strip unknown keys**, **exhaustive switch**.
- **XSS (Cross-Site Scripting):** Sayfaya saldırganın kodunun girmesi; `javascript:` bağlantısı bunun bir yolu.

## Bağlantılı dosyalar
- `my-website-frontend/src/features/posts/types.ts`: aynı şeklin TypeScript tipleri
- `my-website-frontend/src/features/posts/components/RichText.tsx`: aynı bağlantı kuralı
- `src/modules/posts/posts.draft.schema.ts`: yazı taslağında kullanır (Phase 5b)

## Dikkat
- Frontend'e yeni bir blok türü eklenirse burası da güncellenmeli; yoksa editörde yazılan blok kaydedilemez.
- İç içe liste yok: liste öğesi yalnızca paragraf içerir (sitenin bugünkü şekli).
