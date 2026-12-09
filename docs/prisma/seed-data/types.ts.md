# `prisma/seed-data/types.ts`

> **Özet:** Örnek içeriğin biçimi: proje, rakam, yazı ve Tiptap yazı gövdesi tipleri. Frontend'in veri sözleşmesinin kopyasıdır.

## Ne işe yarar?
İçerik dosyaları (`projects.ts`, `blog-posts.ts`…) frontend'den birebir kopyalandı. Bu tipler de frontend'dekilerle aynı olduğu için kopyalar değiştirilmeden derlenir. Veritabanı biçimine çeviri tek bir yerde, `seedDatabase.ts`'te yapılır.

Frontend'den tek fark: görsel ve rakam biçimi tipleri (`MockVisual`, `MetricFormat`) Prisma'nın şemadan ürettiği enum'lardan gelir. Şemaya yeni bir görsel türü eklenmeden içerikte kullanılırsa derleme hatası olur.

## Kod üzerinden açıklama
```ts
export type TextNode = { type: "text"; text: string; marks?: TextMark[] };
export type BlockNode = ParagraphNode | HeadingNode | ... ;
```
Yazı gövdesi Tiptap editörünün JSON biçimindedir. Her düğüm ne olduğunu `type` alanında söyler; TypeScript bu alana bakarak hangi diğer alanların var olduğunu bilir (**discriminated union**). Veritabanında gövde tek bir `Json` sütununda durur.

```ts
translations: Record<SeedLocale, ProjectTranslation>;
```
`Record<"tr" | "en", ...>`: iki dilin ikisi de zorunlu. Bir dil unutulursa derleme hatası olur.

## Kullanılan kavramlar
- **Data contract (veri sözleşmesi):** İki tarafın (frontend, backend) aynı veri biçiminde anlaşması.
- **Discriminated union:** Ortak bir `type` alanıyla ayırt edilen tiplerin birleşimi.

## Bağlantılı dosyalar
- `my-website-frontend/src/features/projects/types.ts`, `.../posts/types.ts`: aslı
- `seedDatabase.ts`: bu biçimi veritabanı satırlarına çevirir

## Dikkat
- Frontend sözleşmesi değişirse bu dosya da güncellenmeli. Phase 7'de sözleşmenin tek kaynağı API olacak.
