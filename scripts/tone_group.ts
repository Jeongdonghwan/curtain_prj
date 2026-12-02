// 말투 비교 실험 도구 (lib/tone.ts)
//   OPEN_WAVE=38 npx tsx scripts/tone_group.ts            → 묶음 크기(A/B), 단어·지역 단위별 균형, 바뀌는 문장 비율, 안 바뀌는 끝맺음 상위
//   OPEN_WAVE=38 npx tsx scripts/tone_group.ts 영통동-커튼  → 그 주소가 A 인지 B 인지 + B 본문 앞부분
//   OPEN_WAVE=38 npx tsx scripts/tone_group.ts --list > tone-b.txt → B 묶음 주소 목록(로그 집계용)
import { OPEN_PAGES, inSitemap } from '../lib/data';
import { compose } from '../lib/compose';
import { composeAxis, isAxisPage } from '../lib/axes';
import { isToneB, toneB, soften, soften1 as soften1x } from '../lib/tone';

const arg = process.argv[2];
const pages = OPEN_PAGES.filter(inSitemap);
const texts = (o: unknown, key = '', out: string[] = []): string[] => {
  if (typeof o === 'string') { if (['lead', 'intro', 'body', 'nearLine', 'text', 'd', 'a', 'paras', 'note', 'priceNote', 'sub'].includes(key)) out.push(o); }
  else if (Array.isArray(o)) { if (!['rows', 'cols', 'specs', 'dl'].includes(key)) o.forEach((x) => texts(x, key, out)); }
  else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => texts(v, k, out));
  return out;
};
const raw = (p: (typeof pages)[number]) => (isAxisPage(p) ? composeAxis(p) : compose(p)) as unknown;

if (arg === '--list') { for (const p of pages) if (isToneB(p.slug)) console.log(`/${p.slug}/`); }
else if (arg) {
  for (const p of pages.filter((x) => x.slug.includes(arg)).slice(0, 3)) {
    console.log(`\n${p.slug} → ${isToneB(p.slug) ? 'B(~해요 섞음)' : 'A(기존)'}`);
    console.log(texts(raw(p)).slice(0, 8).join('\n'));  // 실제로 나가는 본문(조합기가 이미 묶음대로 처리)
  }
} else {
  const b = pages.filter((p) => isToneB(p.slug));
  console.log(`열린 페이지 ${pages.length} · A ${pages.length - b.length} · B ${b.length}`);
  const by = (f: (p: (typeof pages)[number]) => string) => { const m = new Map<string, [number, number]>(); for (const p of pages) { const k = f(p); const v = m.get(k) || [0, 0]; v[isToneB(p.slug) ? 1 : 0]++; m.set(k, v); } return [...m].map(([k, [a, bb]]) => `${k} ${a}/${bb}`).join(' · '); };
  console.log('단위별 A/B:', by((p) => p.level));
  console.log('단계별 A/B:', by((p) => (p.stage === 5 ? '새 축' : '기존')));
  const step = Math.max(1, Math.floor(pages.length / 1500));
  const ends = new Map<string, number>(); let all = 0, changed = 0;
  for (let i = 0; i < pages.length; i += step) {
    const p = pages[i]; const o = raw(p);
    const before = texts(o).join(' ').split(/(?<=[.?!])\s+/); const after = texts(toneB(o, p.slug)).join(' ').split(/(?<=[.?!])\s+/);
    before.forEach((x, k) => { all++; if (after[k] !== x) changed++; const m = x.match(/([가-힣]+니다)[.)]*$/); if (m) { const y = soften(x, 'q').match(/([가-힣]+)[.)]*$/); const key = `${m[1]}→${y && soften1x(x) !== x ? soften1x(x).match(/([가-힣]+)[.)]*$/)![1] : '×'}`; ends.set(key, (ends.get(key) || 0) + 1); } });
  }
  console.log(`표본 ${Math.ceil(pages.length / step)}쪽 · 문장 ${all} · 강제로 B 를 입혔을 때 바뀌는 문장 ${Math.round(changed / all * 100)}%`);
  console.log('끝맺음 상위:', [...ends].sort((x, y) => y[1] - x[1]).slice(0, 400).map(([k, v]) => `${k} ${v}`).join(' | '));
}
