# `src/cli/adminArgs.test.ts`

> **Özet:** `parseAdminArgs`'ın testleri: bayraklar doğru okunuyor mu, `--email` eksikse hata veriyor mu.

## Kod üzerinden açıklama
```ts
expect(() => parseAdminArgs(["--name", "Ad Soyad"], ["email", "name"])).toThrow(/--email/);
```
Hata mesajı eksik bayrağın adını içermeli; kullanıcı neyi unuttuğunu görür. `toThrow` bir fonksiyon bekler, bu yüzden çağrı `() => …` içine alınır.

## Kullanılan kavramlar
- **Unit test**.

## Bağlantılı dosyalar
- `adminArgs.ts`
