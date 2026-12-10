# `src/modules/projects/projects.admin.service.test.ts`

> **Özet:** `saveProject`'in birim testleri: yazma başarısız olduğunda taslak hâlâ varsa `EDIT_CONFLICT`, yoksa `NotFoundError`.

## Kod üzerinden açıklama
```ts
vi.mock("./projectDrafts.repository.js", () => ({ findProjectDraft: vi.fn(), saveProjectDraft: vi.fn() }));
```
Repository sahtelenir (**mock**); veritabanı gerekmez. Test yalnızca servisin karar mantığını sınar: aynı "yazılmadı" sonucundan iki farklı hata çıkması.

```ts
const error = await saveProject(INPUT).catch((caught: unknown) => caught);
expect(error).toMatchObject({ code: "EDIT_CONFLICT" });
```
Hatanın hem sınıfı hem kodu kontrol edilir; `catch` hatayı değer olarak yakalar.

## Bağlantılı dosyalar
- `projects.admin.service.ts`
