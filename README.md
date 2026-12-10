# PadScreen web sitesi

Derleme adımı olmayan statik site. Yerelde önizleme:

```bash
python3 -m http.server 8791 --directory Website
```

## Yayına almadan önce
1. `assets/config.js` dosyasını doldur:
   - `macDownloadURL`: notarize edilmiş DMG'nin adresi (ör. GitHub Releases `.../releases/latest/download/PadBridge.dmg`)
   - `appStoreURL`: iPad uygulaması yayınlanınca App Store bağlantısı
   - `supportURL`: destek e-postası (`mailto:`) ya da sayfası
   Boş bırakılan düğmeler "yakında" olarak görünür.
2. `privacy.html` App Store Connect'teki "Gizlilik Politikası URL'si" alanına verilecek sayfadır. Uygulamanın veri davranışı değişirse bu sayfayı da güncelle.

## Barındırma (ücretsiz)
- **GitHub Pages:** depoyu GitHub'a koy, Settings → Pages → kaynak olarak `Website/` klasörünü yayınlayan bir Action ya da `gh-pages` dalı seç.
- **Cloudflare Pages / Netlify:** "build command" boş, "output directory" `Website`.
- DMG dosyasını sitenin içine koyma; GitHub Releases'a yükle ve bağlantısını `config.js`'e yaz.
