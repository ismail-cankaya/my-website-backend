# my-website-backend

Kurumsal sitenin API'si: Express 5, Prisma 7, PostgreSQL 18. Mimari kurallar: `my-website-docs/architecture.md`.

## Gereksinimler

- Node.js 24 (`.nvmrc`)
- Docker (yerel PostgreSQL için)

## Kurulum

```bash
npm install
cp .env.example .env            # değerleri gözden geçir; JWT_SECRET boş, doldurulmadan açılmaz
cp .env.test.example .env.test  # entegrasyon testleri için
npm run db:up                   # PostgreSQL'i Docker'da açar (localhost:5434)
npm run db:migrate              # tabloları oluşturur ve Prisma istemcisini üretir
npm run db:seed                 # örnek içeriği yazar (4 proje, 6 yazı)
npm run admin:create -- --email admin@example.com --name "Ad Soyad"   # ilk admin hesabı
npm run dev                     # http://localhost:4000/api/v1/health
```

`JWT_SECRET` admin oturumlarını imzalar; bilen herkes admin olarak giriş yapabilir. Rastgele bir değer üretmek için:

```bash
node -e "console.log(crypto.randomBytes(48).toString('base64url'))"
```

PostgreSQL bilgisayarda 5432'de zaten kurulu olabileceği için Docker'daki veritabanı **5434** portundan açılır.

## Komutlar

| Komut                                                    | Ne yapar                                                                       |
| -------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `npm run dev`                                            | Geliştirme sunucusu; dosya değişince yeniden başlar (`tsx watch`)              |
| `npm run build`                                          | Prisma istemcisini üretir, TypeScript'i `dist/`'e derler                       |
| `npm start`                                              | Derlenmiş sürümü çalıştırır (`node dist/server.js`)                            |
| `npm test`                                               | Birim testleri (veritabanı gerekmez)                                           |
| `npm run test:integration`                               | Entegrasyon testleri (`my_website_test` veritabanı, `npm run db:up` gerekir)   |
| `npm run lint` / `typecheck` / `format` / `format:check` | Kod kalitesi                                                                   |
| `npm run docs:check`                                     | Her kod dosyasının `docs/` altında rehberi var mı                              |
| `npm run db:up`                                          | Docker'da PostgreSQL'i açar ve hazır olmasını bekler                           |
| `npm run db:migrate`                                     | Şema değişikliğinden migration üretir, uygular, istemciyi üretir               |
| `npm run db:generate`                                    | Yalnızca Prisma istemcisini üretir (`src/generated/prisma`)                    |
| `npm run db:seed`                                        | Örnek içeriği yazar; tekrar çalıştırılabilir                                   |
| `npm run db:reset`                                       | Veritabanını sıfırlar, migration'ları ve seed'i yeniden uygular                |
| `npm run admin:create -- --email … --name "…"`           | Admin hesabı açar; şifre ekrana yazılmadan iki kez sorulur (en az 12 karakter) |
| `npm run admin:password -- --email …`                    | Admin şifresini değiştirir; eski oturumlar hemen düşer                         |

Commit öncesi `lint-staged` ve `docs:check` kendiliğinden çalışır (Husky).

## API

Ayrıntılı sözleşme: `my-website-docs/phases/phase-5a-public-api-auth.md` → "API sözleşmesi".

**Herkese açık** (yalnızca yayındaki ve iki dilde de çevirisi olan içerik; `locale` zorunlu):

| Uç                                                                     | Yanıt                                                                                                                |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/health`                                                   | `200 { "data": { "status": "ok", "database": "ok" } }`; veritabanına ulaşılamazsa `503`, `"database": "unreachable"` |
| `GET /api/v1/projects?locale=tr[&featured=true]`                       | Projeler, `order`'a göre                                                                                             |
| `GET /api/v1/projects/:slug?locale=tr`                                 | Slug'ı herhangi bir dilde eşleşen proje, `locale` dilinde; yoksa `404`                                               |
| `GET /api/v1/posts?locale=tr[&type=blog\|news][&page=1][&pageSize=12]` | Yazılar en yeni önce, gövdesiz; `meta: { page, pageSize, total }`; `pageSize` en çok 50                              |
| `GET /api/v1/posts/:slug?locale=tr`                                    | Slug'ı herhangi bir dilde eşleşen yazı, gövdesiyle; yoksa `404`                                                      |

**Admin girişi** (oturum `session` adlı HttpOnly çerezde, 8 saat):

| Uç                                                  | Yanıt                                                                                                                   |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `POST /api/v1/auth/login` `{ "email", "password" }` | `200 { "data": { "user" } }` + çerez; yanlışsa `401 INVALID_CREDENTIALS`; 15 dakikada 5 başarısız denemeden sonra `429` |
| `POST /api/v1/auth/logout`                          | `204`, çerez silinir                                                                                                    |
| `GET /api/v1/auth/me`                               | `200 { "data": { "user" } }`; oturum yoksa `401 UNAUTHENTICATED`                                                        |

Deneme:

```bash
curl -c jar -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"…"}' localhost:4000/api/v1/auth/login
curl -b jar localhost:4000/api/v1/auth/me
```

Hata biçimi: `{ "error": { "code": "NOT_FOUND", "message": "..." } }`. Doğrulama hatalarında hatalı alanlar da listelenir: `"details": [{ "path": "locale", "message": "..." }]`.

## Klasör yapısı

```
src/
├─ modules/            # Özellik modülleri: health, projects, posts, users, auth + router.ts
├─ shared/             # Hatalar, middleware (validate, requireAuth, rateLimit…), logger, locale
├─ cli/                # Komut satırı: admin:create, admin:password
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
