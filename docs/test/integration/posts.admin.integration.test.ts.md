# `test/integration/posts.admin.integration.test.ts`

> **Özet:** Admin yazı uçlarının gerçek test veritabanıyla testleri, birinci kısım: taslak oluşturma ve kaydetme, güvensiz bağlantı, hatalı id'ler, süzülmüş ve sayfalı liste, gövde boyutu sınırları. Yayınlama ve sonrası `posts.publish.integration.test.ts`'te.

## Ne işe yarar?
| Test | Beklenen |
|---|---|
| Yarım haber taslağı | `201`, `status: "draft"`, `content.type: "news"` |
| Kaydetmek siteyi değiştirmez | `version: 2`, `hasUnpublishedChanges: true`; site eski başlığı gösterir |
| Eski sürüm | `409 EDIT_CONFLICT` |
| `javascript:` bağlantısı | Taslakta bile `400 VALIDATION_ERROR` |
| Hatalı / bilinmeyen id | `400` / `404` |
| Seed yazıları açılır | Her taslak `GET /:id` → `200` |
| Liste | Varsayılan `meta: { page: 1, pageSize: 20, total: 7 }`, son değişen önce, içeriksiz |
| Süzgeç ve sayfa | `?type=news` yalnızca 2 haber; `?status=draft` yalnızca yeni taslak; `pageSize=2&page=2` 2 kayıt; `pageSize=51` → `400` |
| `?status=unpublished` | Yalnızca yayından kaldırılan yazı |
| ~300 KB gövde | `201`: admin uçlarının sınırı 1 MB, herkese açık uçlarınki 100 KB |
| 1,1 MB gövde | `413 PAYLOAD_TOO_LARGE` |

## Kod üzerinden açıklama
```ts
function bodyOfSize(kilobytes: number): Body {
  const count = Math.ceil((kilobytes * 1024) / 10_000);
  return paragraphs(Array.from({ length: count }, () => "a".repeat(10_000)));
}
```
Bir metin düğümü en çok 10 000 karakter olabilir (`richText.schema.ts`); büyük gövde, bu boyda çok sayıda paragraftan kurulur. Böylece sınır testi şema kuralına takılmadan yalnızca gövde boyutunu dener.

## Bağlantılı dosyalar
- `adminPosts.ts`, `signIn.ts`, `resetDatabase.ts`
- `src/modules/posts/posts.admin.*.ts`, `postDrafts.repository.ts`, `src/modules/admin.router.ts` (gövde sınırı)
