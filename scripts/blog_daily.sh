#!/usr/bin/env bash
# 웹블로그(blog.<도메인>) 날짜 공개 — 오늘 날짜 글이 있는 사이트만 블로그를 다시 빌드해 deploy-blog 브랜치로 올린다.
# 서버는 cron 으로 deploy-blog 를 받는다. 주소는 이미 올라간 deploy-blog 의 sitemap 에서 읽는다(첫 배포는 손으로).
# _ops/daily.sh 끝에 한 줄:  bash /c/side_Prj/curtain_prj/scripts/blog_daily.sh
# 맥스페이(ticket_prj, 211 서버)는 Next 가 아니라 개발 폴더에서 정적 생성.
OPS=/c/side_Prj/_ops
TODAY=$(TZ=Asia/Seoul date +%F)
for site in curtain crane leak scalp perfect sunho saemirae screen miso grida woori mnhousing dorothypet_fr wonju dorothypet dorothypet_gj; do
  [ -f "$OPS/$site/scripts/deploy_blog.sh" ] || continue
  (
    cd "$OPS/$site"
    git pull -q --ff-only || { echo "$site 블로그: 받기 실패 — 빌드 안 함"; exit 1; }
    grep -lq "^date: *$TODAY" content/webblog/*.md 2>/dev/null || exit 0
    git fetch -q origin deploy-blog || { echo "$site 블로그: deploy-blog 없음"; exit 1; }
    BLOG=$(git show FETCH_HEAD:sitemap.xml | grep -oE "<loc>https://blog\.[^/<]+" | head -1 | sed 's/<loc>//')
    [ -n "$BLOG" ] || { echo "$site 블로그: 주소 못 읽음"; exit 1; }
    bash scripts/deploy_blog.sh "${BLOG/blog./}" "$BLOG" > /dev/null 2>&1 && echo "$site 블로그: $TODAY 글 배포" || echo "$site 블로그: 실패"
  )
done
if grep -lq "^date: *$TODAY" /c/side_Prj/ticket_prj/content/webblog/*.md 2>/dev/null; then
  (cd /c/side_Prj/ticket_prj && bash scripts/deploy_blog.sh > /dev/null 2>&1 && echo "ticket 블로그: $TODAY 글 배포" || echo "ticket 블로그: 실패")
fi
