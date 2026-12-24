# `src/modules/media/media.image.ts`

> **Özet:** Yüklenen resmi iki boyutta WebP dosyasına çevirir (en çok 2400 px ve 800 px genişlik).

## Ne işe yarar?
Telefon fotoğrafı ya da ekran görüntüsü olduğu gibi yayınlanırsa sayfa ağırlaşır. Yeniden yazmak ayrıca dosyanın gerçekten resim olduğunu kanıtlar ve konum gibi gizli bilgileri siler.

## Nasıl çalışır? (adım adım)
1. Resim açılır; 50 milyon pikselden büyükse reddedilir.
2. `rotate()` kameranın yön bilgisini uygular.
3. İki boyut paralel üretilir; küçük resimler büyütülmez.
4. Okunamayan dosya `400 VALIDATION_ERROR` olur.

## Kullanılan kavramlar
- **sharp:** hızlı bir resim işleme kütüphanesi.
- **EXIF:** fotoğrafın içindeki gizli bilgiler (konum, cihaz).
- **Decompression bomb:** küçük görünen ama açılınca belleği dolduran dosya.

## Bağlantılı dosyalar
- `src/modules/media/media.service.ts`: çağıran
