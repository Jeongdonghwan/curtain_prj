import type { Metadata } from 'next';
import Link from 'next/link';
import { getPosts, postPath, postEncPath, postImage, blogMeta } from '../../lib/blog';
import { BRAND } from '../../lib/site';
import { pageListJsonLd } from '../../lib/jsonld';
import { IconArrow, JsonLd } from '../../components/Common';

const m = blogMeta('blog', `${BRAND} 블로그 전체 글`, '/images/ba-a-after.webp');
export const metadata: Metadata = {
  title: process.env.WEBBLOG ? '안양·부천·화성·남양주·김포 커튼·블라인드·롤스크린 맞춤 | 커튼명장' : `커튼 가이드 | 커튼·블라인드 고르는 법과 실측 · ${BRAND}`,
  description: process.env.WEBBLOG ? '안양·부천·화성·남양주·김포·하남·의정부·파주 커튼·블라인드·롤스크린·암막커튼·방한커튼·커튼설치 전체 글. 실측과 원단 고르는 법, 커튼명장' : `${BRAND}이 정리한 커튼·블라인드 가이드. 실측하는 법, 원단 고르는 법, 레일·설치, 세탁과 관리처럼 맞춤 주문 전에 자주 묻는 것들.`,
  alternates: { canonical: '/blog/', types: m.rss },
  openGraph: { url: '/blog/', images: m.images },
  twitter: m.twitter,
};

export default function Blog() {
  const posts = getPosts();
  return (
    <main>
      <div className="wrap content page-top">
        <JsonLd data={pageListJsonLd(`${BRAND} 커튼 가이드`, posts.map((p) => ({ name: p.title, path: postEncPath(p), image: postImage(p) })))} />
        <p className="hero-label dark">GUIDE</p>
        <h1 className="page-title">커튼 가이드</h1>
        <p className="prose-p">맞춤 커튼·블라인드를 주문하기 전에 자주 묻는 것들을 {BRAND}이 정리했습니다.</p>
        <h2 className="area-h">실측·원단·레일·설치·관리 순으로 읽는 글</h2>
        <ul className="post-list">
          {posts.map((p) => (
            <li key={p.slug} data-reveal>
              <Link href={postPath(p)}>
                <img src={postImage(p)} alt={p.keyword} loading="lazy" />
                <span><small>{p.date.replace(/-/g, '.')}</small><b>{p.title}</b><em>{p.description}</em></span>
                <IconArrow />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
