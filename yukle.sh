#!/bin/bash
# getpadscreen.com — site dosyalarını Turkticaret hostinge (FTPS) yükler.
#   ./yukle.sh --deneme   Neyin yükleneceğini gösterir, hiçbir şey göndermez.
#   ./yukle.sh            git'teki site dosyalarının hepsini yükler.
#   ./yukle.sh --dmg <PadScreen-x.y.z.dmg>   yalnız DMG'yi /indir/PadScreen.dmg olarak yükler.
# Şifre yusuffiliz.com.tr ile aynı cPanel hesabı; Anahtar Zinciri'nden okunur (bu dosyada yok):
#   security add-generic-password -U -s yusuffiliz-ftp -a hay355gamezocom -w
# Sunucudan hiçbir şey silmez; .well-known, cgi-bin, .user.ini, php.ini'ye dokunmaz.
set -euo pipefail
cd "$(dirname "$0")"
FTP_HOST="${FTP_HOST:-cpanel09-web-host-cl.turkticaret.net}"
FTP_USER="${FTP_USER:-hay355gamezocom}"
REMOTE_DIR="/getpadscreen.com"
SITE_URL="https://getpadscreen.com"
SKIP='^(README\.md|DESIGN\.md|yukle\.sh|\.gitignore)$'

DMG_SRC=""; [ "${1:-}" = "--dmg" ] && { DMG_SRC="${2:?DMG dosyası ver}"; [ -f "$DMG_SRC" ] || { echo "Yok: $DMG_SRC"; exit 1; }; }
if [ -z "$DMG_SRC" ] && { ! git diff --quiet HEAD || [ -n "$(git ls-files --others --exclude-standard)" ]; }; then
  echo "git'e kaydedilmemiş değişiklik var. Önce commit et, sonra tekrar çalıştır."; exit 1
fi
if [ -n "$DMG_SRC" ]; then
  ordered=("indir/PadScreen.dmg  ←  $DMG_SRC")
else
files=(); while IFS= read -r f; do [[ "$f" =~ $SKIP ]] || files+=("$f"); done < <(git ls-files)
# index.html en sonda: yükleme sırasında sayfa eksik dosyalara bağlanmasın
ordered=(); for f in "${files[@]}"; do [ "$f" != index.html ] && ordered+=("$f"); done; ordered+=(index.html)
fi
echo "Yüklenecek ${#ordered[@]} dosya:"; printf '  %s\n' "${ordered[@]}"
[ "${1:-}" = "--deneme" ] && { echo "(Deneme: hiçbir şey gönderilmedi.)"; exit 0; }

PASS=$(security find-generic-password -s yusuffiliz-ftp -a "$FTP_USER" -w 2>/dev/null) || {
  echo "Anahtar Zinciri'nde FTP şifresi yok: security add-generic-password -U -s yusuffiliz-ftp -a $FTP_USER -w"; exit 1; }
ftp() { curl -sS --ssl-reqd --connect-timeout 15 -K <(printf 'user = "%s:%s"\n' "$FTP_USER" "$PASS") "$@"; }
BASE="ftp://$FTP_HOST"
# Bu sunucu şifreli bağlantıda ~16 KB'tan büyük tek aktarımı kesiyor: geçici ada kaldığı yerden devam ederek yaz,
# geri indirip md5 ile doğrula, sonra tek hamlede asıl adına taşı (canlı dosya hiç yarım kalmaz).
trap 'unset PASS' EXIT
remote_size() { ftp -I "$BASE$1" 2>/dev/null | tr -d '\r' | awk 'tolower($1)=="content-length:"{print $2}'; }
# Kopan yerden devam eder: sunucudaki boyutu sorar, eksik kısmı ekler (APPE). Bağlantı ~16 KB'ta kesilse
# de her turda ilerler; bir parçanın kopması dosyayı baştan yüklemeyi gerektirmez.
upload_once() {
  local total size prev=-1 stall=0
  total=$(stat -f %z "$1")
  ftp --ftp-create-dirs -T /dev/null "$BASE$2" 2>/dev/null || return 1
  while :; do
    size=$(remote_size "$2"); size=${size:-0}
    [ "$size" = "$total" ] && return 0
    [ "$size" -gt "$total" ] && return 1
    if [ "$size" = "$prev" ]; then stall=$((stall + 1)); [ $stall -ge 8 ] && return 1; sleep 2; else stall=0; fi
    prev=$size
    ftp -C - -T "$1" "$BASE$2" 2>/dev/null || true
  done
}
# $1 yerel dosya, $2 sunucudaki yol (REMOTE_DIR'e göre)
put() {
  printf '  ↑ %s ... ' "$2"; local tmp="$REMOTE_DIR/$2.yukleniyor" want ok=0 attempt
  want=$(md5 -q "$1")
  for attempt in 1 2 3 4 5; do
    ftp -Q "DELE $tmp" "$BASE/" -o /dev/null 2>/dev/null || true
    if upload_once "$1" "$tmp" && [ "$(curl -s "$SITE_URL/$2.yukleniyor?d=$RANDOM" | md5 -q)" = "$want" ]; then ok=1; break; fi
    sleep 3
  done
  [ $ok = 1 ] || { ftp -Q "DELE $tmp" "$BASE/" -o /dev/null 2>/dev/null || true; echo "BAŞARISIZ, durduruldu."; exit 1; }
  ftp -Q "RNFR $tmp" -Q "RNTO $REMOTE_DIR/$2" "$BASE/" -o /dev/null; echo tamam
}
if [ -n "$DMG_SRC" ]; then
  put "$DMG_SRC" indir/PadScreen.dmg
  curl -sI "$SITE_URL/indir/PadScreen.dmg" | grep -iE '^(HTTP|content-length|content-type)'
  exit 0
fi
for f in "${ordered[@]}"; do put "$f" "$f"; done
echo "Kontrol:"
for p in / /privacy.html /assets/style.css /indir/PadScreen.dmg /olmayan-sayfa; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$SITE_URL$p"); echo "  $code $p"
done
