# `src/shared/image.schema.ts`

> **Özet:** İçeriğin bir görsele nasıl başvurduğunu tanımlar: dosyanın kimliği, genişliği ve yüksekliği.

## Ne işe yarar?
Proje görseli, yazı kapağı, yazı içindeki görsel ve profil fotoğrafı aynı biçimi kullanır. Ölçü kimlikle birlikte taşınır; sayfa görsel yüklenmeden yerini ayırır ve içerik kaymaz.

## Kullanılan kavramlar
- **CLS (Cumulative Layout Shift):** sayfanın yüklenirken kayması; ölçü baştan bilinince oluşmaz.
- **Geriye uyumluluk:** `default(...)`, bu alanlar yokken kaydedilmiş taslakların da okunmasını sağlar.

## Bağlantılı dosyalar
- `src/modules/projects/projects.draft.schema.ts`: proje görseli
- `src/modules/posts/posts.draft.schema.ts`: yazı kapağı
- `src/shared/richText.schema.ts`: yazı içindeki görsel
