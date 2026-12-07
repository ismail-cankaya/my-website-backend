# Proje Kuralları

Bu kurallar üç repo için de geçerlidir: `my-website-frontend`, `my-website-backend`, `my-website-docs`.

## Proje
Kurumsal bir şirket sitesi: geliştirilen projelerin tanıtımı, blog ve haber yazıları. Blog sitesi değil, kurumsal site.
Site ve şirket adı henüz belli değil; marka bilgileri tek bir yapılandırma dosyasında tutulur.

## Tasarım
- "Yapay zekâ ile üretilmiş" görünüm yok. Referans: Apple.
- Bol boşluk, güçlü tipografi, sade renk paleti, ölçülü ve akıcı geçişler.
- Yasak: gradyan bombardımanı, glow efektleri, emoji, hazır şablon görünümü, gereksiz süsleme.
- Geçişler `prefers-reduced-motion` ayarına uyar.

## Kod
- Okunabilirlik her şeyden önce gelir: kısa fonksiyonlar, açık isimler, tek sorumluluk.
- Karmaşık tek satırlıklar ve "akıllıca" numaralar yok.
- Katmanlar ayrık tutulur (backend: routes → controllers → services → veri erişimi).

## Süreç
- İş phase'lere, her phase adımlara bölünür. Büyük işler birden fazla phase olur.
- Her phase'in planı önce `my-website-docs/phases/` altına yazılır ve onaylanır.

## Git
- Dallar: `main`, `test`, `phase-N-kisa-ad`. Akış: phase dalı → `test` → `main`.
- Phase dalı her zaman `test`'ten açılır.
- Commit mesajları Conventional Commits, İngilizce: `feat: ...`, `fix: ...`, `docs: ...`, `chore: ...`.
- Commit'lerde Claude etiketi, `Co-Authored-By` veya `Claude-Session` satırı **bulunmaz**.
- **Push ve merge yalnızca açık onayla yapılır.**
