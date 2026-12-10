# `test/integration/adminProjects.ts`

> **Özet:** Admin proje testlerinin ortak yardımcıları: uygulama, uç yolu, örnek proje içerikleri ve kısa istek fonksiyonları.

## Ne işe yarar?
| Ad | Ne verir |
|---|---|
| `app`, `ADMIN` | Test edilen uygulama ve `/api/v1/admin/projects` |
| `completeContent(trSlug?, enSlug?)` | Yayınlanabilir, eksiksiz bir proje |
| `emptyContent()` | Panelin boş formu (yarım taslak) |
| `taskTrackerId()` | Örnek içerikteki "Görev Takibi" projesinin id'si |
| `createComplete(agent, …)` | Eksiksiz bir taslak oluşturur, id'sini döner (`version: 1`) |
| `publish(agent, id, version)` | Yayınlama isteği |
| `site(slug, locale)` | Herkese açık uçtan projeyi ister: "sitede ne görünüyor?" |

## Kod üzerinden açıklama
Testler iki dosyaya bölünmüştür (dosya başına ~250 satır kuralı): `projects.admin.integration.test.ts` (taslaklar, liste, sıralama) ve `projects.publish.integration.test.ts` (yayınlama ve sonrası). İkisinin de ihtiyaç duyduğu her şey burada; tekrar yazılmaz (**DRY**). Dosya adı `.test.ts` ile bitmediği için Vitest onu test olarak çalıştırmaz.

## Kullanılan kavramlar
- **Test helper**, **test data builder**, **DRY**.

## Bağlantılı dosyalar
- `projects.admin.integration.test.ts`, `projects.publish.integration.test.ts`: kullananlar
- `signIn.ts`: `Agent` tipi
