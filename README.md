# PadScreen web sitesi

Derleme adımı olmayan statik site. Yerelde önizleme:

```bash
python3 -m http.server 8791 --directory Website
```

## Yayına almadan önce
1. `assets/config.js` dosyasını doldur:
   - `macDownloadURL`: notarize edilmiş DMG'nin adresi (ör. GitHub Releases `.../releases/latest/download/PadScreen.dmg`)
   - `appStoreURL`: iPad uygulaması yayınlanınca App Store bağlantısı
   - `supportURL`: destek e-postası (`mailto:`) ya da sayfası
   Boş bırakılan düğmeler "yakında" olarak görünür.
2. `privacy.html` App Store Connect'teki "Gizlilik Politikası URL'si" alanına verilecek sayfadır. Uygulamanın veri davranışı değişirse bu sayfayı da güncelle.

## Barındırma
- Site Turkticaret hostingde (yusuffiliz.com.tr ile aynı cPanel hesabı, klasör `/getpadscreen.com`) ve **https://getpadscreen.com** adresinden yayında. SSL'i cPanel AutoSSL verir.
- Yüklemek: değişiklikleri commit et, sonra `./yukle.sh` (önce görmek için `./yukle.sh --deneme`). FTP şifresi Anahtar Zinciri'nde (`yusuffiliz-ftp`).
- `.htaccess`: cPanel bloğu + 404 sayfası, www → çıplak alan adı ve http → https yönlendirmesi.
- DNS (Turkticaret): `@` A kaydı `31.186.11.109`, `www` CNAME `getpadscreen.com`.
- DMG sitenin içinde değil, GitHub Releases'ta (`yfiliz/padbridge`) durur; `config.js` en son sürümün `PadScreen.dmg` dosyasını gösterir. GitHub Pages kapalı.
