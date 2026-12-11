# `src/shared/middleware/requireSameOrigin.test.ts`

> **Özet:** Origin kontrolünün birim testleri: okuma istekleri serbest, sitenin adresinden gelen yazma geçer, başlıksız ya da başka adresten gelen yazma `403 FORBIDDEN_ORIGIN` alır.

## Nasıl çalışır?
Express uygulaması kurulmaz. Ara katmanın okuduğu iki şey sahte bir `request` nesnesiyle verilir: `method` ve `get("origin")`. `next` bir **mock** fonksiyondur (`vi.fn()`); test, `next`'in argümansız mı (devam) yoksa bir hatayla mı (red) çağrıldığına bakar.

| Test | Beklenen |
|---|---|
| `GET`, `HEAD`, `OPTIONS` başlıksız | `next()` |
| `POST` sitenin adresiyle | `next()` |
| `POST` başlıksız | `ForbiddenError`, `403`, `FORBIDDEN_ORIGIN` |
| `PUT`, `DELETE` başka siteden | aynı |
| `http://localhost:3000.evil.com`, `http://localhost:30001` | reddedilir (tam eşitlik, "ile başlar" değil) |

## Kullanılan kavramlar
- **Test double / mock:** gerçeğinin yerine geçen sahte nesne (`fakeRequest`, `vi.fn()`).

## Bağlantılı dosyalar
- `requireSameOrigin.ts`; uçtan uca hâli: `test/integration/sameOrigin.integration.test.ts`
