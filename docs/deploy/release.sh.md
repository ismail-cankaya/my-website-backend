# `deploy/release.sh`

> **Özet:** Yeni sürümü tek komutla yayına alır; bir adım başarısız olursa eski sürümü geri başlatır.

## Ne işe yarar?
`./release.sh` canlıya çıkmanın tek yoludur. `--no-pull` sunucudaki kodu olduğu gibi yayınlar.

## Nasıl çalışır? (adım adım)
1. İki repoda `RELEASE_BRANCH` dalı güncellenir.
2. Yedek alınır (ilk sürüm dışında).
3. API derlenir, migration'lar uygulanır, API açılır.
4. Site, açılan API'nin içeriğiyle derlenir ve açılır.
5. Site HTTPS üzerinden kontrol edilir; sürüm kaydedilir; eski imajlar (son 3 kalır) ve bir haftadır kullanılmayan derleme önbelleği silinir.

## Kullanılan kavramlar
- **trap … ERR:** Bir komut başarısız olunca çalışacak işlevi belirler (`go_back`).
- **Fast-forward:** Sunucuda elle yapılmış bir değişiklik varsa birleştirme yapmadan durur.

## Bağlantılı dosyalar
- `deploy/lib.sh`: ortak parçalar
- `deploy/backup.sh`: sürüm öncesi yedek
- `deploy/rollback.sh`: sonradan geri dönme

## Dikkat / sık yapılan hatalar
- Migration geri alınmaz. Eski kod yeni tablolarla da çalışabilmeli: sütun silme ya da ad değiştirme iki sürüme bölünür.
- API yeniden başlarken site birkaç saniye hata verebilir.
