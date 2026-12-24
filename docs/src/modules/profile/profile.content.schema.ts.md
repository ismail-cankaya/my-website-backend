# `src/modules/profile/profile.content.schema.ts`

> **Özet:** Profil içeriğinin (hakkımda sayfası, özgeçmiş, bağlantılar) kuralları.

## Ne işe yarar?
Projelerin tersine taslak yoktur: kaydedilen yayındadır. Bu yüzden tek şema vardır. Her bölüm boş bırakılabilir; site boş bölümü göstermez.

## Nasıl çalışır? (adım adım)
1. Bağlantılar boş ya da `https://` ile başlayan tam adres olmalıdır.
2. Zaman çizelgesindeki her kayıt iki dilde başlık ister; bitiş yılı `null` ise "devam ediyor" demektir.
3. `cv`, yüklenmiş bir PDF’in kimliğidir ve dile göre ayrıdır.

## Kullanılan kavramlar
- **Zod `refine`:** Tek bir alanın türüyle anlatılamayan kuralı ekler: bitiş, başlangıçtan önce olamaz.

## Bağlantılı dosyalar
- `src/modules/profile/profile.mapper.ts`: tek dile çevirir
