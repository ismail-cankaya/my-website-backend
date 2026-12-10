# `src/shared/slug.ts`

> **Özet:** Slug kuralları. `slugSchema`: adresten gelen slug (1–200 karakter, kontrol karakteri yok). `publishedSlugSchema` (Phase 5b): yayınlanacak slug'ın biçimi (`küçük-harf-rakam-tire`). `projects` ve `posts` modülleri aynı kuralları buradan kullanır.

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

```ts
export const publishedSlugSchema = z.string().max(200).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, …);
```
Yayınlarken uygulanan sıkı kural (Phase 5b). Okuma kuralından farklıdır: okurken her harf kabul edilir (bulunamazsa 404), ama site yalnızca bu biçimde adres **üretir**.
- `[a-z0-9]+`: en az bir küçük harf ya da rakam. Türkçe harfler yok: tarayıcı adres çubuğunda `ğ`'yi `%C4%9F` olarak gösterir.
- `(-[a-z0-9]+)*`: ardından sıfır ya da daha fazla "tire + kelime". Böylece `a--b`, `-a`, `a-` geçemez.
- Taslakta slug serbesttir (yarım olabilir); bu kural yalnızca yayında uygulanır.

## Kullanılan kavramlar
- **Validation at the Boundary**, **DRY (Don't Repeat Yourself)**, **Unicode property escapes** (`\p{…}`).

## Bağlantılı dosyalar
- `src/modules/projects/projects.schema.ts`, `src/modules/posts/posts.schema.ts`: `slugSchema`'yı kullananlar
- `src/modules/*/…draft.schema.ts`: `publishedSlugSchema`'yı kullananlar (Phase 5b)
- `slug.test.ts`: testleri
