// RSS 2.0 — 열린 페이지(사이트맵과 같은 기준). 서치어드바이저 RSS 제출용
import { OPEN_PAGES, pageEncodedPath, inSitemap } from '../../lib/data';
import { getPosts, postEncPath } from '../../lib/blog';
import { compose } from '../../lib/compose';
import { SITE_URL, BRAND } from '../../lib/site';

export const dynamic = 'force-static';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// 키워드 페이지 항목에는 pubDate 를 넣지 않는다 — 빌드 시각을 찍으면 매번 수천 건이 '방금 발행'으로 나간다. 발행 시각은 실제 날짜가 있는 블로그 글만.
export function GET() {
  const date = new Date().toUTCString();
  // 2만 쪽을 다 넣으면 RSS 가 수 MB — 최근 묶음(wave 큰 순)부터 1,000개만 (서치어드바이저 RSS 는 새 글 알림용)
  const items = [...OPEN_PAGES.filter(inSitemap)].sort((a, b) => b.wave - a.wave).slice(0, 1000).map((p) => {
    const c = compose(p);
    const url = `${SITE_URL}${pageEncodedPath(p)}`;
    return `<item><title>${esc(c.title)}</title><link>${url}</link><description>${esc(c.description)}</description><guid isPermaLink="true">${url}</guid></item>`;
  });
  const posts = getPosts().map((p) => {
    const url = `${SITE_URL}${postEncPath(p)}`;
    return `<item><title>${esc(p.title)}</title><link>${url}</link><description>${esc(p.description)}</description><pubDate>${new Date(p.date + 'T' + (p.time === '00:00' ? '06:00' : p.time) + ':00+09:00').toUTCString()}</pubDate><guid isPermaLink="true">${url}</guid></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(BRAND)} 서울·경기 커튼·블라인드</title><link>${SITE_URL}/</link><description>${esc(BRAND)} 지역별 커튼·암막커튼·블라인드 안내</description><language>ko</language><lastBuildDate>${date}</lastBuildDate>
${[...posts, ...items].join('\n')}
</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
