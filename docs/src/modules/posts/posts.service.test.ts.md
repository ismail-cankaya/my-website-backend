# `src/modules/posts/posts.service.test.ts`

> **Özet:** Yazılar service'inin birim testleri: sayfa numarası doğru `skip`/`take`'e çevriliyor mu, tür adı doğru çevriliyor mu, bulunamayan yazı `NotFoundError` veriyor mu.

## Ne işe yarar?
Repository `vi.mock` ile sahtelenir (bkz. `projects.service.test.ts.md`). Testler service'in repository'ye **ne sorduğunu** kontrol eder:

```ts
await listPosts({ locale: "tr", type: "news", page: 3, pageSize: 12 });
expect(findPostsMock).toHaveBeenCalledWith({ type: "NEWS", skip: 24, take: 12 });
```
3. sayfa = ilk 24 yazıyı atla. Bir hata (ör. `page * pageSize`) bir sayfanın tamamen atlanmasına yol açardı; bu test onu yakalar.

## Kullanılan kavramlar
- **Mock**, **interaction testing (etkileşim testi):** Bir bağımlılığın hangi argümanlarla çağrıldığını doğrulamak.

## Bağlantılı dosyalar
- `posts.service.ts`
