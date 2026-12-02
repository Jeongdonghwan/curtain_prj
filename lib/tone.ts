// 말투 비교 실험(2026-12-02, 사용자 결정): 키워드 페이지를 주소 해시로 반씩 나눠 A = 기존 '~합니다', B = '~해요'를 섞은 말투.
// 사실·문장 뼈대·제목·description·소제목·표는 그대로 두고, 본문 문장의 끝맺음만 바꾼다(어느 쪽이 수집·노출이 나은지 보려는 것).
// 묶음 확인: npx tsx scripts/tone_group.ts <주소 조각> · 결과 비교 방법은 SITE.md "말투 비교 실험".
import { hash } from './data';

export const TONE_DATE = '2026-12-02'; // B 묶음 본문이 바뀐 날 — 사이트맵 lastmod 에 쓴다
export const isToneB = (slug: string) => hash(`tone::${slug}`) % 2 === 1;

// 끝맺음 바꿈표 — 실제 본문에 나오는 꼴만, 사람이 하나씩 확인한 것. 여기 없는 끝맺음은 그대로 둔다(섞인 말투가 목표라 괜찮다).
const batchim = (ch: string) => (ch.charCodeAt(0) - 0xac00) % 28 !== 0;
// '입니다'로 끝나지만 '이다'가 아닌 동사(줄이다·보이다 …) — '~이에요'로 바꾸면 틀린다
const I_VERB: Record<string, string> = { 줄입니다: '줄여요', 붙입니다: '붙여요', 보입니다: '보여요', 쓰입니다: '쓰여요', 높입니다: '높여요', 들입니다: '들여요', 기울입니다: '기울여요', 움직입니다: '움직여요', 덧붙입니다: '덧붙여요', 망설입니다: '망설여요', 놓입니다: '놓여요', 쌓입니다: '쌓여요', 섞입니다: '섞여요', 꺾입니다: '꺾여요', 묶입니다: '묶여요' };
const END: [RegExp, string][] = [
  [/([았었했였])습니다$/, '$1어요'],
  [/빠릅니다$/, '빨라요'], [/다릅니다$/, '달라요'], [/고릅니다$/, '골라요'],
  [/있습니다$/, '있어요'], [/없습니다$/, '없어요'], [/많습니다$/, '많아요'], [/같습니다$/, '같아요'], [/좋습니다$/, '좋아요'], [/않습니다$/, '않아요'], [/맞습니다$/, '맞아요'],
  [/쉽습니다$/, '쉬워요'], [/큽니다$/, '커요'], [/막습니다$/, '막아요'], [/받습니다$/, '받아요'], [/찾습니다$/, '찾아요'], [/잡습니다$/, '잡아요'], [/남습니다$/, '남아요'],
  [/덮습니다$/, '덮어요'], [/넣습니다$/, '넣어요'], [/머금습니다$/, '머금어요'],
  [/됩니다$/, '돼요'], [/합니다$/, '해요'], [/집니다$/, '져요'], [/옵니다$/, '와요'], [/춥니다$/, '춰요'],
  [/봅니다$/, '봐요'], [/드립니다$/, '드려요'], [/가립니다$/, '가려요'], [/갈립니다$/, '갈려요'], [/씁니다$/, '써요'], [/잽니다$/, '재요'], [/냅니다$/, '내요'],
  [/나뉩니다$/, '나뉘어요'], [/바뀝니다$/, '바뀌어요'], [/바꿉니다$/, '바꿔요'], [/나눕니다$/, '나눠요'], [/둡니다$/, '둬요'], [/엽니다$/, '열어요'],
  [/갑니다$/, '가요'], [/듭니다$/, '들어요'], [/답니다$/, '달아요'],
];
export const soften1 = (sent: string): string => {
  const m = sent.match(/^([\s\S]*?)([가-힣]+니다)([.)]*)$/);
  if (!m) return sent;
  const w = m[2];
  for (const k of Object.keys(I_VERB)) if (w.endsWith(k)) return m[1] + w.slice(0, -k.length) + I_VERB[k] + m[3];
  if (/[가-힣]입니다$/.test(w)) return m[1] + w.slice(0, -3) + (batchim(w[w.length - 4]) ? '이에요' : '예요') + m[3];
  for (const [re, to] of END) if (re.test(w)) return m[1] + w.replace(re, to) + m[3];
  return sent;
};
// 한 문단 안에서 문장 5개 중 3개쯤만 바꾼다 — 전부 '~해요'면 오히려 한 가지 말투가 된다
export const soften = (text: string, seed: string): string =>
  text.split(/(?<=[.?!])\s+/).map((x) => (hash(`${seed}::${x}`) % 5 < 3 ? soften1(x) : x)).join(' ');  // 문장 글자로 정한다 — 같은 문장은 화면 FAQ 와 JSON-LD 에서 같은 꼴

const TEXT_KEYS = new Set(['lead', 'intro', 'body', 'nearLine', 'text', 'd', 'a', 'paras', 'note', 'priceNote', 'sub']);
// 조합기 반환값에서 본문 문장 칸만 골라 바꾼다. 제목·소제목(heading·title·h1sub)·질문(q)·표(rows·cols)·정보 칸(specs·dl)·description 은 건드리지 않는다.
export function toneB<T>(o: T, slug: string, key = ''): T {
  if (typeof o === 'string') return (TEXT_KEYS.has(key) ? soften(o, slug) : o) as unknown as T;
  if (Array.isArray(o)) return (key === 'rows' || key === 'cols' || key === 'specs' || key === 'dl' ? o : o.map((x) => toneB(x, slug, key))) as unknown as T;
  if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o as Record<string, unknown>).map(([k, v]) => [k, toneB(v, slug, k)])) as T;
  return o;
}
