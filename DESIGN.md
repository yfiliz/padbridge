# PadScreen web sitesi — tasarım kararları

## Brief
- Konu: PadScreen, Mac pencerelerini iPad/iPhone'da ayrı pencereler olarak açan ücretsiz uygulama.
- Kitle: iPad'i Mac'in yanında ikinci çalışma yüzeyi olarak kullanmak isteyen Mac kullanıcıları.
- Görev: Mac uygulamasını indirtmek, iPad uygulamasına yönlendirmek, güven vermek (ücretsiz, hesapsız, şifreli).
- Dil: TR (varsayılan) + EN. Yığın: framework'süz statik HTML/CSS/JS (GitHub Pages). Derleme adımı yok.
- GSAP/Lenis kullanılmadı: derleme adımı ve dış bağımlılık istemiyoruz. Tek saat kuralı `site.js` içindeki tek `requestAnimationFrame` döngüsüyle (`clock`) sağlanıyor; görünmeyen sekmede ve hareket azaltıldığında durur.

## Konsept seçimi
| | Fikir | Dayanak | İmza | O/F/Fe/P |
|---|---|---|---|---|
| A. Formal | Sayfadaki her şey bir penceredir | ürünün nesnesi pencere | bölümler pencere gibi açılır | 3/4/4/3 |
| B. Mekanizma | Ziyaretçi iPad penceresini köşesinden tutup boyutlandırır, Mac penceresi aynı ölçüye gelir | ürünün asıl özelliği: iPad penceresi boyutlanınca Mac penceresi de boyutlanır | sürüklenebilir, canlı eşleşen iki pencere | 4/5/4/1 |
| C. Ad | "Bridge": iki cihaz arasında bir köprü kurulur | ad | köprü kaydırmayla çizilir | 2/3/5/4 |

Seçilen: **B**. Ürünü anlatmak yerine ürünün davranışını sayfada yaşatıyor ve başka bir ürüne taşınamaz. A'dan ödünç: 404 sayfası "Mac'te kapatılmış bir pencere".

## Konsept kartı
```
Idea:        iPad'deki pencereyi tut ve boyutlandır; Mac'teki pencere onu izler.
Metaphor:    masaüstü pencere yöneticisi (pencere, başlık çubuğu, köşe tutamacı)
Signature:   hero sahnesi: sürüklenebilir iPad penceresi + gecikmeli izleyen Mac penceresi + akan bağlantı çizgisi
Emotion:     "bu gerçekten benim pencerem" hissi; sakin, kesin, hızlı
Motion verb: kalk ve yerleş (lift and land): öğeler hafifçe kalkar, yerine oturur
Screenshot:  kobalt zeminde dev başlık, altında Mac ve iPad, aralarında akan çizgi
```

## Sanat yönetimi
- Palet (ikondan türetildi):
  - cobalt `#2448DB` (hero ve son bölüm zemini), paper `#EEF1F6` (içerik zemini), night `#0A0F24` (kurulum bölümü, cihaz gövdeleri)
  - ink: zemine göre `#FFFFFF` / `#0A0F24` / `#EEF1F6`
  - muted: `#D6DEFF` / `#4A5370` / `#A3ACC7` (hepsi AA)
  - accent: sky `#8ED4FF` (ikondaki ok), paper'da cobalt
- Zemin, ekranın ortasındaki bölüme göre `html[data-theme]` ile yumuşakça değişir; tüm metin rengi aynı değişkenden gelir.
- Yazı: Mona Sans (değişken, genişlik 75–125, ağırlık 200–900), tek aile. Başlıklar geniş ve ağır, negatif aralık; gövde normal genişlik 16–18 px.
- Biçim: cihazlar ve pencereler yuvarlak köşe (12–28 px); düğmeler hap biçimi.
- Hareket: ease `cubic-bezier(.2,.8,.2,1)`; büyük öğeler 900–1200 ms, küçükler 250–400 ms; gecikme farkı 60 ms.
- Bölümler: hero (sahne), rakamlar satırı, sabit sahneli özellik bölümleri, gece zeminde 3 adımlı kurulum, iki sütunlu SSS, kobalt zeminde dev wordmark'lı kapanış.
- Görseller: cihazlar bilinçli olarak şematik çizim (sahte ekran görüntüsü değil). Gerçek ekran görüntüleri App Store çekimlerinden sonra eklenebilir.

## Genericness testi
- Ortalanmış hero + gradyan blob → kaldırıldı; sola yaslı dev başlık ve düz kobalt zemin.
- Üç eşit özellik kartı → sabit sahne + bölüm listesi.
- Her başlıkta küçük etiket → yok.
