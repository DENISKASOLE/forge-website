#!/usr/bin/env python3
"""Builds every page of the site. Run: python3 tools/build.py

Text lives in src/pages and src/partials, settings in src/site.json. Never edit the .html files in the root.
Filling in src/site.json switches things on: Google Analytics (with a cookie choice), the Search Console tag,
licence details, the Google profile link, and the reviews page.
A review looks like {"name": "Sara M.", "text": "...", "service": "Private coaching", "date": "2026-12"}.
Only add real reviews, with the client's permission."""
import datetime, html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = json.loads((ROOT / 'src/site.json').read_text())
URL = SITE['url']
TODAY = datetime.date.today().isoformat()
PARTIALS = {p.stem: p.read_text() for p in (ROOT / 'src/partials').glob('*.html')}
esc = lambda t: html.escape(t, quote=True)

NAV = [('/private-coaching', 'Private'), ('/semi-private', 'Semi private'), ('/online-coaching', 'Online'),
       ('/pricing', 'Prices'), ('/how-it-works', 'How it works'), ('/about', 'About')]
FOOT = [('Training', [('/private-coaching', 'Private coaching'), ('/buddy-training', 'Buddy training'), ('/semi-private', 'Semi private'), ('/online-coaching', 'Online coaching'), ('/pricing', 'Prices')]),
        ('Learn more', [('/about', 'About Denis'), ('/how-it-works', 'How it works'), ('/calorie-calculator', 'Calorie calculator'), ('/faq', 'Questions')])]
OFFERS = [('First private or semi private session', 0, ''), ('Private coaching, 12 sessions', 1800, '4 weeks at 3 sessions a week'),
          ('Private coaching, 24 sessions', 3200, '8 weeks at 3 sessions a week'), ('Private coaching, 36 sessions', 4600, '12 weeks at 3 sessions a week'),
          ('Semi private coaching', 1000, 'Per person, per month, 12 sessions'), ('Online coaching, 3 months', 500, 'Total for 3 months'), ('Online coaching, 6 months', 1000, 'Total for 6 months')]


def reviews_html(items):
    out = []
    for r in items:
        meta = ', '.join(x for x in (r.get('service'), r.get('date')) if x)
        out.append(f'<figure class="review"><blockquote><p>{esc(r["text"])}</p></blockquote><figcaption><strong>{esc(r["name"])}</strong>{"<br>" + esc(meta) if meta else ""}</figcaption></figure>')
    return '<div class="reviews">' + ''.join(out) + '</div>'


def dynamic(name):
    lic = SITE['licence']
    if name == 'reviews':
        return reviews_html(SITE['reviews'])
    if name == 'home_reviews':
        if not SITE['reviews']:
            return ''
        more = '<a class="btn" href="/reviews">Read all reviews</a>' if len(SITE['reviews']) > 3 else ''
        return f'<section class="section bg-white reveal"><div class="wrap"><span class="tag">Client reviews</span><h2>What clients say.</h2>{reviews_html(SITE["reviews"][:3])}{more}</div></section>'
    if name == 'licence':
        rows = [('Trade name', lic['trade_name']), ('Licence', ' '.join(x for x in (lic['number'], lic['authority'] and f'({lic["authority"]})') if x)), ('Address', lic['address'])]
        return ''.join(f'<br>{k}: {esc(v)}' for k, v in rows if v)
    if name == 'analytics_privacy':
        if SITE['google_analytics_id']:
            return '<p><strong>Google Analytics.</strong> If you accept analytics cookies, Google Analytics shows me which pages people visit, roughly where they are and what device they use. It does not load unless you accept. You can change your choice with "Cookie settings" at the bottom of any page.</p>'
        return '<p><strong>Cookies.</strong> This website does not set advertising or analytics cookies.</p>'
    if name == 'analytics_share':
        return '<li><strong>Google</strong>, if you accept analytics cookies.</li>' if SITE['google_analytics_id'] else ''
    raise KeyError(name)


def fill(text):
    def one(m):
        kind, _, arg = m[1].partition(':')
        return fill(PARTIALS[arg]) if kind == 'part' else dynamic(arg)
    return re.sub(r'\{\{((?:part|auto):[\w-]+)\}\}', one, text)


def faq_schema(body):
    found = re.findall(r'<summary>(.*?)</summary>\s*<div class="answer"><p>(.*?)</p></div>', body, re.S)
    strip = lambda t: html.unescape(re.sub(r'<[^>]+>', '', t)).strip()
    return {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': strip(q), 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in found]}


def schema(page, path, body):
    links = [u for u in (SITE['google_business_profile_url'], SITE['instagram_url']) if u]
    business = {'@type': 'HealthAndBeautyBusiness', '@id': URL + '/#business', 'name': 'Coach Denis', 'url': URL + '/',
                'description': 'One-on-one personal training in Dubai and online coaching with a REPs UAE registered personal trainer.',
                'image': URL + '/og-image.png', 'telephone': '+971567088638', 'areaServed': {'@type': 'City', 'name': 'Dubai'},
                'address': {'@type': 'PostalAddress', 'addressLocality': 'Dubai', 'addressCountry': 'AE'},
                'priceRange': 'AED 500 to AED 4,600', 'founder': {'@id': URL + '/#denis'}}
    if links:
        business['sameAs'] = links
    person = {'@type': 'Person', '@id': URL + '/#denis', 'name': 'Denis', 'jobTitle': 'Personal Trainer', 'url': URL + '/about',
              'image': URL + '/images/coach-denis-personal-trainer-dubai-800.webp', 'worksFor': {'@id': URL + '/#business'},
              'memberOf': {'@type': 'Organization', 'name': 'REPs UAE'}}
    graph = [business, person]
    if path in ('/', '/pricing'):
        business['makesOffer'] = [{'@type': 'Offer', 'name': n, 'price': str(p), 'priceCurrency': 'AED', **({'description': d} if d else {})} for n, p, d in OFFERS]
    if page.get('service'):
        graph.append({'@type': 'Service', 'name': page['service'], 'serviceType': 'Personal training', 'provider': {'@id': URL + '/#business'},
                      'areaServed': page.get('area', 'Dubai'), 'url': URL + path, 'description': page['description']})
    if path == '/faq':
        graph.append(faq_schema(body))
    if path != '/':
        graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': URL + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': page['crumb'], 'item': URL + path}]})
    return json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, indent=1).replace('</', '<\\/')


def link(href, label, path):
    return f'<a href="{href}"{" aria-current=\"page\"" if href == path else ""}>{label}</a>'


def render(name):
    raw = (ROOT / f'src/pages/{name}.html').read_text()
    m = re.match(r'<!--(\{.*?\})-->\n', raw, re.S)
    page, body = json.loads(m[1]), fill(raw[m.end():])
    path = '/' if name == 'index' else '/' + name
    if '<h1' not in body:  # the booking page: its form heading is the page heading
        body = re.sub(r'<h2 id="enq-title">(.*?)</h2>', r'<h1 id="enq-title">\1</h1>', body)
    book = '#enquire' if 'id="enquire"' in body else '/book'
    nav = ''.join(f'<li>{link(h, l, path)}</li>' for h, l in NAV)
    extra = [('/reviews', 'Reviews')] if SITE['reviews'] else []
    drawer = ''.join(link(h, l, path) for h, l in [('/private-coaching', 'Private coaching'), ('/buddy-training', 'Buddy training'), ('/semi-private', 'Semi private'),
             ('/online-coaching', 'Online coaching'), ('/pricing', 'Prices'), ('/how-it-works', 'How it works'), ('/about', 'About Denis'), *extra, ('/calorie-calculator', 'Calorie calculator'), ('/faq', 'Questions')])
    cols = ''.join(f'<div><h2>{t}</h2><ul>' + ''.join(f'<li>{link(h, l, path)}</li>' for h, l in ls + (extra if t == 'Learn more' else [])) + '</ul></div>' for t, ls in FOOT)
    ga, gsc = SITE['google_analytics_id'], SITE['google_search_console_token']
    head_extra = (f'<meta name="google-site-verification" content="{esc(gsc)}">\n' if gsc else '') + ('<meta name="robots" content="noindex">\n' if page.get('noindex') else '')
    profile = f'<li><a href="{esc(SITE["google_business_profile_url"])}">Google profile</a></li>' if SITE['google_business_profile_url'] else ''
    out = f'''<!DOCTYPE html>
<!-- Built by tools/build.py. Edit src/, not this file. -->
<html lang="en"{f' data-ga="{esc(ga)}"' if ga else ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(page['title'])}</title>
<meta name="description" content="{esc(page['description'])}">
<meta name="theme-color" content="#E7E3DD">
{head_extra}<link rel="canonical" href="{URL}{path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Coach Denis">
<meta property="og:url" content="{URL}{path}">
<meta property="og:title" content="{esc(page['title'])}">
<meta property="og:description" content="{esc(page['description'])}">
<meta property="og:image" content="{URL}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Coach Denis, personal training in Dubai and online">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">
{schema(page, path, body)}
</script>
</head>
<body id="top">
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <div class="wrap">
    <a class="wordmark" href="/">Coach Denis</a>
    <ul>{nav}</ul>
    <div class="right">
      <a class="btn solid" href="{book}">Book free session</a>
      <button class="burger" aria-label="Open menu" aria-expanded="false" aria-controls="drawer"><span></span><span></span><span></span></button>
    </div>
  </div>
  <nav class="drawer" id="drawer" aria-label="Menu">{drawer}<div class="dcta"><a class="btn solid" href="{book}">Book free session</a></div></nav>
</header>
<main id="main">
{body.strip()}
</main>
<footer>
  <div class="wrap">
    <div class="fgrid">
      <div>
        <a class="wordmark" href="/">Coach Denis</a>
        <p class="fabout">Personal training in Dubai at your home gym or a gym nearby, and online coaching worldwide.</p>
      </div>
      {cols}
      <div><h2>Contact</h2><ul>
        <li><a href="/book">Book free session</a></li>
        <li><a href="tel:+971567088638">+971 56 708 8638</a></li>
        <li><a href="https://wa.me/971567088638">WhatsApp</a></li>{profile}
      </ul></div>
    </div>
    <div class="fine">
      <span>&copy; {TODAY[:4]} FORGE · Coached by Denis{dynamic('licence')}</span>
      <span class="legal"><a href="/privacy">Privacy</a><a href="/terms">Terms</a>{'<button type="button" id="cookie-settings">Cookie settings</button>' if ga else ''}</span>
      <p>Results vary from person to person. If you have a medical condition, check with your doctor before starting a new training programme.</p>
    </div>
  </div>
</footer>
<div class="mbar" id="mbar">
  <a class="btn outline" href="https://wa.me/971567088638?text=Hi%20Denis%2C%20I%20saw%20your%20website%20and%20I%27d%20like%20to%20know%20more%20about%20coaching.">WhatsApp</a>
  <a class="btn solid" href="{book}">Book free session</a>
</div>
{PARTIALS['whatsapp'].strip()}
<script src="/assets/site.js" defer></script>
</body>
</html>
'''
    (ROOT / f'{name}.html').write_text(out)
    return None if page.get('noindex') else path


if __name__ == '__main__':
    names = sorted((p.stem for p in (ROOT / 'src/pages').glob('*.html')), key=lambda n: (n != 'index', n))
    if not SITE['reviews']:
        names.remove('reviews')
        (ROOT / 'reviews.html').unlink(missing_ok=True)
    paths = [p for p in map(render, names) if p]
    (ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        ''.join(f'  <url><loc>{URL}{p}</loc><lastmod>{TODAY}</lastmod></url>\n' for p in paths) + '</urlset>\n')
    print(len(names), 'pages built')
