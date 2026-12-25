# `Dockerfile`

> **Özet:** API'nin canlıda çalışan Docker imajlarının tarifi.

## Ne işe yarar?
Aynı dosyadan iki imaj çıkar. Varsayılan imaj yalnızca derlenmiş kodu ve üretim paketlerini taşır; ziyaretçilere hizmet eden odur. `tools` imajında Prisma CLI, `tsx` ve kaynak kod da vardır; migration ve `admin:create` gibi komutlar onunla çalışır.

## Nasıl çalışır? (adım adım)
1. `tools`: bütün paketler kurulur, Prisma istemcisi üretilir, kod derlenir.
2. `dependencies`: yalnızca üretim paketleri kurulur.
3. Son aşama ikisinden gerekenleri kopyalar ve `node` kullanıcısıyla çalışır.

## Kullanılan kavramlar
- **Multi-stage build:** Derleme araçlarını çalışan imaja taşımamak: daha küçük, saldırıya daha kapalı.
- **Volume sahipliği:** `/data/media` imajda `node` kullanıcısına verilir; buraya bağlanan yeni volume bu sahipliği devralır.

## Bağlantılı dosyalar
- `deploy/compose.yaml`: imajları kullanan servisler
- `.dockerignore`: imaja girmeyenler (`.env*`, `uploads`)

## Dikkat / sık yapılan hatalar
- `prisma generate` veritabanına bağlanmaz ama adres ister; derlemedeki `DATABASE_URL` uydurmadır, sır değildir.
