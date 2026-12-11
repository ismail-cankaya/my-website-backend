# `src/shared/date.ts`

> **Özet:** `Date` → `"2026-12-04"` dönüşümü (`toIsoDate`). Yazı yanıtları ve admin taslak durumu aynı biçimi kullanır.

## Ne işe yarar?
Phase 5a'da `posts.mapper.ts`'teydi; Phase 5b'de taslak durumu (`drafts.ts`) da kullandığı için ortak klasöre taşındı.

## Kod üzerinden açıklama
```ts
return date.toISOString().slice(0, 10);
```
`toISOString()` her zaman UTC'dir: `"2026-12-04T00:00:00.000Z"`. İlk 10 karakter tarihtir. Sunucunun saat diliminden etkilenmez.

## Bağlantılı dosyalar
- `src/modules/posts/posts.mapper.ts`, `src/shared/drafts.ts`: kullananlar
