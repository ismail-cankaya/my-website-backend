# `src/cli/runCommand.ts`

> **Özet:** Komut satırı betiklerinin ortak çerçevesi: görevi çalıştırır, sonucu ya da hatayı yazar, çıkış kodunu ayarlar ve veritabanı bağlantısını her durumda kapatır.

## Ne işe yarar?
İki betik (`create-admin.ts`, `set-admin-password.ts`) aynı şeyi yapar: bir iş yap, sonucu yaz, hata olursa 1 koduyla çık, sonunda bağlantıyı kapat. Bu tekrar tek fonksiyonda toplanır.

## Kod üzerinden açıklama
```ts
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
```
- Hata mesajı ekrana yazılır (yığın izi değil): "An account with this email already exists".
- `process.exitCode = 1`: komut başarısız bitti. Başka betikler ve CI araçları bunu çıkış kodundan anlar. `process.exit(1)` yerine kod ayarlanır; böylece `finally` çalışır ve bağlantı düzgün kapanır.
- `$disconnect` olmadan açık veritabanı bağlantısı Node'u çalışır tutar; komut bitmez.

Başarı mesajı `process.stdout.write` ile yazılır: projede `console.log` kullanılmaz (ESLint kuralı); hata için `console.error` serbesttir.

## Kullanılan kavramlar
- **Exit code (çıkış kodu):** 0 = başarılı, 0 dışı = hata.
- **Template method / wrapper:** Ortak akışı tek fonksiyonda tutup değişen kısmı (görev) parametre olarak almak.

## Bağlantılı dosyalar
- `create-admin.ts`, `set-admin-password.ts`
