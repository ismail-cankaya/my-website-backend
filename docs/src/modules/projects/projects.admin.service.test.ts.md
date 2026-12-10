# `src/modules/projects/projects.admin.service.test.ts`

> **Özet:** Admin proje servisinin birim testleri: kaydetmede `EDIT_CONFLICT` / `NotFoundError` ayrımı; yayında slug çakışmasının doğru alanı göstermesi ve sürümün içerikten önce denetlenmesi; sıralamada tekrarlı id'nin reddi.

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

```ts
findSlugOwnersMock.mockResolvedValue([{ slug: "y", locale: "tr" }]);
expect(error).toMatchObject({ code: "SLUG_TAKEN", details: [{ path: "translations.en.slug", … }] });
```
Bu projenin EN slug'ı `"y"`; başka bir proje onu TR'de kullanıyor. Hata **bu** projenin EN alanını göstermeli ve öteki projenin dilini (TR) söylemeli. Yayın satırları hiç yazılmamalı (`writePublishedMock` çağrılmaz).

```ts
beforeEach(() => { vi.resetAllMocks(); });
```
Her testten önce bütün sahte fonksiyonlar sıfırlanır; bir testin ayarladığı dönüş değeri ötekine sızmaz.

## Bağlantılı dosyalar
- `projects.admin.service.ts`
