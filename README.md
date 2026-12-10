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

## Barındırma
- Site GitHub Pages'te (`yfiliz/padbridge` deposu, `main` dalı, kök klasör) ve **https://getpadscreen.com** adresinden yayında. `CNAME` dosyası alan adını tutar; silme.
- DNS (Turkticaret): `@` için dört A kaydı `185.199.108.153`, `.109`, `.110`, `.111`; `www` için CNAME `yfiliz.github.io`. Eski `yfiliz.github.io/padbridge` adresi otomatik olarak getpadscreen.com'a yönlenir.
- DMG sitenin içinde değil, GitHub Releases'ta durur; `config.js` en son sürümün DMG'sini gösterir.
- Yayına almak: bu klasörde commit + `git push`. Bir iki dakikada canlıya çıkar.
