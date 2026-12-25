# `deploy/compose.yaml`

> **Özet:** Canlı sunucudaki servislerin tarifi: Caddy, site, API, PostgreSQL ve istenince çalışan iki araç.

## Ne işe yarar?
Sitenin tamamı bu dosyayla ayağa kalkar. Elle değil `release.sh` ile başlatılır. Yerel geliştirme veritabanı ayrıdır (kökteki `compose.yaml`).

## Nasıl çalışır? (adım adım)
1. `caddy`: dışarı açık tek servis (80, 443).
2. `frontend`: site. Derlenirken içeriği çalışan API'den okur.
3. `backend`: API. 4000 portu yalnızca sunucunun kendisine açıktır, site derlenirken kullanılır.
4. `postgres`: veritabanı; dışarıya kapalı.
5. `tools`, `rclone`: yalnızca çağrılınca çalışır (`profiles`).

## Kullanılan kavramlar
- **Volume:** Veritabanı, yüklenen dosyalar ve HTTPS sertifikaları konteynerden bağımsız yaşar.
- **Health check:** Servis "çalışıyor" değil "iş görüyor" mu? `--wait` bunu bekler.
- **YAML anchor (`&`, `*`):** Aynı ayarları iki yerde yazmamak.

## Bağlantılı dosyalar
- `deploy/release.sh`: başlatan betik
- `deploy/Caddyfile`: yönlendirme
- `deploy/.env.production.example`: ayarlar

## Dikkat / sık yapılan hatalar
- `docker compose down -v` bütün içeriği **siler**. Canlıda `-v` kullanılmaz.
- `TRUST_PROXY=1`: önde tek vekil (Caddy) var. Önüne bir CDN konursa bu sayı ve Caddy ayarı birlikte değişmelidir.
- Docker'ın açtığı portlar `ufw` kurallarını atlar; bu yüzden API portu `127.0.0.1`'e bağlıdır.
