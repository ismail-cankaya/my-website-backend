# `deploy/restore.sh`

> **Özet:** Sitenin bütün içeriğini bir yedekle değiştirir.

## Ne işe yarar?
Veri kaybında ya da yeni bir sunucuya taşınırken kullanılır. Alan adı yazılarak onaylanır.

## Nasıl çalışır? (adım adım)
1. Yedek açılır ve sağlam olduğu kontrol edilir; bozuksa hiçbir şey silinmeden durur.
2. Site durur, veritabanı baştan kurulur, eksik migration'lar uygulanır.
3. Yüklenen dosyalar yedektekilerle değiştirilir.
4. Site geri gelen içerikle yeniden derlenir ve kontrol edilir.

## Bağlantılı dosyalar
- `deploy/backup.sh`: yedeği yazan betik

## Dikkat / sık yapılan hatalar
- Yedekten sonra gelen mesajlar ve değişiklikler kaybolur. Emin değilseniz önce `./backup.sh` çalıştırın.
- İş bitince anahtar dosyasını sunucudan silin.
