# my-website-backend

Kişisel sitenin API'si: Express 5, Prisma 7, PostgreSQL 18. Mimari kurallar: `my-website-docs/architecture.md`.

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
npm run db:seed                 # örnek içerik (4 proje, 6 yazı); var olan içeriği siler
npm run admin:create -- --email admin@example.com --name "Ad Soyad"   # ilk admin hesabı
npm run dev                     # http://localhost:4000/api/v1/health
```

`JWT_SECRET` admin oturumlarını imzalar; bilen herkes admin olarak giriş yapabilir. Rastgele bir değer üretmek için:

```bash
node -e "console.log(crypto.randomBytes(48).toString('base64url'))"
```

PostgreSQL bilgisayarda 5432'de zaten kurulu olabileceği için Docker'daki veritabanı **5434** portundan açılır.

`FRONTEND_URL` sitenin tam adresidir (`http://localhost:3000`): CORS ve Origin kuralı (aşağıda) yalnızca ona izin verir.

`TRUST_PROXY` (varsayılan `0`): API'nin önünde kaç vekil sunucu (proxy) olduğunu söyler; giriş hız sınırı ziyaretçinin IP'sini `X-Forwarded-For`'dan bu sayıya göre okur. Yerelde `0`. Panel API'ye sitenin adresinden ulaşır (Next.js `rewrites`); Next.js bu başlığı eklemediği için o yoldan gelen bütün girişler tek IP sayılır. Canlıda `1`: Caddy `/api/v1`'i doğrudan bu API'ye yönlendirir ve ziyaretçinin adresini ekler (`deploy/`).

`MEDIA_DIR` (varsayılan `uploads`): panelden yüklenen görsellerin ve PDF'lerin klasörü. Veritabanıyla birlikte yedeklenir.

## Komutlar

| Komut                                                    | Ne yapar                                                                                                         |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                                            | Geliştirme sunucusu; dosya değişince yeniden başlar (`tsx watch`)                                                |
| `npm run build`                                          | Prisma istemcisini üretir, TypeScript'i `dist/`'e derler                                                         |
| `npm start`                                              | Derlenmiş sürümü çalıştırır (`node dist/server.js`)                                                              |
| `npm test`                                               | Birim testleri (veritabanı gerekmez)                                                                             |
| `npm run test:integration`                               | Entegrasyon testleri (`my_website_test` veritabanı, `npm run db:up` gerekir)                                     |
| `npm run lint` / `typecheck` / `format` / `format:check` | Kod kalitesi                                                                                                     |
| `npm run docs:check`                                     | Her kod dosyasının `docs/` altında rehberi var mı                                                                |
| `npm run db:up`                                          | Docker'da PostgreSQL'i açar ve hazır olmasını bekler                                                             |
| `npm run db:migrate`                                     | Şema değişikliğinden migration üretir, uygular, istemciyi üretir                                                 |
| `npm run db:generate`                                    | Yalnızca Prisma istemcisini üretir (`src/generated/prisma`)                                                      |
| `npm run db:seed`                                        | Örnek içeriği yazar. **Bütün proje ve yazıları siler**, bu yüzden canlıda çalışmaz                               |
| `npm run content:import -- --email …`                    | Gerçek projeleri (DavetKart, Remote Control, Araba Fiyat Takip) ekleyip yayınlar; panelde olanlara dokunmaz      |
| `npm run db:reset`                                       | Veritabanını sıfırlar, migration'ları ve seed'i yeniden uygular                                                  |
| `npm run admin:create -- --email … --name "…"`           | Admin hesabı açar; şifre ekrana yazılmadan iki kez sorulur (en az 12 karakter)                                   |
| `npm run admin:password -- --email …`                    | Admin şifresini değiştirir; eski oturumlar hemen düşer                                                           |
| `npm run e2e:prepare`                                    | Panel uçtan uca testlerinin veritabanını (`my_website_e2e`) boşaltır, doldurur, test admin'ini açar (`.env.e2e`) |
| `npm run e2e:serve`                                      | `e2e:prepare`, ardından API'yi `.env.e2e` ile açar (port 4100); frontend'in `npm run test:e2e:admin`'i kullanır  |

Commit öncesi `lint-staged` ve `docs:check` kendiliğinden çalışır (Husky).

## Panel uçtan uca testleri

Frontend'in `npm run test:e2e:admin` komutu bu API'yi `npm run e2e:serve` ile kendisi açar. Bir kez hazırlık:

```bash
cp .env.e2e.example .env.e2e
npm run db:up
# Docker volume'u Phase 6'dan eskiyse (yeni volume'larda kendiliğinden oluşur):
docker compose exec postgres createdb -U my_website my_website_e2e
```

`e2e:prepare` adı `_e2e` ile bitmeyen bir veritabanına dokunmaz: geliştirme verisi korunur.

## API

Ayrıntılı sözleşme: `my-website-docs/phases/phase-5a-public-api-auth.md` (herkese açık uçlar, giriş) ve `phase-5b-admin-api.md` (admin uçları) → "API sözleşmesi".

**Herkese açık** (yalnızca yayındaki ve iki dilde de çevirisi olan içerik; `locale` zorunlu):

| Uç                                                                     | Yanıt                                                                                                                |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/health`                                                   | `200 { "data": { "status": "ok", "database": "ok" } }`; veritabanına ulaşılamazsa `503`, `"database": "unreachable"` |
| `GET /api/v1/projects?locale=tr[&featured=true]`                       | Projeler, `order`'a göre                                                                                             |
| `GET /api/v1/projects/:slug?locale=tr`                                 | Slug'ı herhangi bir dilde eşleşen proje, `locale` dilinde; yoksa `404`                                               |
| `GET /api/v1/posts?locale=tr[&type=blog\|news][&page=1][&pageSize=12]` | Yazılar en yeni önce, gövdesiz; `meta: { page, pageSize, total }`; `pageSize` en çok 50                              |
| `GET /api/v1/posts/:slug?locale=tr`                                    | Slug'ı herhangi bir dilde eşleşen yazı, gövdesiyle; yoksa `404`                                                      |
| `GET /api/v1/profile?locale=tr`                                        | Hakkımda sayfasının içeriği                                                                                          |
| `POST /api/v1/contact`                                                 | İletişim formu mesajı; 15 dakikada en çok 10                                                                         |
| `GET /api/v1/media/<id>.webp`, `<id>-800.webp`, `<id>.pdf`             | Yüklenen dosya; tarayıcı bir yıl saklar                                                                              |

**Admin girişi** (oturum `session` adlı HttpOnly çerezde, 8 saat):

| Uç                                                  | Yanıt                                                                                                                   |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `POST /api/v1/auth/login` `{ "email", "password" }` | `200 { "data": { "user" } }` + çerez; yanlışsa `401 INVALID_CREDENTIALS`; 15 dakikada 5 başarısız denemeden sonra `429` |
| `POST /api/v1/auth/logout`                          | `204`, çerez silinir                                                                                                    |
| `GET /api/v1/auth/me`                               | `200 { "data": { "user" } }`; oturum yoksa `401 UNAUTHENTICATED`                                                        |

**Origin kuralı:** `/auth` ve `/admin` altındaki yazma istekleri (`POST`, `PUT`, `DELETE`) yalnızca sitenin kendi adresinden kabul edilir. İstekteki `Origin` başlığı `FRONTEND_URL`'in adresiyle birebir aynı değilse `403 FORBIDDEN_ORIGIN` döner (CSRF koruması; `GET` serbest). Tarayıcı bu başlığı kendisi koyar; `curl` ile denerken elle verin.

Deneme:

```bash
curl -c jar -H "Origin: http://localhost:3000" -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"…"}' localhost:4000/api/v1/auth/login
curl -b jar localhost:4000/api/v1/auth/me
```

**Admin içerik uçları** (`/api/v1/admin/...`; hepsi oturum ister, yoksa `401`; gövde en çok 1 MB, öteki uçlarda 100 KB):

Her proje ve yazının iki kopyası vardır: **taslak** (admin'in düzenlediği, yarım olabilir) ve **yayın kopyası** (sitenin gösterdiği). Kaydetmek yalnızca taslağı değiştirir; site ancak **yayınla** ile değişir.

| Uç                                                                                   | Ne yapar                                                                                                 |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `GET /admin/projects`                                                                | Bütün projeler (taslaklar dahil), sırayla; durum ve iki başlık                                           |
| `GET /admin/posts[?type=blog\|news][&status=…][&page][&pageSize]`                    | Bütün yazılar, son değişen önce; `status`: `draft`, `published`, `unpublished`; `pageSize` varsayılan 20 |
| `POST /admin/{projects,posts}` `{ "content" }`                                       | Yeni taslak, `201`; yarım olabilir                                                                       |
| `GET /admin/{projects,posts}/:id`                                                    | Taslak, içeriğiyle                                                                                       |
| `PUT /admin/{projects,posts}/:id` `{ "version", "content" }`                         | Taslağı kaydet; arada başkası kaydettiyse `409 EDIT_CONFLICT`                                            |
| `POST /admin/{projects,posts}/:id/publish` `{ "version" }`                           | Yayınla; eksik alan `400 VALIDATION_ERROR`, başka içeriğin adresi `409 SLUG_TAKEN`                       |
| `POST /admin/{projects,posts}/:id/unpublish`                                         | Siteden kaldır (satırlar ve ilk yayın tarihi durur); sitede değilse `409 NOT_PUBLISHED`                  |
| `POST /admin/{projects,posts}/:id/discard`                                           | Taslağı yayındaki hâline döndür; hiç yayınlanmadıysa `409 NEVER_PUBLISHED`                               |
| `DELETE /admin/{projects,posts}/:id`                                                 | Taslağı ve yayın kopyasını sil, `204`                                                                    |
| `PUT /admin/projects/order` `{ "ids" }`                                              | Projelerin sırası (her proje tam bir kez), `204`; hemen sitede de geçerli                                |
| `GET /admin/media`                                                                   | Yüklenen dosyalar, en yeni önce                                                                          |
| `POST /admin/media?name=…` (gövde: dosyanın kendisi)                                 | JPEG, PNG, WebP, AVIF ya da PDF, en çok 10 MB; resimler WebP'ye çevrilir                                 |
| `GET /admin/messages?page=`, `PUT /admin/messages/:id`, `DELETE /admin/messages/:id` | İletişim formundan gelen mesajlar: oku, okundu işaretle, sil                                             |
| `GET /admin/profile`, `PUT /admin/profile`                                           | Profil: hakkımda, özgeçmiş, bağlantılar (kaydedilen yayındadır)                                          |
| `DELETE /admin/media/:id`                                                            | Dosyayı sil; bir içerikte kullanılıyorsa `409 MEDIA_IN_USE`                                              |

Taslağın durumu: `draft` (hiç yayınlanmadı), `published` (sitede), `unpublished` (kaldırıldı); `hasUnpublishedChanges` yayınlanmamış değişiklik olup olmadığını söyler.

Deneme (yukarıdaki girişten sonra, `jar` çereziyle):

```bash
O="Origin: http://localhost:3000"
curl -b jar -H "$O" -H "Content-Type: application/json" -d @post.json localhost:4000/api/v1/admin/posts   # { "content": … } → id
curl -b jar -H "$O" -X PUT -H "Content-Type: application/json" -d @post-v1.json localhost:4000/api/v1/admin/posts/<id>   # { "version": 1, "content": … }
curl -b jar -H "$O" -H "Content-Type: application/json" -d '{"version":2}' localhost:4000/api/v1/admin/posts/<id>/publish
curl "localhost:4000/api/v1/posts/<slug>?locale=tr"
```

Hata biçimi: `{ "error": { "code": "NOT_FOUND", "message": "..." } }`. Doğrulama hatalarında hatalı alanlar da listelenir: `"details": [{ "path": "locale", "message": "..." }]`.

## Canlı sunucu ve otomatik testler

`deploy/` sitenin tamamını (Caddy, site, API, PostgreSQL) tek bir sunucuda Docker ile çalıştırır:

| Betik                | Ne yapar                                            |
| -------------------- | --------------------------------------------------- |
| `deploy/release.sh`  | Yeni sürümü yayına alır; hata olursa eskisine döner |
| `deploy/rollback.sh` | Önceki sürüme döner                                 |
| `deploy/backup.sh`   | Şifreli yedek alır                                  |
| `deploy/restore.sh`  | Yedekten geri yükler                                |
| `deploy/compose.sh`  | Çalışan sürüm için `docker compose`                 |

Adım adım kılavuz: `my-website-docs/operations.md`. Her push'ta GitHub Actions bütün kontrolleri çalıştırır (`.github/workflows/ci.yml`).

## Klasör yapısı

```
src/
├─ modules/            # Özellik modülleri: health, projects, posts, users, auth + router.ts, admin.router.ts
│                      #   (*.admin.* ve *Drafts.repository.ts: admin uçları ve taslaklar)
├─ shared/             # Hatalar, middleware (validate, rateLimit…), logger, locale, taslak durumu (drafts),
│                      #   Tiptap gövde şeması (richText.schema), id, date
├─ cli/                # Komut satırı: admin:create, admin:password
├─ config/env.ts       # Ortam değişkenleri (açılışta doğrulanır)
├─ database/prisma.ts  # Tek Prisma istemcisi
├─ generated/prisma/   # Prisma'nın ürettiği istemci (repoya girmez)
├─ app.ts              # Express uygulaması
└─ server.ts           # Sunucuyu başlatır
prisma/                # Şema, migration'lar, seed
deploy/                # Canlı sunucu: Compose, Caddy, sürüm ve yedek betikleri
test/integration/      # Gerçek veritabanıyla testler
docs/                  # Her kod dosyasının Türkçe rehberi
```

## Kod rehberleri

Her kod dosyasının Türkçe açıklaması `docs/` altında, aynı yolda durur: `src/app.ts` → `docs/src/app.ts.md`. Başlangıç için `docs/README.md`.
