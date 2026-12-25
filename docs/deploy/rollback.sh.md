# `deploy/rollback.sh`

> **Özet:** Bir önceki sürümü saniyeler içinde yeniden başlatır.

## Ne işe yarar?
Sürüm çıktıktan sonra fark edilen hatalar için. İmaj hazır olduğundan derleme yapılmaz; ikinci kez çalıştırılırsa yeni sürüme döner.

## Bağlantılı dosyalar
- `deploy/release.sh`: sürümleri kaydeden betik

## Dikkat / sık yapılan hatalar
- Veritabanı değişmez. İçerik bozulduysa `restore.sh` gerekir.
