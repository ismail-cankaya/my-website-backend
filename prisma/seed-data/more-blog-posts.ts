import type { Post } from "./types.js";
import { bulletList, codeBlock, doc, heading, inlineCode, paragraph, quote } from "./builders.js";

// Two shorter sample blog posts, copied from the frontend (src/features/posts/mock-data/more-blog-posts.ts).

const TOKENS_CODE = `:root {
  --palette-navy-900: #0f1a2b;
}

[data-theme="navy"] {
  --color-background: var(--palette-navy-900);
}`;

const designTokens: Post = {
  id: "design-tokens-in-practice",
  type: "blog",
  publishedAt: "2026-10-30",
  cover: "code",
  translations: {
    tr: {
      slug: "tasarim-tokenlari",
      title: "Tasarım token'ları ile tek kaynaktan stil",
      excerpt: "Renk ve ölçüleri tek bir yerde tutmak, iki temalı bir siteyi nasıl sadeleştirdi?",
      author: "Tasarım Ekibi",
      tags: ["CSS", "Tasarım sistemi"],
      body: doc(
        paragraph(
          "Sitemizde iki zemin var: lacivert ve kum. Bileşenler hangi zeminde olduklarını bilmez; yalnızca ",
          inlineCode("--color-background"),
          " gibi anlamlı adlar kullanır.",
        ),
        codeBlock(TOKENS_CODE, "css"),
        heading("İki katman"),
        bulletList(
          "Palet: renklerin kendisi. Yalnızca tema dosyası kullanır.",
          "Anlam: arka plan, metin, vurgu. Bileşenler yalnızca bunları kullanır.",
        ),
        quote("Bir rengi değiştirmek tek satırlık bir iş olmalı."),
        paragraph("Yeni bir tema eklemek artık yalnızca anlam katmanını yeniden eşlemek demek."),
      ),
    },
    en: {
      slug: "design-tokens-in-practice",
      title: "One source of style with design tokens",
      excerpt: "How keeping colours and sizes in one place simplified a site with two themes.",
      author: "Design Team",
      tags: ["CSS", "Design system"],
      body: doc(
        paragraph(
          "Our site has two backgrounds: navy and sand. Components do not know which one they sit on; they only use meaningful names like ",
          inlineCode("--color-background"),
          ".",
        ),
        codeBlock(TOKENS_CODE, "css"),
        heading("Two layers"),
        bulletList(
          "Palette: the colours themselves. Only the theme file uses them.",
          "Meaning: background, text, accent. Components only use these.",
        ),
        quote("Changing a colour should be a one-line job."),
        paragraph("Adding a new theme now only means mapping the meaning layer again."),
      ),
    },
  },
};

const testingStrategy: Post = {
  id: "our-testing-strategy",
  type: "blog",
  publishedAt: "2026-10-08",
  cover: "list",
  translations: {
    tr: {
      slug: "test-stratejimiz",
      title: "Neyi, ne kadar test ediyoruz?",
      excerpt: "Birim, entegrasyon ve uçtan uca testler arasında dengeyi nasıl kuruyoruz.",
      author: "Mühendislik Ekibi",
      tags: ["Test", "Kalite"],
      body: doc(
        paragraph(
          "Her şeyi test etmek mümkün değil; önemli olanı test etmek mümkün. Bizim kuralımız basit: kullanıcının fark edeceği her davranışın bir testi olmalı.",
        ),
        heading("Üç katman"),
        bulletList(
          "Birim testleri: hesaplamalar ve kurallar. Saniyeler içinde çalışır.",
          "Entegrasyon testleri: API uçları gerçek veritabanıyla.",
          "Uçtan uca testler: gerçek tarayıcıda, ziyaretçinin izlediği yol.",
        ),
        paragraph(
          "Bir hata bulunduğunda önce onu yakalayan testi yazarız, sonra düzeltiriz. Böylece aynı hata ikinci kez gelmez.",
        ),
      ),
    },
    en: {
      slug: "our-testing-strategy",
      title: "What we test, and how much",
      excerpt: "How we balance unit, integration and end-to-end tests.",
      author: "Engineering Team",
      tags: ["Testing", "Quality"],
      body: doc(
        paragraph(
          "Testing everything is impossible; testing what matters is not. Our rule is simple: every behaviour a user would notice deserves a test.",
        ),
        heading("Three layers"),
        bulletList(
          "Unit tests: calculations and rules. They run in seconds.",
          "Integration tests: API endpoints against a real database.",
          "End-to-end tests: in a real browser, along the visitor's path.",
        ),
        paragraph(
          "When we find a bug we first write the test that catches it, then fix it. That way the same bug never comes back.",
        ),
      ),
    },
  },
};

export const MORE_SAMPLE_BLOG_POSTS: Post[] = [designTokens, testingStrategy];
