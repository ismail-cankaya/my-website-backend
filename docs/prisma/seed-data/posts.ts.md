# `prisma/seed-data/posts.ts`

> **Özet:** Bütün örnek yazıları (4 blog, 2 haber) tek listede toplar. `seedDatabase.ts` yalnızca bu listeyi okur.

## Ne işe yarar?
Yazılar üç dosyaya bölünmüş durumda. Bu dosya onları birleştirir; seed'in yazıların nasıl bölündüğünü bilmesine gerek kalmaz.

## Kod üzerinden açıklama
```ts
export const SAMPLE_POSTS: Post[] = [
  ...SAMPLE_BLOG_POSTS,
  ...MORE_SAMPLE_BLOG_POSTS,
  ...SAMPLE_NEWS_POSTS,
];
```
`...` (**spread**) her listenin öğelerini yeni bir listeye açar.

## Kullanılan kavramlar
- **Spread operator:** Dizileri birleştirmek.

## Bağlantılı dosyalar
- `blog-posts.ts`, `more-blog-posts.ts`, `news-posts.ts`: birleştirilen listeler
- `seedDatabase.ts`: kullanan
- `my-website-frontend/src/features/posts/mock-data/index.ts`: frontend'deki karşılığı
