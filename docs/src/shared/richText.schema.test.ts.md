# `src/shared/richText.schema.test.ts`

> **Özet:** Gövde şemasının birim testleri: örnek yazıların hepsi geçiyor mu; seviye 1 başlık, bilinmeyen blok ve tehlikeli bağlantılar reddediliyor mu; Tiptap'in `null` öznitelikleri kabul edilip temizleniyor mu; "boş gövde" doğru anlaşılıyor mu.

## Ne işe yarar?
Şema iki tarafla uyumlu olmalı: sitenin çizebildiğiyle ve editörün ürettiğiyle. İlk test sitenin bugünkü bütün örnek gövdelerini (`prisma/seed-data/posts.ts`, frontend'in sahte verisiyle aynı) şemadan geçirir; şema fazla sıkıysa burada kırılır.

## Kod üzerinden açıklama
```ts
expect(richTextSchema.safeParse(body).success, `${post.id} ${locale}`).toBe(true);
```
`expect`'in ikinci argümanı, kırıldığında hangi yazının hangi dilde kırıldığını mesaja yazar.

```ts
for (const href of ["javascript:alert(1)", " javascript:alert(1)", "//evil.example", "/\\evil.example"]) {
  expect(paths(withLink(href)), href).toEqual(["content.0.content.0.marks.0.attrs.href"]);
}
```
Her tehlikeli adres tam olarak bir hata vermeli ve hata doğru yolu göstermeli. `"/\\evil.example"` JavaScript metninde tek bir ters bölüdür (`/\evil.example`).

```ts
expect(parsed.content[1]).not.toHaveProperty("attrs");
```
`language: null` olan kod bloğu çıktıda `attrs`'sız olmalı (Review Focus 1).

## Kullanılan kavramlar
- **Negative testing**, **table-driven test** (aynı kontrol bir değer listesi üzerinde döner).

## Bağlantılı dosyalar
- `richText.schema.ts`
