"""블로그 og 카드: public/og/blog-<글 slug>.jpg + blog.jpg(목록) + blog-home.jpg(블로그 홈), 1200x630 JPEG.
   WEBBLOG=1 python -I scripts/make_og.py           # content/webblog, 없는 것만
   python -I scripts/make_og.py --force             # content/blog, 전부 다시
배경 = 그 글의 대표 사진(lib/blog.ts postImage 와 같은 해시) 어둡게. 네이버는 가운데 정사각형으로 잘라 보이므로 글자는 가운데 630px 안쪽.
deploy_blog.sh 가 빌드 전에 돌린다. webblog_out.py 는 og/blog*.jpg 만 남긴다."""
import os, re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/og'
W, H, SAFE_L, SAFE_W = 1200, 630, 300, 600
BOLD, REG = 'C:/Windows/Fonts/malgunbd.ttf', 'C:/Windows/Fonts/malgun.ttf'
site = (ROOT / 'lib/site.ts').read_text(encoding='utf-8')
BRAND = re.search(r"BRAND = '([^']+)'", site).group(1)
PHONE = re.search(r"phone: '([^']+)'", site).group(1)
PHOTOS = 'abcdef'


def photo(slug):  # lib/blog.ts postImage 와 같은 해시
    h = 7
    for ch in slug: h = (h * 31 + ord(ch)) & 0xFFFFFFFF
    return ROOT / f'public/images/ba-{PHOTOS[h % len(PHOTOS)]}-after.webp'


def wrap(d, text, font, width):
    lines, cur = [], ''
    for w in text.split(' '):
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= width or not cur: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]


def card(path, title, bg):
    im = Image.open(bg).convert('RGB')
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)))
    im = im.crop(((im.width - W) // 2, (im.height - H) // 2, (im.width - W) // 2 + W, (im.height - H) // 2 + H))
    im = ImageEnhance.Brightness(im).enhance(0.38)
    d = ImageDraw.Draw(im)
    size = 54
    while True:
        f = ImageFont.truetype(BOLD, size); lines = wrap(d, title, f, SAFE_W)
        if len(lines) <= 4 or size <= 36: break
        size -= 4
    lh = int(size * 1.3); y = (H - lh * len(lines)) // 2 - 30
    d.text((SAFE_L, y - 50), 'CURTAIN MASTER · BLOG', font=ImageFont.truetype(REG, 22), fill=(214, 196, 170))
    for i, ln in enumerate(lines): d.text((SAFE_L, y + i * lh), ln, font=f, fill=(255, 255, 255))
    d.text((SAFE_L, y + len(lines) * lh + 24), f'{BRAND}  {PHONE}', font=ImageFont.truetype(BOLD, 28), fill=(255, 255, 255))
    im.save(path, 'JPEG', quality=80, optimize=True)


def main(force):
    OUT.mkdir(parents=True, exist_ok=True)
    src = ROOT / 'content' / ('webblog' if os.environ.get('WEBBLOG') else 'blog')
    jobs = [('blog-home', f'{BRAND} 블로그, 고르기 전에 읽는 글', photo('home')), ('blog', f'{BRAND} 블로그 전체 글', photo('blog'))]
    for f in sorted(src.glob('*.md')):
        if f.name.startswith('_'): continue
        t = f.read_text(encoding='utf-8')[:1500]
        slug, title = re.search(r'(?m)^slug:\s*"?([^"\n]+)', t), re.search(r'(?m)^title:\s*"?([^"\n]+?)"?\s*$', t)
        if slug and title: jobs.append((f'blog-{slug.group(1).strip()}', title.group(1).strip(), photo(slug.group(1).strip())))
    n = 0
    for key, title, bg in jobs:
        p = OUT / f'{key}.jpg'
        if force or not p.exists(): card(p, title, bg); n += 1
    print(f'make_og: {n}장 새로 만듦 (전체 {len(jobs)})')


if __name__ == '__main__':
    main('--force' in sys.argv)
