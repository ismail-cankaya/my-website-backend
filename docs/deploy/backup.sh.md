# `deploy/backup.sh`

> **Özet:** Veritabanını ve yüklenen dosyaları tek bir şifreli dosyaya kaydeder, sunucu dışına kopyalar.

## Ne işe yarar?
Her gece cron ile, ayrıca her sürümden önce çalışır.

## Nasıl çalışır? (adım adım)
1. Önce veritabanı, sonra dosyalar alınır: arada yüklenen bir görsel yedekte fazladan durur, eksik kalmaz.
2. `age` ile, sunucuda olmayan bir anahtara göre şifrelenir.
3. Son 7 günlük, 4 haftalık ve 3 sürüm öncesi yedek kalır.
4. `BACKUP_REMOTE` doluysa kopya oraya gider; orada 35 gün saklanır.

## Kullanılan kavramlar
- **Açık anahtarlı şifreleme:** Sunucu yalnızca şifreleyebilir, açamaz. Sunucu ele geçirilse de eski yedekler okunamaz.

## Bağlantılı dosyalar
- `deploy/restore.sh`: geri yükleme

## Dikkat / sık yapılan hatalar
- Anahtar dosyası kaybolursa **hiçbir yedek açılamaz**. İki ayrı yerde saklayın.
