import re, glob, os, hashlib

os.makedirs(".stitch-export/parts", exist_ok=True)

def grab(html, tag):
    m = re.search(r'<'+tag+r'\b.*?</'+tag+r'>', html, re.S)
    return m.group(0) if m else None

def main_inner(html):
    m = re.search(r'<main\b[^>]*>(.*)</main>', html, re.S)
    return m.group(1) if m else None

def main_open(html):
    m = re.search(r'(<main\b[^>]*>)', html, re.S)
    return m.group(1) if m else None

files = sorted(glob.glob(".stitch-export/*.html"))
aside_hashes = {}
header_hashes = {}
for fn in files:
    slug = os.path.basename(fn).replace(".html","")
    html = open(fn, encoding="utf-8").read()
    aside = grab(html, "aside")
    header = grab(html, "header")
    minner = main_inner(html)
    mopen = main_open(html)
    # active nav
    active = re.search(r'data-path="([^"]+)"[^>]*aria-current', html)
    active2 = re.search(r'aria-current="page"[^>]*data-path="([^"]+)"', html)
    # find which nav link has aria-current
    act = None
    for m in re.finditer(r'<a\b([^>]*)>', html):
        if 'aria-current="page"' in m.group(1):
            dp = re.search(r'data-path="([^"]+)"', m.group(1))
            if dp: act = dp.group(1)
    # save main inner
    open(f".stitch-export/parts/{slug}.main.html","w",encoding="utf-8").write(minner or "")
    aside_hashes[slug] = hashlib.md5((aside or "").encode()).hexdigest()[:8]
    header_hashes[slug] = hashlib.md5((header or "").encode()).hexdigest()[:8]
    print(f"{slug:20s} aside={aside_hashes[slug]} header={header_hashes[slug]} active_nav={act} main_bytes={len(minner or '')} main_open={mopen[:60] if mopen else None}")

print("\nUnique aside variants:", len(set(aside_hashes.values())))
print("Unique header variants:", len(set(header_hashes.values())))

# save dashboard aside+header as the shell reference
html = open(".stitch-export/dashboard.html", encoding="utf-8").read()
open(".stitch-export/parts/_shell_aside.html","w",encoding="utf-8").write(grab(html,"aside"))
open(".stitch-export/parts/_shell_header.html","w",encoding="utf-8").write(grab(html,"header"))
print("\nSaved shell aside+header from dashboard.")
