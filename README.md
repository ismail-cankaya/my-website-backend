# my-website-backend

Kurumsal sitenin API'si: Express 5, Prisma 7, PostgreSQL 18. Mimari kurallar: `my-website-docs/architecture.md`.

## Gereksinimler

- Node.js 24 (`.nvmrc`)
- Docker (yerel PostgreSQL için)

## Kurulum

```bash
npm install
cp .env.example .env            # değerleri gözden geçir
cp .env.test.example .env.test  # entegrasyon testleri için
npm run db:up                   # PostgreSQL'i Docker'da açar (localhost:5434)
npm run db:migrate              # tabloları oluşturur ve Prisma istemcisini üretir
npm run db:seed                 # örnek içeriği yazar (4 proje, 6 yazı)
npm run dev                     # http://localhost:4000/api/v1/health
```

PostgreSQL bilgisayarda 5432'de zaten kurulu olabileceği için Docker'daki veritabanı **5434** portundan açılır.

## Komutlar

| Komut                                                    | Ne yapar                                                                     |
| -------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `npm run dev`                                            | Geliştirme sunucusu; dosya değişince yeniden başlar (`tsx watch`)            |
| `npm run build`                                          | Prisma istemcisini üretir, TypeScript'i `dist/`'e derler                     |
| `npm start`                                              | Derlenmiş sürümü çalıştırır (`node dist/server.js`)                          |
| `npm test`                                               | Birim testleri (veritabanı gerekmez)                                         |
| `npm run test:integration`                               | Entegrasyon testleri (`my_website_test` veritabanı, `npm run db:up` gerekir) |
| `npm run lint` / `typecheck` / `format` / `format:check` | Kod kalitesi                                                                 |
| `npm run docs:check`                                     | Her kod dosyasının `docs/` altında rehberi var mı                            |
| `npm run db:up`                                          | Docker'da PostgreSQL'i açar ve hazır olmasını bekler                         |
| `npm run db:migrate`                                     | Şema değişikliğinden migration üretir, uygular, istemciyi üretir             |
| `npm run db:generate`                                    | Yalnızca Prisma istemcisini üretir (`src/generated/prisma`)                  |
| `npm run db:seed`                                        | Örnek içeriği yazar; tekrar çalıştırılabilir                                 |
| `npm run db:reset`                                       | Veritabanını sıfırlar, migration'ları ve seed'i yeniden uygular              |

Commit öncesi `lint-staged` ve `docs:check` kendiliğinden çalışır (Husky).

## API

| Uç                   | Yanıt                                                                                                                |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/health` | `200 { "data": { "status": "ok", "database": "ok" } }`; veritabanına ulaşılamazsa `503`, `"database": "unreachable"` |

Hata biçimi: `{ "error": { "code": "NOT_FOUND", "message": "..." } }`.

## Klasör yapısı

```
src/
├─ modules/            # Özellik modülleri (health; Phase 5'te projects, posts…) + router.ts
├─ shared/             # Hatalar, middleware, logger
├─ config/env.ts       # Ortam değişkenleri (açılışta doğrulanır)
├─ database/prisma.ts  # Tek Prisma istemcisi
├─ generated/prisma/   # Prisma'nın ürettiği istemci (repoya girmez)
├─ app.ts              # Express uygulaması
└─ server.ts           # Sunucuyu başlatır
prisma/                # Şema, migration'lar, seed
test/integration/      # Gerçek veritabanıyla testler
docs/                  # Her kod dosyasının Türkçe rehberi
```

## Kod rehberleri

Her kod dosyasının Türkçe açıklaması `docs/` altında, aynı yolda durur: `src/app.ts` → `docs/src/app.ts.md`. Başlangıç için `docs/README.md`.
