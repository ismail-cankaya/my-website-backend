# Backend Kod Rehberleri

Bu klasörde, backend'deki **her kod dosyası** için Türkçe bir rehber bulunur. Rehberler kodun mantığını önce kısaca, sonra ayrıntılı anlatır ve kullanılan kavramların adlarını verir.

## Nasıl bulunur?
Rehberin yolu, kod dosyasının yolunun aynısıdır; sonuna `.md` eklenir:

| Kod dosyası | Rehberi |
|---|---|
| `src/modules/health/health.service.ts` | `docs/src/modules/health/health.service.ts.md` |
| `src/app.ts` | `docs/src/app.ts.md` |
| `prisma/schema.prisma` | `docs/prisma/schema.prisma.md` |
| `compose.yaml` | `docs/compose.yaml.md` |

## Nereden başlamalı? (önerilen okuma sırası)
1. **Ayarlar ve açılış:** `src/config/env.ts` → `src/server.ts` → `src/app.ts`
2. **Hatalar:** `src/shared/errors/AppError.ts` → `src/shared/middleware/errorHandler.ts` → `notFoundHandler.ts`
3. **Bir modülün katmanları:** `src/modules/router.ts` → `health/health.routes.ts` → `health.controller.ts` → `health.service.ts` → `health.repository.ts`
4. **Veritabanı:** `compose.yaml` → `prisma.config.ts` → `prisma/schema.prisma` → `src/database/prisma.ts`
5. **Örnek içerik:** `prisma/seed.ts` → `prisma/seed-data/seedDatabase.ts` → `projects.ts`
6. **Testler:** `src/app.test.ts` → `src/modules/health/health.service.test.ts` → `vitest.integration.config.mts` → `test/integration/schema.integration.test.ts`
7. **Kalite araçları:** `eslint.config.mjs` → `vitest.config.mts` → `scripts/check-docs.mjs`

## Kurallar
- Kod dosyası eklenince veya değişince rehberi **aynı commit'te** yazılır/güncellenir.
- `npm run docs:check` rehberi olmayan dosyayı bulur; her commit öncesi otomatik çalışır.
- Kapsam: `src`, `prisma`, `scripts`, `test` altındaki `.ts`, `.mts`, `.js`, `.mjs`, `.cjs` dosyaları; kökteki yapılandırma dosyaları; ayrıca `compose.yaml`, `prisma/schema.prisma`, `docker/postgres/create-test-database.sql`.
- Kapsam dışı: Prisma'nın ürettiği `src/generated/` ve `prisma/migrations/`, JSON dosyaları.
- Şablon: `my-website-docs/templates/code-guide-template.md`
