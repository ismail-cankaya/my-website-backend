# `src/shared/errors/index.ts`

> **Özet:** Hata sınıflarını tek bir yerden dışa aktaran dosya. Başka dosyalar `../errors/index.js`'ten hepsini birden alır.

## Ne işe yarar?
Her hata sınıfı kendi dosyasında durur, ama kullanan tarafın üç ayrı satır yazmasına gerek yoktur:

```ts
import { AppError, NotFoundError } from "../errors/index.js";
```

## Kod üzerinden açıklama
```ts
export { NotFoundError } from "./NotFoundError.js";
```
**Re-export:** Bu dosya sınıfı kendisi tanımlamaz, başka dosyadan alıp aynen dışarı verir. İçe aktarmada `.js` uzantısı yazılır; Node.js ESM modunda uzantısız yolu çözmez, TypeScript de derlenmiş dosyanın adını (`.js`) bekler.

`ErrorDetail` bir tiptir; `export { AppError, type ErrorDetail }` satırındaki `type` sözcüğü, derlenmiş JavaScript'te bu adın aranmamasını söyler (tipler çalışma anında yoktur).

Phase 5b'de `ConflictError` (409) eklendi.

## Kullanılan kavramlar
- **Barrel file:** Bir klasörün dışa açtığı her şeyi toplayan giriş dosyası.
- **ESM (ECMAScript Modules):** `import`/`export` ile çalışan standart modül sistemi (`package.json` → `"type": "module"`).

## Dikkat
- Barrel dosyaları büyüdükçe döngüsel içe aktarmaya yol açabilir. Burada yalnızca küçük, bağımsız hata sınıfları var.
