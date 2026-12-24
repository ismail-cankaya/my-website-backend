# `src/modules/media/media.controller.ts`

> **Özet:** Dosya uçlarının HTTP kısmı.

## Ne işe yarar?
Yüklemede dosya isteğin gövdesinin kendisidir (form değil). Dosya sunarken tarayıcıya bir yıl saklama izni verilir; her yüklemenin adresi yeni olduğu için eski dosya gösterilmez.

## Kullanılan kavramlar
- **Immutable cache:** içeriği hiç değişmeyecek adreslerin uzun süre saklanması.

## Bağlantılı dosyalar
- `src/modules/media/media.routes.ts`: herkese açık
- `src/modules/media/media.admin.routes.ts`: panel
