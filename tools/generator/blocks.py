from layout import pic, e
from icons import icon
from catalog import IMAGES

def banner(pk, title, sub, img, eyebrow="", root="{{ROOT}}"):
    return f'''<section class="pbanner" data-section="{pk}.banner" data-label="Page banner">
{pic(img, root, "pbanner__img", eager_hi=True, sizes="100vw", slot=f"{pk}.banner")}
<div class="pbanner__shade" aria-hidden="true"></div><div class="geo-lines" aria-hidden="true"></div>
<div class="wrap pbanner__in">{{{{CRUMBS}}}}
{f'<p class="eyebrow eyebrow--light" data-edit="{pk}.banner.eyebrow">{eyebrow}</p>' if eyebrow else ''}
<h1 class="pbanner__h split" data-edit="{pk}.banner.title">{title}</h1>
<p class="pbanner__sub" data-edit="{pk}.banner.sub">{sub}</p></div></section>'''

def tile(img, caption, root="{{ROOT}}", cat="", slot=None, cls=""):
    c = f' data-cat="{cat}"' if cat else ''
    return (f'<li class="tile {cls}"{c}><button class="tile__btn" data-lb data-full="{root}assets/images/photos/{img}-d.webp" '
            f'data-caption="{e(caption)}" aria-label="View larger: {e(caption)}">{pic(img, root, "tile__img", sizes="(min-width:1024px) 33vw, (min-width:600px) 50vw, 100vw", slot=slot)}'
            f'<span class="tile__cap">{e(caption)}</span></button></li>')

def head(pk, key, eyebrow, title, lead="", cls="", light=False):
    lt = " eyebrow--light" if light else ""
    return (f'<div class="shead {cls}"><p class="eyebrow{lt}" data-edit="{pk}.{key}.eyebrow"><span class="dia" aria-hidden="true"></span>{eyebrow}</p>'
            f'<h2 class="shead__h split" data-edit="{pk}.{key}.title">{title}</h2>'
            + (f'<p class="shead__lead" data-edit="{pk}.{key}.lead">{lead}</p>' if lead else '') + '</div>')

def cta_inline(pk, text="Ready to talk about your space?"):
    return f'''<section class="sec sec--tight" data-section="{pk}.cta" data-label="Call to action"><div class="wrap ctabox geo-corner">
<p class="ctabox__t split" data-edit="{pk}.cta.text">{text}</p>
<div class="ctabox__b"><a class="btn btn--deep" data-link="whatsapp" href="#">{icon("whatsapp")}<span>WhatsApp</span></a><a class="btn btn--line" href="{{{{ROOT}}}}contact/#enquiry">Book a site visit</a></div></div></section>'''
