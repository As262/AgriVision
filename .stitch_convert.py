# Deterministic HTML -> JSX converter for the 4 STATIC AgriVision screens.
# Interactive screens (yield-prediction, settings) are hand-authored in React.
import re, os

ROUTES = {
    'dashboard': '/',
    'yield-prediction': '/yield-prediction',
    'prediction-result': '/prediction-result',
    'recommendations': '/recommendations',
    'insights': '/insights',
    'settings': '/settings',
}

# lowercase attribute name -> JSX camelCase
ATTR_MAP = {
    'viewbox': 'viewBox',
    'preserveaspectratio': 'preserveAspectRatio',
    'stroke-width': 'strokeWidth',
    'stroke-dasharray': 'strokeDasharray',
    'stroke-dashoffset': 'strokeDashoffset',
    'stroke-linecap': 'strokeLinecap',
    'stroke-linejoin': 'strokeLinejoin',
    'stroke-miterlimit': 'strokeMiterlimit',
    'stroke-opacity': 'strokeOpacity',
    'text-anchor': 'textAnchor',
    'stop-color': 'stopColor',
    'stop-opacity': 'stopOpacity',
    'fill-opacity': 'fillOpacity',
    'fill-rule': 'fillRule',
    'clip-rule': 'clipRule',
    'clip-path': 'clipPath',
    'font-family': 'fontFamily',
    'font-size': 'fontSize',
    'font-weight': 'fontWeight',
    'letter-spacing': 'letterSpacing',
    'dominant-baseline': 'dominantBaseline',
    'baseline-shift': 'baselineShift',
    'gradientunits': 'gradientUnits',
    'gradienttransform': 'gradientTransform',
    'crossorigin': 'crossOrigin',
    'tabindex': 'tabIndex',
    'readonly': 'readOnly',
    'maxlength': 'maxLength',
    'colspan': 'colSpan',
    'rowspan': 'rowSpan',
    'autocomplete': 'autoComplete',
}

# lowercase SVG element tags -> camelCase
TAG_MAP = {
    'lineargradient': 'linearGradient',
    'radialgradient': 'radialGradient',
    'clippath': 'clipPath',
    'textpath': 'textPath',
    'foreignobject': 'foreignObject',
}

VOID = ['img', 'br', 'hr', 'input', 'source', 'col', 'area', 'embed', 'use']


def style_to_obj(style_str):
    parts = [p.strip() for p in style_str.split(';') if p.strip()]
    pairs = []
    for p in parts:
        if ':' not in p:
            continue
        k, v = p.split(':', 1)
        k = k.strip()
        v = v.strip()
        # camelCase the css prop
        kk = re.sub(r'-([a-z])', lambda m: m.group(1).upper(), k)
        pairs.append(f"{kk}: '{v}'")
    return '{{ ' + ', '.join(pairs) + ' }}'


def convert(html):
    # 1) strip <script> blocks
    html = re.sub(r'<script\b[^>]*>.*?</script>', '', html, flags=re.S)

    # 2) strip inline event handlers (static screens have none, but be safe)
    html = re.sub(r'\son[a-z]+="[^"]*"', '', html)

    # 3) HTML comments -> JSX comments
    def comment_repl(m):
        body = m.group(1).replace('*/', '* /')
        return '{/*' + body + '*/}'
    html = re.sub(r'<!--(.*?)-->', comment_repl, html, flags=re.S)

    # 4) attribute name renames (class, for, and camelCase map)
    html = re.sub(r'(\s)class=', r'\1className=', html)
    html = re.sub(r'(\s)for=', r'\1htmlFor=', html)
    for low, camel in ATTR_MAP.items():
        html = re.sub(r'(\s)' + re.escape(low) + r'=', r'\1' + camel + '=', html)

    # 5) SVG element tag renames (open + close)
    for low, camel in TAG_MAP.items():
        html = re.sub(r'<' + low + r'\b', '<' + camel, html)
        html = re.sub(r'</' + low + r'>', '</' + camel + '>', html)

    # 6) inline style="" -> style={{...}}
    html = re.sub(r'style="([^"]*)"', lambda m: 'style=' + style_to_obj(m.group(1)), html)

    # 7) anchors with data-path -> <Link to="...">
    def anchor_repl(m):
        attrs = m.group(1)
        dp = re.search(r'data-path="([^"]+)"', attrs)
        route = ROUTES.get(dp.group(1), '/') if dp else '/'
        attrs = re.sub(r'\s(href|data-path|aria-current)="[^"]*"', '', attrs)
        attrs = attrs.strip()
        return '<Link to="' + route + '"' + ((' ' + attrs) if attrs else '') + '>'
    has_anchor = bool(re.search(r'<a\b', html))
    html = re.sub(r'<a\s+([^>]*?)>', anchor_repl, html)
    html = html.replace('</a>', '</Link>')

    # 8) normalize void elements to self-close
    for t in VOID:
        html = re.sub(r'(<' + t + r'\b[^>]*?)\s*/?>', r'\1 />', html)

    return html, has_anchor


PAGES = {
    'dashboard': 'Dashboard',
    'insights': 'Insights',
    'prediction-result': 'PredictionResult',
    'recommendations': 'Recommendations',
}

os.makedirs('src/pages', exist_ok=True)
for slug, comp in PAGES.items():
    raw = open(f'.stitch-export/parts/{slug}.main.html', encoding='utf-8').read()
    body, has_anchor = convert(raw)
    # indent body by 6 spaces for readability inside return( <> )
    imp = "import { Link } from 'react-router-dom'\n\n" if has_anchor else ''
    out = f"{imp}export default function {comp}() {{\n  return (\n    <>\n{body}\n    </>\n  )\n}}\n"
    open(f'src/pages/{comp}.jsx', 'w', encoding='utf-8').write(out)
    print(f'{comp}.jsx  written ({len(out)} bytes, links={has_anchor})')
