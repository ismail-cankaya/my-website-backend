# `test/integration/admin.integration.test.ts`

> **Özet:** Admin router'ının ortak kurallarının testleri: girişsiz istek 401 alır (büyük gövdeyle bile), herkese açık uçlarda 100 KB sınırı sürer.

## Ne işe yarar?
| Test | Beklenen |
|---|---|
| Girişsiz `GET /api/v1/admin/projects` | `401 UNAUTHENTICATED` |
| Girişsiz, 200 KB gövdeli `POST` | `401` (gövde okunmadan; `413` değil) |
| 150 KB gövdeli `POST /api/v1/auth/login` | `413 PAYLOAD_TOO_LARGE` |

## Kod üzerinden açıklama
```ts
function bodyOfSize(kilobytes: number) {
  return { padding: "x".repeat(kilobytes * 1024) };
}
```
İstenen büyüklükte bir JSON gövde üretir. İkinci test, oturum kontrolünün gövde okumadan **önce** geldiğini kanıtlar: sıra ters olsaydı yanıt `401` değil `413` olurdu (admin sınırı 1 MB, 200 KB'ı kabul ederdi; ama genel 100 KB sınırı önce gelseydi `413`).

## Bağlantılı dosyalar
- `src/modules/admin.router.ts`, `src/modules/router.ts`

## Phase 6
Yazma istekleri `Origin: TEST_ORIGIN` taşır. Taşımasaydı Origin kontrolü (`requireSameOrigin`) her şeyden önce çalıştığı için yanıt `403` olurdu ve bu testler gövde sınırını değil Origin kuralını ölçerdi.
