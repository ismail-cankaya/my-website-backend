# `test/integration/adminPosts.ts`

> **Özet:** Admin yazı testlerinin ortak yardımcıları: uygulama, uç yolu, örnek yazı içerikleri, Tiptap gövdesi kurucu ve kısa istek fonksiyonları.

## Ne işe yarar?
| Ad | Ne verir |
|---|---|
| `app`, `ADMIN` | Test edilen uygulama ve `/api/v1/admin/posts` |
| `paragraphs(texts)` | Her metin bir paragraf olan Tiptap belgesi |
| `completeContent(trSlug?, enSlug?)` | Yayınlanabilir bir blog yazısı |
| `emptyContent()` | "Yeni haber" düğmesiyle açılan boş form |
| `monolithId()` | Örnek içerikteki "Monolitten servislere geçiş" yazısının id'si |
| `create(agent, content?)` | Taslak oluşturur, id'sini döner |
| `publish(agent, id, version)` | Yayınlama isteği |
| `site(slug, locale)` | Herkese açık uçtan yazıyı ister |

## Kod üzerinden açıklama
```ts
export function paragraphs(texts: string[]): Body { … }
```
Gövde boyutu testi bunu kullanır: 10 000 karakterlik (bir metin düğümünün sınırı) paragraflardan istenen boyutta gövde kurar.

Testler iki dosyaya bölünmüştür: `posts.admin.integration.test.ts` (taslaklar, liste, gövde boyutu) ve `posts.publish.integration.test.ts` (yayınlama ve sonrası).

## Kullanılan kavramlar
- **Test helper**, **test data builder**, **DRY**.

## Bağlantılı dosyalar
- `posts.admin.integration.test.ts`, `posts.publish.integration.test.ts`: kullananlar
- `signIn.ts`: `Agent` tipi
