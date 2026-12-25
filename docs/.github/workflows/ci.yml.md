# `.github/workflows/ci.yml`

> **Özet:** Her push'ta GitHub'ın çalıştırdığı kontroller.

## Ne işe yarar?
`main`, `test` ve `phase-*` dallarında çalışır; hata birleştirmeden önce görülür.

## Nasıl çalışır? (adım adım)
1. `quality`: veritabanı `compose.yaml` ile açılır; derleme, biçim, lint, tip, rehber, birim ve entegrasyon testleri çalışır.
2. `image`: iki Docker imajı derlenir; canlı sunucu dosyaları (`compose.yaml`, `Caddyfile`, betikler) doğrulanır.

## Kullanılan kavramlar
- **CI (sürekli entegrasyon):** Her değişikliğin otomatik denenmesi.
- **ShellCheck:** Bash betiklerindeki yaygın hataları bulan araç.

## Dikkat / sık yapılan hatalar
- Yetkisi yalnızca okumadır; gizli anahtar kullanmaz, yayın yapmaz.
