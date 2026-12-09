#!/usr/bin/env bash
# 웹블로그 16곳(blog.<도메인>, 맥스페이는 211 서버라 제외)을 172.237.20.244 에 연다. DNS 가 이 서버를 가리키는 곳만 처리하고, 나머지는 건너뛴다.
# 다시 돌려도 된다(이미 연 곳은 코드만 갱신). 서버에서:
#   curl -fsSL https://raw.githubusercontent.com/Jeongdonghwan/curtain_prj/main/scripts/blog_server_setup.sh | bash
set -u
IP=172.237.20.244
# 저장소 이름 / 본 도메인(퓨니코드) / 이름
SITES="
accident_rent_prj xn--sm2bt5eo6fpwu.kr 미소렌트
cr_prj xn--om2b13y1oao00a7id.kr 파워크레인
curtain_blind_prj xn--2i0bj7g70bpwhsyude.kr 디자인그리다
curtain_prj curtainblind.co.kr 커튼명장
daejeonc_prj xn--v69ao5s8od14fh7q.kr 새미래철거
ilsannusu_prj xn--od1by81a7la28u6mj2c.kr 스타누수탐지
perpecra_prj xn--v69aj42dyfenwafe.kr 퍼펙트철거
screen_prj xn--ob0bt8vnwbbul7qo.kr 방충망시공
sunho_prj xn--289ap00b4mpxd.kr 선호환경
drainDr_prj draindoctor.co.kr 배관닥터
drt_fr_prj dorothypetfc.co.kr 도로시펫가맹
drt_prj dorothypets.co.kr 도로시펫부산
drtgwangju_prj dorothypetgwangju.co.kr 도로시펫광주
majum_prj maumsmp.co.kr 마음에점을찍다
mn_prj xn--9h1bq9kg0b45cb8drua.kr 만능설비박사
woori_prj xn--zb0b83vh1b30ce7elxk.com 우리배관설비
"
echo "$SITES" | while read -r REPO DOM NAME; do
  [ -z "$REPO" ] && continue
  H=blog.$DOM; DIR=/var/www/${REPO}_blog; CONF=/etc/nginx/sites-available/${REPO}_blog
  if [ "$(getent ahostsv4 "$H" | awk 'NR==1{print $1}')" != "$IP" ]; then echo "건너뜀 $NAME — $H DNS 아직"; continue; fi
  # 서버에 이미 받은 본 사이트 폴더의 주소(인증 포함)를 그대로 쓴다
  URL=$(for g in /var/www/*/.git; do u=$(git -C "${g%/.git}" remote get-url origin 2>/dev/null); case "$u" in */$REPO.git|*/$REPO) echo "$u"; break;; esac; done)
  URL=${URL:-https://github.com/Jeongdonghwan/$REPO.git}
  if [ -d "$DIR/.git" ]; then
    git -C "$DIR" fetch -q --depth 1 origin deploy-blog && git -C "$DIR" reset -q --hard origin/deploy-blog
  else
    git clone -q --depth 1 -b deploy-blog --single-branch "$URL" "$DIR" || { echo "실패 $NAME — 저장소 받기"; continue; }
  fi
  if [ ! -f "$CONF" ]; then
    cat > "$CONF" <<EOF
server {
    listen 80;
    server_name $H;
    root $DIR;
    location = / { try_files /index.html @list; }   # 블로그 홈이 없는 사이트는 글 목록으로
    location @list { return 301 /blog/; }
    location ~ /\.(git|ops) { deny all; }
    location / { try_files \$uri \$uri/ \$uri.html =404; }
    error_page 404 /404.html;
}
EOF
    ln -sf "$CONF" /etc/nginx/sites-enabled/
    nginx -t -q && systemctl reload nginx || { echo "실패 $NAME — nginx 설정"; rm -f "/etc/nginx/sites-enabled/${REPO}_blog"; continue; }
    certbot --nginx -d "$H" --redirect -n --agree-tos --register-unsafely-without-email -q || echo "주의 $NAME — 인증서 실패(http 로는 열림)"
  fi
  # 매시 deploy-blog 받기
  (crontab -l 2>/dev/null | grep -v "$DIR "; echo "0 * * * * cd $DIR && git fetch -q --depth 1 origin deploy-blog && git reset -q --hard origin/deploy-blog") | crontab -
  echo "열림 $NAME — https://$H/blog/ ($(ls -d "$DIR"/blog/*/ | wc -l)편) $(curl -s -o /dev/null -w '%{http_code}' "https://$H/blog/")"
done
df -h / | tail -1
