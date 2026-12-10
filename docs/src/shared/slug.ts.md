# `src/shared/slug.ts`

> **Özet:** Adresten gelen bir slug'ın kuralı (`slugSchema`): 1–200 karakter, kontrol karakteri yok. `projects` ve `posts` modülleri aynı kuralı buradan kullanır.

## Ne işe yarar?
`/projects/:slug` ve `/posts/:slug` adreslerindeki slug dışarıdan, herkesin yazabileceği bir değerdir. Bu şema onu veritabanına gitmeden önce denetler. İki modülde aynı kural olduğu için tek yerde tanımlanır (**DRY**).

## Kod üzerinden açıklama
```ts
.regex(/^\P{Cc}+$/u, "Slug must not contain control characters");
```
- `\p{Cc}`: Unicode'da **kontrol karakterleri** sınıfı (NUL, satır sonu, sekme gibi görünmeyen karakterler). Büyük `P` "bu sınıfta olmayan" demektir; `+` en az bir karakter, `^…$` baştan sona.
- `u` bayrağı Unicode sınıflarını açar. Harf sınırlaması yoktur: Türkçe slug'lar (`çay`) geçer, bulunamazsa 404 alır.
- Neden? Adres `a%00b` olarak gelirse Express onu NUL karakterli bir metne çevirir. PostgreSQL metinde NUL karakterini kabul etmez ve sorgu hata verir; kural olmasaydı ziyaretçi `500` alır, log'a "sunucu hatası" yazılırdı. Kuralla `400 VALIDATION_ERROR` döner.

```ts
.max(200)
```
Anlamsız derecede uzun bir adresin sorgu olarak veritabanına gitmesini engeller.

## Kullanılan kavramlar
- **Validation at the Boundary**, **DRY (Don't Repeat Yourself)**, **Unicode property escapes** (`\p{…}`).

## Bağlantılı dosyalar
- `src/modules/projects/projects.schema.ts`, `src/modules/posts/posts.schema.ts`: kullananlar
