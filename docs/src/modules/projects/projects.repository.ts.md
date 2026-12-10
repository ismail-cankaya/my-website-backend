# `src/modules/projects/projects.repository.ts`

> **Özet:** Projeler için veritabanı sorguları. "Yayında" tanımı ve hangi ilişkilerin birlikte yükleneceği burada, tek yerde.

## Ne işe yarar?
Prisma yalnızca repository dosyalarında kullanılır (**Repository Pattern**). Service "yayındaki projeleri ver" der; hangi tablodan, hangi koşulla, hangi sırayla okunacağını bu dosya bilir.

## Nasıl çalışır? (adım adım)
1. `projectInclude`, her sorguda projeyle birlikte yüklenecekleri söyler: çeviriler ve sırasıyla rakamlar (rakamların çevirileriyle).
2. `publishedWhere`, "yayında" koşuludur.
3. `findPublishedProjects` listeyi, `findPublishedProjectBySlug` tek projeyi döner. İkisi de aynı koşulu ve aynı `include`'u kullanır.

## Kod üzerinden açıklama
```ts
const publishedWhere = {
  status: "PUBLISHED",
  publishedAt: { not: null },
  AND: LOCALES.map((locale) => ({ translations: { some: { locale } } })),
} satisfies Prisma.ProjectWhereInput;
```
Bir proje üç koşul birlikte sağlanınca yayındadır: durumu `PUBLISHED`, yayın tarihi dolu ve **her dilde** bir çevirisi var. Son koşul `AND` ile kurulur: "Türkçe çevirisi olan **ve** İngilizce çevirisi olan". Tek dilli bir proje dil değiştirme bağlantısını bozardı; bu yüzden hiç gösterilmez. Süzme veritabanında yapıldığı için listedeki sayı her zaman doğrudur.

`satisfies`, nesnenin Prisma'nın beklediği tipe uyduğunu kontrol eder ama nesnenin kendi dar tipini korur (`"PUBLISHED"` metni `string`'e genişlemez).

```ts
export type ProjectRecord = Prisma.ProjectGetPayload<{ include: typeof projectInclude }>;
```
Prisma, `include`'a bakarak dönen satırın tipini kendisi üretir. `include` değişince tip de kendiliğinden değişir; mapper yanlış bir alana erişirse derleme hata verir.

```ts
where: { ...publishedWhere, isFeatured: filter.featured },
```
`featured` verilmemişse değer `undefined`'dır; Prisma `undefined` alanları yok sayar, yani bütün projeler gelir.

```ts
where: { ...publishedWhere, translations: { some: { slug } } },
orderBy: { id: "asc" },
```
Slug **herhangi bir dildeki** çeviride aranır: `/en/projects/gorev-takibi` gibi yanlış dildeki bir adres de projeyi bulur, frontend doğru adrese yönlendirir. Phase 5b'ye kadar iki projenin farklı dillerde aynı slug'ı taşıması mümkündür; `orderBy` bu durumda sonucun her seferinde aynı olmasını sağlar.

`projectInclude` dışa açıktır (Phase 5b): seed testi ve taslak tarafı aynı yükleme tanımını kullanır.

**Admin tarafı (Phase 5b):**
- `findProjectRecord(id)`: yayın satırlarını durumdan bağımsız okur (yayından kaldırılmış bir projenin satırları da). "Değişiklikleri at" bunlardan taslağı geri üretir.
- `findSlugOwners({ slugs, exceptId })`: verilen slug'lardan birini **herhangi bir dilde** kullanan **başka** projelerin çevirileri. Yayınlamadan önce "bu adres başkasının mı" sorusunu cevaplar. Yalnızca `slug` ve `locale` seçilir: cevap için gereken bu kadar.

## Kullanılan kavramlar
- **Repository Pattern:** Veritabanı erişimini tek bir katmanın arkasına saklamak.
- **Eager loading:** İlişkili kayıtları (çeviriler, rakamlar) tek sorguda birlikte yüklemek; her proje için ayrı sorgu atmamak (**N+1 problemi**).
- **`satisfies` operatörü:** Tipi kontrol edip değerin kendi tipini korumak.

## Bağlantılı dosyalar
- `src/database/prisma.ts`: veritabanı istemcisi
- `projects.service.ts`: bu fonksiyonları çağırır
- `projects.mapper.ts`: `ProjectRecord`'u dış şekle çevirir

## Dikkat
- Yeni bir okuma sorgusu yazılırsa `publishedWhere` mutlaka kullanılmalı; aksi hâlde taslaklar dışarı sızar.
