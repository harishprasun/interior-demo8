import json, html as H
from icons import sprite, icon
from catalog import IMAGES
from services import HOME, TECH, SECTORS

BRAND = "Aakar Interiors"
DEFAULT_CITY = "Chennai"
CSP = ("default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
       "font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://images.unsplash.com https://i.ytimg.com https://raw.githubusercontent.com; "
       "media-src 'self' blob: https://raw.githubusercontent.com; frame-src https://www.youtube-nocookie.com https://www.google.com https://maps.google.com; "
       "connect-src 'self' https://api.github.com https://raw.githubusercontent.com https://*.workers.dev https://formspree.io https://api.web3forms.com; "
       "form-action 'self' https://wa.me https://api.whatsapp.com; base-uri 'self'; object-src 'none'")
e = H.escape

def rel(depth): return "../"*depth

def pic(key, root, cls="ph", alt=None, sizes="(min-width:1024px) 50vw, 100vw", eager_hi=False, slot=None):
    """Art-directed picture: m=4:5 mobile, t=4:3 tablet, d=16:9 desktop."""
    pid, a, _ = IMAGES[key]
    alt = a if alt is None else alt
    b = f"{root}assets/images/photos/{key}"
    fp = ' fetchpriority="high"' if eager_hi else ''
    s = f' data-img="{slot}"' if slot else ''
    return (f'<picture class="{cls}"{s}>'
            f'<source media="(max-width:599px)" srcset="{b}-m.webp" width="720" height="900">'
            f'<source media="(max-width:1023px)" srcset="{b}-t.webp" width="1024" height="768">'
            f'<img src="{b}-d.webp" srcset="{b}-t.webp 1024w, {b}-d.webp 1600w" sizes="{sizes}" width="1600" height="900" '
            f'alt="{e(alt)}" loading="eager" decoding="async" draggable="false"{fp}></picture>')

# ---------- navigation model ----------
def nav_model():
    about = [("about","About Us","about/"),("about/team","Our Team","team/"),("about/process","Our Process","process/"),
             ("about/testimonials","Testimonials","testimonials/"),("about/pricing","Pricing","pricing/"),
             ("about/faq","FAQ","faq/"),("about/blog","Blog","blog/")]
    groups = []
    groups.append(("home-interior","Home Interior","home",
        [(f"home-interior/{s[0]}", s[1], f"services/home-interior/{s[0]}/", s[2]) for s in HOME]))
    for sk,(sn,sic,_,_,_,_) in SECTORS.items():
        groups.append((sk, sn, sic, [(f"{sk}/{t[0]}", t[1], f"services/{sk}/{t[0]}/", t[2]) for t in TECH]))
    contact = [("contact","Contact Us","contact/"),("contact/privacy-policy","Privacy Policy","privacy-policy/"),
               ("contact/terms-and-conditions","Terms &amp; Conditions","terms-and-conditions/"),("contact/sitemap","Sitemap","sitemap/")]
    return about, groups, contact

def header(root, active):
    about, groups, contact = nav_model()
    def cur(k): return ' aria-current="page"' if k==active else ''
    L=[]
    L.append(f'<a class="skip" href="#main">Skip to content</a>{sprite()}')
    L.append('<div class="topbar" data-section="global.topbar" data-label="Top bar"><div class="wrap topbar__in">'
             f'<a data-link="tel" href="#">{icon("phone")}<span data-bind="phone"></span></a>'
             f'<a data-link="email" href="#">{icon("mail")}<span data-bind="email"></span></a>'
             f'<span class="topbar__hours">{icon("clock")}<span data-bind="hours"></span></span>'
             f'<span class="topbar__social">{social_links()}</span></div></div>')
    L.append('<header class="hdr" id="hdr"><div class="wrap hdr__in">')
    L.append(f'<a class="brand" href="{root}" aria-label="Home"><span class="brand__mark" aria-hidden="true"><i></i><i></i></span>'
             f'<span class="brand__txt"><span class="brand__name" data-bind="businessName">{BRAND}</span>'
             f'<span class="brand__tag" data-bind="shortTag">Interiors · Spaces · Craft</span></span></a>')
    L.append('<nav class="nav" aria-label="Main"><ul class="nav__list">')
    L.append(f'<li data-page="home"><a class="nav__a" href="{root}"{cur("home")}>Home</a></li>')
    # About dropdown
    L.append(f'<li class="has-dd" data-page="about"><button class="nav__a nav__btn" aria-expanded="false" aria-controls="dd-about">About Us{icon("chev","ic ic--s")}</button>'
             f'<div class="dd" id="dd-about"><ul>' + ''.join(f'<li data-page="{k}"><a href="{root}{h}"{cur(k)}>{n}</a></li>' for k,n,h in about) + '</ul></div></li>')
    for gk,gn,gic,items in groups:
        L.append(f'<li class="has-mega" data-page="{gk}"><button class="nav__a nav__btn" aria-expanded="false" aria-controls="mega-{gk}">{gn}{icon("chev","ic ic--s")}</button>'
                 f'<div class="mega" id="mega-{gk}"><div class="wrap mega__in"><div class="mega__intro">'
                 f'<span class="eyebrow">{icon(gic)} Services</span><p class="mega__title">{gn}</p>'
                 f'<p class="mega__txt">{SECTOR_BLURB[gk]}</p>'
                 f'<a class="link-arrow" href="{root}services/{gk}/">View all {gn.lower()} {icon("arrow")}</a></div><ul class="mega__grid">')
        for k,n,h,ic in items:
            L.append(f'<li data-page="{k}"><a href="{root}{h}"{cur(k)}><span class="mega__ic">{icon(ic)}</span><span>{n}</span></a></li>')
        L.append('</ul></div></div></li>')
    L.append(f'<li data-page="projects"><a class="nav__a" href="{root}projects/"{cur("projects")}>Projects</a></li>')
    L.append(f'<li data-page="gallery"><a class="nav__a" href="{root}gallery/"{cur("gallery")}>Gallery</a></li>')
    L.append(f'<li class="has-dd dd--right" data-page="contact"><button class="nav__a nav__btn" aria-expanded="false" aria-controls="dd-contact">Contact{icon("chev","ic ic--s")}</button>'
             f'<div class="dd" id="dd-contact"><ul>' + ''.join(f'<li data-page="{k}"><a href="{root}{h}"{cur(k)}>{n}</a></li>' for k,n,h in contact) + '</ul></div></li>')
    L.append('</ul></nav>')
    L.append(f'<a class="btn btn--brass hdr__cta" href="{root}contact/#enquiry" data-edit="global.header.cta">Book a visit</a>')
    L.append(f'<button class="burger" aria-controls="drawer" aria-expanded="false" aria-label="Open menu"><span></span><span></span><span></span></button>')
    L.append('</div><div class="hdr__progress" aria-hidden="true"></div></header>')
    # Drawer
    D=[f'<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Menu" hidden><div class="drawer__panel">'
       f'<div class="drawer__top"><span class="brand__name" data-bind="businessName">{BRAND}</span>'
       f'<button class="drawer__close" aria-label="Close menu">{icon("close")}</button></div><nav aria-label="Mobile"><ul class="dnav">']
    D.append(f'<li data-page="home"><a href="{root}">{icon("home")}Home</a></li>')
    def acc(key, label, ic, items, extra_href=None):
        s=f'<li class="dnav__grp" data-page="{key}"><button class="dnav__toggle" aria-expanded="false">{icon(ic)}<span>{label}</span>{icon("chev","ic ic--s dnav__chev")}</button><ul class="dnav__sub" hidden>'
        if extra_href: s+=f'<li data-page="{key}"><a href="{root}{extra_href}">All {label}</a></li>'
        for it in items:
            k,n,h = it[0],it[1],it[2]
            s+=f'<li data-page="{k}"><a href="{root}{h}">{n}</a></li>'
        return s+'</ul></li>'
    D.append(acc("about","About Us","users",about))
    for gk,gn,gic,items in groups: D.append(acc(gk,gn,gic,items,f"services/{gk}/"))
    D.append(f'<li data-page="projects"><a href="{root}projects/">{icon("grid")}Projects</a></li>')
    D.append(f'<li data-page="gallery"><a href="{root}gallery/">{icon("cube")}Gallery</a></li>')
    D.append(acc("contact","Contact","mail",contact))
    D.append(f'</ul></nav><div class="drawer__foot"><a class="btn btn--brass btn--block" href="{root}contact/#enquiry">Book a site visit</a>'
             f'<div class="drawer__social">{social_links()}</div></div></div></div>')
    return ''.join(L)+''.join(D)

SECTOR_BLURB = {
 "home-interior":"Kitchens, wardrobes, living rooms and bedrooms, designed and built for the way Indian families live.",
 "office-interior":"Workplaces with glazing, ceilings, lighting, HVAC, network and security planned as one fit-out.",
 "commercial-interior":"Retail, restaurants, clinics and showrooms built to welcome customers and handle daily footfall.",
}

def social_links():
    return ''.join(f'<a data-link="{s}" href="#" aria-label="{s.title()}" target="_blank" rel="noopener noreferrer">{icon(s)}</a>'
                   for s in ("facebook","instagram","youtube","pinterest"))

def footer(root):
    about, groups, contact = nav_model()
    home_items = groups[0][3]
    return f'''
<section class="cta-band geo-bg" data-section="global.cta" data-label="Footer call to action"><div class="wrap cta-band__in">
<div><p class="eyebrow eyebrow--light">Start your project</p><h2 class="cta-band__h split" data-edit="global.cta.title">Let us plan your space together.</h2></div>
<div class="cta-band__btns"><a class="btn btn--brass" data-link="whatsapp" href="#">{icon("whatsapp")}<span data-edit="global.cta.wa">WhatsApp us</span></a>
<a class="btn btn--ghost-light" data-link="tel" href="#">{icon("phone")}<span data-edit="global.cta.call">Call now</span></a></div></div></section>
<footer class="ftr" data-section="global.footer" data-label="Footer"><div class="wrap ftr__grid">
<div class="ftr__brand"><a class="brand brand--light" href="{root}"><span class="brand__mark" aria-hidden="true"><i></i><i></i></span><span class="brand__txt"><span class="brand__name" data-bind="businessName">{BRAND}</span></span></a>
<p data-edit="global.footer.about">Interior design and turnkey execution for homes, offices and commercial spaces across <span data-bind="state">Tamil Nadu</span>.</p>
<div class="ftr__social">{social_links()}</div></div>
<div><p class="ftr__h">Company</p><ul>{''.join(f'<li data-page="{k}"><a href="{root}{h}">{n}</a></li>' for k,n,h in about)}<li data-page="projects"><a href="{root}projects/">Projects</a></li><li data-page="gallery"><a href="{root}gallery/">Gallery</a></li></ul></div>
<div><p class="ftr__h">Home interiors</p><ul>{''.join(f'<li data-page="{k}"><a href="{root}{h}">{n}</a></li>' for k,n,h,_ in home_items[:8])}<li><a href="{root}services/">All services</a></li></ul></div>
<div><p class="ftr__h">Contact</p><ul class="ftr__contact">
<li>{icon("pin")}<span><span data-bind="address"></span></span></li>
<li>{icon("phone")}<a data-link="tel" href="#"><span data-bind="phone"></span></a></li>
<li>{icon("mail")}<a data-link="email" href="#"><span data-bind="email"></span></a></li>
<li>{icon("clock")}<span data-bind="hours"></span></li></ul></div>
</div>
<div class="wrap ftr__legal"><p>© <span data-bind="year">2026</span> <span data-bind="businessName">{BRAND}</span>. All rights reserved.</p>
<ul><li><a href="{root}privacy-policy/">Privacy</a></li><li><a href="{root}terms-and-conditions/">Terms</a></li><li><a href="{root}cookie-policy/">Cookies</a></li><li><a href="{root}disclaimer/">Disclaimer</a></li><li><a href="{root}refund-and-return-policy/">Refunds</a></li><li><a href="{root}sitemap/">Sitemap</a></li><li><a href="{root}image-credits/">Image credits</a></li></ul></div></footer>
<div class="dock" aria-label="Quick contact">
<a class="dock__btn" data-link="tel" href="#">{icon("phone")}<span>Call</span></a>
<a class="dock__btn dock__btn--wa" data-link="whatsapp" href="#">{icon("whatsapp")}<span>WhatsApp</span></a>
<a class="dock__btn dock__btn--book" href="{root}contact/#enquiry">{icon("calendar")}<span>Book visit</span></a></div>
<div class="fabs"><a class="fab fab--call" data-link="tel" href="#" aria-label="Call us">{icon("phone")}</a><a class="fab fab--wa" data-link="whatsapp" href="#" aria-label="Chat on WhatsApp">{icon("whatsapp")}</a></div>
<dialog class="lb" id="lightbox" aria-label="Image viewer"><div class="lb__stage"><img alt="" width="1600" height="900" draggable="false"><p class="lb__cap"></p></div>
<button class="lb__btn lb__close" aria-label="Close">{icon("close")}</button><button class="lb__btn lb__prev" aria-label="Previous image">{icon("arrow")}</button><button class="lb__btn lb__next" aria-label="Next image">{icon("arrow")}</button></dialog>'''

def breadcrumbs(root, crumbs):
    if not crumbs: return '', None
    items=[("Home","")]+crumbs
    html_='<nav class="crumbs" aria-label="Breadcrumb"><ol>'
    for i,(n,h) in enumerate(items):
        if i==len(items)-1: html_+=f'<li aria-current="page">{n}</li>'
        else: html_+=f'<li><a href="{root}{h}">{n}</a></li>'
    html_+='</ol></nav>'
    ld={"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":i+1,"name":H.unescape(n),"item":"https://harishprasun.github.io/interior-demo8/"+h} for i,(n,h) in enumerate(items)]}
    return html_, ld

def page(path, title, desc, body, active="", crumbs=None, schemas=(), page_key="", noindex=False, body_class="has-hero"):
    depth = path.count('/')  # path like 'services/home-interior/' -> 2
    root = rel(depth)
    crumb_html, crumb_ld = breadcrumbs(root, crumbs) if crumbs else ('', None)
    body = body.replace('{{CRUMBS}}', crumb_html).replace('{{ROOT}}', root)
    lds = list(schemas) + ([crumb_ld] if crumb_ld else [])
    ld = ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in lds)
    robots = "noindex, nofollow, noai, noimageai" if noindex else "index, follow, max-image-preview:standard, noai, noimageai"
    canon = "https://harishprasun.github.io/interior-demo8/" + path
    full_title = f"{title} | {BRAND}" if title != BRAND else f"{BRAND} | Interior Designers in {DEFAULT_CITY}"
    return f'''<!DOCTYPE html>
<html lang="en-IN" class="nojs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>{full_title}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="{robots}">
<link rel="canonical" href="{canon}" data-canon>
<meta property="og:type" content="website"><meta property="og:title" content="{e(full_title)}"><meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="https://harishprasun.github.io/interior-demo8/assets/images/og-image.jpg"><meta property="og:url" content="{canon}"><meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(full_title)}"><meta name="twitter:description" content="{e(desc)}"><meta name="twitter:image" content="https://harishprasun.github.io/interior-demo8/assets/images/og-image.jpg">
<meta name="theme-color" content="#1F302B">
<link rel="icon" href="{root}assets/images/favicon.svg" type="image/svg+xml">
<link rel="preload" href="{root}assets/fonts/jost.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{root}assets/fonts/marcellus.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{root}assets/css/styles.css">
<link rel="stylesheet" href="{root}assets/css/responsive.css">
<script src="{root}assets/js/site-config.js"></script>
<script src="{root}assets/js/protect.js"></script>
{ld}
</head>
<body class="{body_class}" data-root="{root}" data-page-key="{page_key}">
<div class="site">
{header(root, active)}
<main id="main" tabindex="-1">
{body}
</main>
{footer(root)}
</div>
<div class="nocopy" aria-hidden="true"></div>
<script src="{root}assets/js/tenant.js" defer></script>
<script src="{root}assets/js/navigation.js" defer></script>
<script src="{root}assets/js/gallery.js" defer></script>
<script src="{root}assets/js/main.js" defer></script>
</body>
</html>'''
