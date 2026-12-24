# `src/modules/projects/projects.types.ts`

> **Özet:** Projeler uçlarının dışarıya verdiği verinin şekli. Frontend'deki `LocalizedProject` tipiyle alan alan aynıdır.

## Ne işe yarar?
Frontend bugün sahte veriyi `features/projects/types.ts`'teki şekilde kullanıyor. API aynı şekli verirse Phase 7'de yalnızca `features/projects/api.ts`'in içi değişir; hiçbir bileşen değişmez. Bu dosya o sözleşmenin backend'deki karşılığıdır.

## Kod üzerinden açıklama
```ts
export type LocalizedProject = { id: string; year: number; …; order: number; …; slugs: Record<Locale, string> };
```
- Tek dildeki alanlar (`title`, `slug`…) doğrudan projenin üstündedir; çeviri listesi dışarı çıkmaz.
- `order`: veritabanında adı `sortOrder`'dır (`order` SQL'de ayrılmış bir sözcük). Dışarıya frontend'in beklediği adla çıkar.
- `slugs`: projenin her dildeki adresi. Dil değiştirme bağlantısı ve arama motorları için `hreflang` etiketleri bunu kullanır.

```ts
decimals?: number;
```
İsteğe bağlı alan: yalnızca rakam ondalıklı gösterilecekse (`99.9`) bulunur. Frontend'deki tip de böyledir; `null` göndermek onun beklentisini bozardı.

`visual` ve `format` tipleri Prisma'nın şemadan ürettiği enum'lardan gelir (`MockVisual`, `MetricFormat`). Şemaya yeni bir değer eklenince bu tipler kendiliğinden güncellenir.

## Görsel (Phase 7b)
`image` varsa çizim yerine gösterilir; dosyalar `/api/v1/media/<id>.webp` ve `<id>-800.webp` adresindedir.

## Kullanılan kavramlar
- **DTO (Data Transfer Object):** Dışarıya verilen verinin, veritabanındaki şekilden ayrı tanımlanmış şekli.
- **API contract (API sözleşmesi):** İstemci ile sunucunun üzerinde anlaştığı veri biçimi.

## Bağlantılı dosyalar
- `projects.mapper.ts`: veritabanı satırını bu şekle çevirir
- `my-website-frontend/src/features/projects/types.ts`: sözleşmenin frontend tarafı

## Dikkat
- Bir alan eklemek ya da adını değiştirmek frontend'i de etkiler; iki dosya birlikte değişmelidir.
