# Proje Kuralları

Bu kurallar üç repo için de geçerlidir: `my-website-frontend`, `my-website-backend`, `my-website-docs`.

## Proje
İsmail Çankaya'nın **kişisel sitesi**: geliştirdiği projeler, hakkında ve blog yazıları (`my-website-docs/decisions/007-personal-site.md`).
Dil birinci tekil kişidir ("ben"). Uydurma bilgi yazılmaz: rakamlar içerikten hesaplanır, doldurulmayan bilgi gösterilmez.
Ad ve site adresi tek bir yapılandırma dosyasındadır; diğer kişisel bilgiler panelden (Hakkımda) düzenlenir.

## Tasarım
- "Yapay zekâ ile üretilmiş" görünüm yok. Referans: Apple.
- Bol boşluk, güçlü tipografi, sade renk paleti, ölçülü ve akıcı geçişler.
- Ton: profesyonel ve kişisel. Güven veren, sade, abartısız.
- **Sade ama monoton değil:** kaydırmaya tepki veren, katmanlı, akıcı geçişler (Apple ürün sayfaları gibi). Ayrıntı: `my-website-docs/phases/phase-1-design-system.md`.
- Renk paleti: Gece laciverti + Kobalt (`my-website-docs/decisions/002-color-palette.md`). Kobalt yalnızca butonlarda ve bağlantı/vurgu metinlerinde. Saf beyaz `#FFFFFF` kullanılmaz.
- Sayfa temaları (`my-website-docs/decisions/005-page-themes.md`): tanıtım sayfaları lacivert zemin (`navy`), blog/haber yazı detayı ve admin açık kum zemin (`sand`). Bir sayfanın içinde zemin değişmez; farklı tonlar yalnızca yuvarlak köşeli panel olarak gelir.
- Font: Instrument Sans (+ kod için JetBrains Mono) — `my-website-docs/decisions/004-typography.md`. Tüm ölçüler: `my-website-docs/design/tokens.md`.
- Geçişler `prefers-reduced-motion` ayarına uyar.

### Yasak: yapay zekâ sitelerinin klişeleri
- **Renkler:** parlayan mor, eflatun, indigo (`#6366F1` vb.), neon camgöbeği, mor→pembe / mor→mavi gradyanlar.
- **Efektler:** glow / neon parlama, arka plan gradyan lekeleri (blob, mesh), glassmorphism, parıldayan kenarlıklar, "aurora" arka planlar, yıldız/parçacık animasyonları.
- **Fontlar:** Inter, Geist, Space Grotesk, Manrope, Poppins, Sora, Outfit, Plus Jakarta Sans gibi yapay zekâ ve SaaS şablonlarında aşırı kullanılan fontlar.
- **İçerik:** emoji, "✨ Yapay zekâ destekli" türü rozetler, her başlıkta gradyan metin, hazır şablon görünümü, gereksiz süsleme.
- Fontlar Türkçe karakterleri (ç, ğ, ı, İ, ö, ş, ü) eksiksiz desteklemelidir.

## Kod
- Okunabilirlik her şeyden önce gelir: kısa fonksiyonlar, açık isimler, tek sorumluluk.
- Karmaşık tek satırlıklar ve "akıllıca" numaralar yok.
- Mimari kurallar: `my-website-docs/architecture.md` (zorunlu). Özetle:
  - Backend: özellik bazlı modüller, katmanlar `routes → controller → service → repository`.
  - Frontend: ince sayfalar, `features/` altında özellikler, animasyonlar yalnızca `components/motion/`, renkler yalnızca token'lardan.
  - TypeScript `strict`, `any` yok; kod içi isimler ve yorumlar İngilizce.

## Kod rehberleri (frontend ve backend, tüm phase'ler)
- Her repoda `docs/` klasörü vardır. Yazılan **her kod dosyası** için bir rehber dosyası bulunur.
- Yol kodu birebir yansıtır: `src/components/ui/Button.tsx` → `docs/src/components/ui/Button.tsx.md`; kökteki dosyalar: `next.config.ts` → `docs/next.config.ts.md`.
- Kapsam: `.ts`, `.tsx`, `.js`, `.mjs`, `.cjs`, `.css` (testler dahil). Kapsam dışı: JSON veri/ayar dosyaları, otomatik üretilen dosyalar (`next-env.d.ts`).
- Rehber Türkçe yazılır, şablon: `my-website-docs/templates/code-guide-template.md`. Özet + ayrıntılı açıklama + kullanılan kavramların adları.
- Kod değişince rehberi **aynı commit'te** güncellenir. `npm run docs:check` eksik rehberi yakalar ve commit öncesi otomatik çalışır.

## Süreç
- İş phase'lere, her phase adımlara bölünür. Büyük işler birden fazla phase olur.
- Her phase'in planı önce `my-website-docs/phases/` altına yazılır ve onaylanır.

## Git
- Dallar: `main`, `test`, `phase-N-kisa-ad`. Akış: phase dalı → `test` → `main`.
- Phase dalı her zaman `test`'ten açılır.
- Commit mesajları Conventional Commits, İngilizce: `feat: ...`, `fix: ...`, `docs: ...`, `chore: ...`.
- Commit'lerde Claude etiketi, `Co-Authored-By` veya `Claude-Session` satırı **bulunmaz**.
- **Push ve merge yalnızca açık onayla yapılır.**
- **`main` = canlı.** `main`'e yalnızca testleri tamamlanmış ve canlıya uygun işler girer. Phase dalları önce `test`'e merge edilir; `test` → `main` ayrı bir onayla ve ancak testler geçtikten sonra yapılır. (Tek istisna: Phase 0 kurulumu.)
