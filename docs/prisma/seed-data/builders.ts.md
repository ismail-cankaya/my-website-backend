# `prisma/seed-data/builders.ts`

> **Özet:** Tiptap JSON gövdesini kısa ve okunur yazmak için küçük kurucu fonksiyonlar: `paragraph(...)`, `heading(...)`, `codeBlock(...)`, `doc(...)`… Frontend'deki dosyanın kopyası.

## Ne işe yarar?
Bir paragrafın Tiptap JSON'u uzundur:

```json
{ "type": "paragraph", "content": [{ "type": "text", "text": "Merhaba" }] }
```

Kurucuyla tek satır: `paragraph("Merhaba")`. Yazı dosyaları bu sayede metne odaklanır.

## Kod üzerinden açıklama
```ts
export function link(text: string, href: string): TextNode {
  return { type: "text", text, marks: [{ type: "link", attrs: { href } }] };
}
```
Tiptap'te kalın, italik, bağlantı gibi biçimler metnin üstüne eklenen **mark**'lardır.

```ts
export function doc(...content: PostBody["content"]): PostBody {
  return { type: "doc", content };
}
```
`...content` (**rest parameter**): istenen sayıda blok tek tek verilir, fonksiyon onları diziye toplar.

## Kullanılan kavramlar
- **Builder / factory functions:** Karmaşık nesneleri kısa çağrılarla kurmak.
- **Rest parameters:** Değişken sayıda argümanı dizi olarak almak.

## Bağlantılı dosyalar
- `types.ts`: üretilen düğümlerin tipleri
- `blog-posts.ts`, `more-blog-posts.ts`, `news-posts.ts`: kullananlar
- `my-website-frontend/src/features/posts/mock-data/builders.ts`: aslı

## Dikkat
- Yalnızca örnek içerik içindir. Phase 6'dan itibaren gövdeler admin panelindeki editörden hazır JSON olarak gelir.
