#!/bin/bash
# getpadscreen.com — site dosyalarını Turkticaret hostinge (FTPS) yükler.
#   ./yukle.sh --deneme   Neyin yükleneceğini gösterir, hiçbir şey göndermez.
#   ./yukle.sh            git'teki site dosyalarının hepsini yükler.
# Şifre yusuffiliz.com.tr ile aynı cPanel hesabı; Anahtar Zinciri'nden okunur (bu dosyada yok):
#   security add-generic-password -U -s yusuffiliz-ftp -a hay355gamezocom -w
# Sunucudan hiçbir şey silmez; .well-known, cgi-bin, .user.ini, php.ini'ye dokunmaz.
set -euo pipefail
cd "$(dirname "$0")"
FTP_HOST="${FTP_HOST:-cpanel09-web-host-cl.turkticaret.net}"
FTP_USER="${FTP_USER:-hay355gamezocom}"
REMOTE_DIR="/getpadscreen.com"
SITE_URL="https://getpadscreen.com"
SKIP='^(CNAME|README\.md|DESIGN\.md|yukle\.sh|\.nojekyll|\.gitignore)$'

if ! git diff --quiet HEAD || [ -n "$(git ls-files --others --exclude-standard)" ]; then
  echo "git'e kaydedilmemiş değişiklik var. Önce commit et, sonra tekrar çalıştır."; exit 1
fi
files=(); while IFS= read -r f; do [[ "$f" =~ $SKIP ]] || files+=("$f"); done < <(git ls-files)
# index.html en sonda: yükleme sırasında sayfa eksik dosyalara bağlanmasın
ordered=(); for f in "${files[@]}"; do [ "$f" != index.html ] && ordered+=("$f"); done; ordered+=(index.html)
echo "Yüklenecek ${#ordered[@]} dosya:"; printf '  %s\n' "${ordered[@]}"
[ "${1:-}" = "--deneme" ] && { echo "(Deneme: hiçbir şey gönderilmedi.)"; exit 0; }

PASS=$(security find-generic-password -s yusuffiliz-ftp -a "$FTP_USER" -w 2>/dev/null) || {
  echo "Anahtar Zinciri'nde FTP şifresi yok: security add-generic-password -U -s yusuffiliz-ftp -a $FTP_USER -w"; exit 1; }
ftp() { curl -sS --ssl-reqd --connect-timeout 15 -K <(printf 'user = "%s:%s"\n' "$FTP_USER" "$PASS") "$@"; }
BASE="ftp://$FTP_HOST"
# Bu sunucu şifreli bağlantıda ~16 KB'tan büyük tek parçayı kesiyor: 12 KB'lık parçalarla geçici ada yaz,
# geri indirip md5 ile doğrula, sonra tek hamlede asıl adına taşı (canlı dosya hiç yarım kalmaz).
PARTS=$(mktemp -d); trap 'rm -rf "$PARTS"; unset PASS' EXIT
upload_once() {
  rm -f "$PARTS"/p_*; split -b 12000 "$1" "$PARTS/p_"; [ -s "$1" ] || : > "$PARTS/p_aa"
  local first=1 p
  for p in "$PARTS"/p_*; do
    if [ $first = 1 ]; then ftp --ftp-create-dirs -T "$p" "$BASE$2" 2>/dev/null || return 1; first=0
    else ftp --append -T "$p" "$BASE$2" 2>/dev/null || return 1; fi
  done
}
for f in "${ordered[@]}"; do
  printf '  ↑ %s ... ' "$f"; tmp="$REMOTE_DIR/$f.yukleniyor"; want=$(md5 -q "$f"); ok=0
  for attempt in 1 2 3 4 5; do
    ftp -Q "DELE $tmp" "$BASE/" -o /dev/null 2>/dev/null || true
    if upload_once "$f" "$tmp" && [ "$(ftp "$BASE$tmp" 2>/dev/null | md5 -q)" = "$want" ]; then ok=1; break; fi
    sleep 3
  done
  [ $ok = 1 ] || { ftp -Q "DELE $tmp" "$BASE/" -o /dev/null 2>/dev/null || true; echo "BAŞARISIZ, durduruldu."; exit 1; }
  ftp -Q "RNFR $tmp" -Q "RNTO $REMOTE_DIR/$f" "$BASE/" -o /dev/null; echo tamam
done
echo "Kontrol:"
for p in / /privacy.html /assets/style.css /olmayan-sayfa; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$SITE_URL$p"); echo "  $code $p"
done
