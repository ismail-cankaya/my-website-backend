# `prisma/site-content/importSiteContent.ts`

> **Özet:** Gerçek projeleri panelin kullandığı servislerle ekler.

## Ne işe yarar?
Aynı denetimlerden geçerler ve sonra panelden düzenlenebilirler.

## Nasıl çalışır? (adım adım)
1. Aynı Türkçe başlıklı proje panelde varsa atlanır; elle yapılan düzenleme ezilmez.
2. Görsel yüklenir, taslak oluşturulur, yayınlanır.
3. Yarıda hata olursa boşta kalan görsel silinir.

## Kullanılan kavramlar
- **Idempotent:** Aynı komutu yeniden çalıştırmak sonucu değiştirmez.
