import Link from 'next/link';
import links from '../data/home-links.json';

// 홈 링크 시험(skills_all research/12, 2026-12-17): 홈에서 한 번에 닿는 쪽을 네이버가 먼저 색인하는지 본다.
// 목록은 data/home-links.json — 시험이 끝나면 그 파일을 [] 로 비우면 묶음이 사라진다.
export default function HomeMoreLinks() {
  if (process.env.WEBBLOG || !links.length) return null; // 블로그 서브도메인 빌드에는 넣지 않는다(주소가 본 도메인 기준)
  return (
    <section aria-labelledby="more-links" style={{ padding: '56px 0' }}>
      <div className="wrap">
        <h2 id="more-links" style={{ fontSize: '1.25rem', marginBottom: 16 }}>함께 보는 안내</h2>
        <ul style={{ columns: '11rem', columnGap: 24, listStyle: 'none', padding: 0, margin: 0, fontSize: '.92rem', lineHeight: 2.1 }}>
          {links.map((l) => (
            <li key={l.href}><Link href={l.href}>{l.label}</Link></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
