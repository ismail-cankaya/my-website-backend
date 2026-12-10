# `src/modules/users/password.ts`

> **Özet:** Şifreyi geri çevrilemez bir özete (hash) dönüştüren ve bir şifrenin özetle eşleşip eşleşmediğini söyleyen iki fonksiyon. Algoritma: **argon2id**.

## Ne işe yarar?
Veritabanında şifrenin kendisi değil, özeti saklanır. Veritabanı bir gün sızsa bile şifreler okunamaz. Girişte kullanıcının yazdığı şifre özetle karşılaştırılır.

## Nasıl çalışır? (adım adım)
1. `hashPassword` her şifre için rastgele bir **salt** (tuz) üretir, şifreyle birlikte argon2id'den geçirir.
2. Sonuç tek bir metindir: `$argon2id$v=19$m=65536,t=3,p=4$<salt>$<özet>`. Algoritma, ayarlar ve tuz özetin içindedir; ayrıca saklanmaz.
3. `verifyPassword` bu metinden ayarları ve tuzu okur, verilen şifreyi aynı şekilde özetler ve karşılaştırır.

## Kod üzerinden açıklama
```ts
return hash(password);
```
Kütüphanenin varsayılanları kullanılır: argon2id, 64 MiB bellek (`m=65536`), 3 tur (`t=3`), 4 iş parçacığı (`p=4`). Bunlar OWASP'ın önerdiği değerlerin üstündedir. argon2id bilerek **yavaş ve bellek isteyen** bir algoritmadır: tek bir girişte fark edilmez (onda bir saniye civarı), ama özetleri çalan biri saniyede milyarlarca şifre deneyemez.

```ts
try { return await verify(passwordHash, password); } catch { return false; }
```
Bozuk bir özet (ör. elle değiştirilmiş bir satır) çökme değil, "şifre yanlış" anlamına gelir.

## Kullanılan kavramlar
- **Password hashing:** Şifreyi tek yönlü bir fonksiyonla saklamak; geri çevrilemez.
- **Salt:** Her şifreye eklenen rastgele değer. Aynı iki şifrenin özeti bile farklı olur; hazır özet tabloları (**rainbow table**) işe yaramaz.
- **Key stretching / memory-hard function:** Özetlemeyi bilerek pahalı yapmak; argon2id hem zaman hem bellek ister, bu yüzden ekran kartlarıyla toplu denemeye dayanıklıdır.

## Bağlantılı dosyalar
- `users.service.ts`: tek kullanıcısı
- `password.test.ts`: testleri

## Dikkat
- `argon2` paketi hazır derlenmiş (prebuilt) ikili dosyayla gelir. `package.json` → `allowScripts`'te kurulum betiği bilerek kapalıdır (`false`): betik yalnızca hazır dosya yoksa derleme yapar, bizim sistemlerimizde gerekmez.
