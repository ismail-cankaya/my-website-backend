# Backend Kod Rehberleri

Bu klasörde, backend'deki **her kod dosyası** için Türkçe bir rehber bulunur. Rehberler kodun mantığını önce kısaca, sonra ayrıntılı anlatır.

## Nasıl bulunur?
Rehberin yolu, kod dosyasının yolunun aynısıdır; sonuna `.md` eklenir:

| Kod dosyası | Rehberi |
|---|---|
| `src/modules/posts/posts.service.ts` | `docs/src/modules/posts/posts.service.ts.md` |
| `src/app.ts` | `docs/src/app.ts.md` |
| `prisma/seed.ts` | `docs/prisma/seed.ts.md` |

## Kurallar
- Kod dosyası eklenince veya değişince rehberi **aynı commit'te** yazılır/güncellenir.
- Şablon: `my-website-docs/templates/code-guide-template.md`
- Kod Phase 4'te başlayacak; o phase'de `npm run docs:check` ile eksik rehber kontrolü de eklenecek.
