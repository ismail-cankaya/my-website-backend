# `deploy/lib.sh`

> **Özet:** Diğer betiklerin ortak parçaları; tek başına çalıştırılmaz.

## Ne işe yarar?
Ayar okuma, hata mesajı, kilit, `docker compose` çağrısı ve siteyi kontrol etme burada bir kez yazılır.

## Nasıl çalışır? (adım adım)
1. `setting`: `.env`'den tek değer okur; dosyayı komut olarak çalıştırmaz.
2. `compose <sürüm> …`: Compose'u o sürümün imajlarıyla çağırır.
3. `take_lock`: aynı anda iki sürüm, yedek ya da geri yüklemeyi engeller.
4. `check_site`: siteyi ziyaretçi gibi, HTTPS ile açar.

## Kullanılan kavramlar
- **set -Eeuo pipefail:** Hata olunca, tanımsız değişkende ve boru hattının herhangi bir yerindeki hatada durmak.
- **flock:** Dosya üzerinden kilit; program bitince kendiliğinden açılır.
