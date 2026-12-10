# `src/modules/auth/sessionCookie.test.ts`

> **Özet:** Oturum çerezi ayarlarının testleri: `secure` yalnızca canlıda açık mı, diğer ayarlar belirtimdeki değerlerde mi.

## Kod üzerinden açıklama
```ts
expect(getSessionCookieOptions(false)).toEqual({ httpOnly: true, sameSite: "strict", path: "/api/v1", maxAge: 8 * 60 * 60 * 1000, secure: false });
```
`toEqual` bütün nesneyi karşılaştırır: bir ayar değişir ya da yanlışlıkla kaldırılırsa (ör. `httpOnly`) test kırılır. Güvenlik ayarlarının sessizce değişmemesi için bilerek katı yazılmıştır.

## Kullanılan kavramlar
- **Unit test**, **regression test (gerileme testi):** Doğru davranışın ileride bozulmasını yakalamak.

## Bağlantılı dosyalar
- `sessionCookie.ts`
