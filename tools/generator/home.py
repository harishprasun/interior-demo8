from layout import pic, e, BRAND
from blocks import head, tile
from icons import icon
from services import HOME, TECH, SECTORS

PORTFOLIO = [  # img, caption, category
 ("kitchen-lshape","L-shaped modular kitchen with charcoal base units","kitchen"),
 ("kitchen-pendant","Island kitchen with timber and pendants","kitchen"),
 ("kitchen-classic","Classic shaker kitchen with marble","kitchen"),
 ("console-brass","Brass console styled as a pooja and display corner","pooja"),
 ("console-mirror","Sideboard with mirror for a compact pooja niche","pooja"),
 ("console-plants","Timber console for a prayer and entry corner","pooja"),
 ("wardrobe-shelves","Open wardrobe in light oak","wardrobe"),
 ("wardrobe-wood","Walnut wardrobe shutter","wardrobe"),
 ("bedroom-timber","Bedroom with built-in storage","wardrobe"),
 ("living-modern","Living room with timber feature wall","living"),
 ("living-airy","Airy living room with soft palette","living"),
 ("bedroom-dark","Bedroom with brass chandelier","living"),
]
CATS=[("all","All"),("kitchen","Modular Kitchen"),("pooja","Pooja Shelves"),("wardrobe","Wardrobe"),("living","Living & Bedroom")]

FAQ_HOME = [
 ("How long does a full home interior project take?","Most 2 and 3 BHK apartments take 45 to 75 working days after the design is signed off. The exact time depends on scope, site readiness and material choices, and we share a written schedule before work starts."),
 ("Do you provide 3D designs before execution?","Yes. You see 3D views of the key rooms and approve materials and finishes before production begins, so there are no surprises at site."),
 ("What materials do you use for modular kitchens and wardrobes?","We usually recommend boiling-water-proof (BWP) plywood or HDHMR for carcasses, with laminate, acrylic, PU or veneer shutters, and branded soft-close hardware. We explain the trade-offs so you can choose within budget."),
 ("Can I get a quote before committing?","Yes. After a site visit and a short discussion we share an itemised estimate. Final pricing is confirmed once the design and materials are frozen."),
 ("Do you handle electrical, plumbing and painting too?","Yes. Our turnkey scope covers civil changes, electrical, plumbing, false ceiling, painting and final cleaning, coordinated by one project manager."),
 ("How are payments structured?","Payments are linked to clear milestones such as design sign-off, material order, installation and handover. The schedule is written into your agreement."),
]

def home_body(root="{{ROOT}}"):
    pk="home"
    s=[]
    # HERO
    s.append(f'''<section class="hero" data-section="home.hero" data-label="Hero">
<div class="hero__media">{pic("living-warm", root, "hero__img", eager_hi=True, sizes="100vw", slot="home.hero")}
<video class="hero__video" muted loop playsinline preload="none" hidden data-hero-video></video></div>
<div class="hero__shade" aria-hidden="true"></div>
<svg class="hero__geo" viewBox="0 0 400 400" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".6">
<path d="M200 10 390 200 200 390 10 200Z"/><path d="M200 70 330 200 200 330 70 200Z"/><rect x="110" y="110" width="180" height="180"/><circle cx="200" cy="200" r="60"/><path d="M10 200H390M200 10V390"/></g></svg>
<div class="wrap hero__in">
<p class="eyebrow eyebrow--light hero__eyebrow" data-edit="home.hero.eyebrow"><span class="dia" aria-hidden="true"></span>Interior design &amp; turnkey execution</p>
<h1 class="hero__h split" data-edit="home.hero.title">Spaces shaped around the way you live.</h1>
<div class="hero__actions"><a class="btn btn--brass btn--lg" href="#work" data-edit="home.hero.cta">View our work {icon("arrow")}</a></div>
</div>
<a class="hero__scroll" href="#trust" aria-label="Scroll to next section"><span></span></a>
</section>''')
    # TRUST STRIP
    s.append(f'''<section class="trust" id="trust" data-section="home.trust" data-label="Trust strip"><div class="wrap trust__in">
<div class="trust__stat"><span class="trust__n" data-count="45" data-edit="home.trust.n1">45</span><span class="trust__l" data-edit="home.trust.l1">interior services under one roof</span></div>
<div class="trust__stat"><span class="trust__n" data-count="3" data-edit="home.trust.n2">3</span><span class="trust__l" data-edit="home.trust.l2">sectors: homes, offices, commercial</span></div>
<div class="trust__stat"><span class="trust__n" data-edit="home.trust.n3">3D</span><span class="trust__l" data-edit="home.trust.l3">views approved before production</span></div>
<div class="trust__stat"><span class="trust__n" data-edit="home.trust.n4">1</span><span class="trust__l" data-edit="home.trust.l4">project manager from start to handover</span></div>
</div><div class="marquee" aria-hidden="true"><div class="marquee__track">{''.join(f'<span>{n}</span><i></i>' for _,n,*_ in (HOME+TECH[:6])*2)}</div></div></section>''')
    # PORTFOLIO
    tabs=''.join(f'<button class="chip{" is-on" if k=="all" else ""}" data-filter="{k}" aria-pressed="{"true" if k=="all" else "false"}">{n}</button>' for k,n in CATS)
    tiles=''.join(tile(i,c,root,cat,slot=f"home.portfolio.{n}") for n,(i,c,cat) in enumerate(PORTFOLIO))
    s.append(f'''<section class="sec" id="work" data-section="home.portfolio" data-label="Portfolio preview"><div class="wrap">
<div class="split-head">{head(pk,"portfolio","Selected work","Rooms we love to design.")}
<a class="link-arrow" href="{root}projects/" data-edit="home.portfolio.link">See all projects {icon("arrow")}</a></div>
<div class="chips" role="group" aria-label="Filter portfolio">{tabs}</div>
<ul class="grid-gal" data-gallery>{tiles}</ul></div></section>''')
    # SERVICES (sectors)
    cards=[]
    secs=[("home-interior","Home Interior","home",["living-modern"],"Kitchens, wardrobes, living and bedrooms."),
          ("office-interior","Office Interior","office",["conference-glazing"],"Workplaces with ceilings, glazing, HVAC and network."),
          ("commercial-interior","Commercial Interior","store",["restaurant"],"Retail, cafes, clinics and showrooms.")]
    for i,(k,n,ic,imgs,t) in enumerate(secs):
        cards.append(f'''<li class="scard"><a href="{root}services/{k}/">{pic(imgs[0], root, "scard__img", sizes="(min-width:1024px) 33vw, 100vw", slot=f"home.services.{i}")}
<span class="scard__body"><span class="scard__ic">{icon(ic)}</span><span class="scard__n">0{i+1}</span><span class="scard__h" data-edit="home.services.h{i}">{n}</span><span class="scard__t" data-edit="home.services.t{i}">{t}</span><span class="scard__go">{icon("arrow")}</span></span></a></li>''')
    s.append(f'''<section class="sec sec--deep geo-bg" data-section="home.services" data-label="Services"><div class="wrap">
{head(pk,"services","What we do","One studio for every room and every space.","From a single modular kitchen to a full office fit-out, design and execution stay with one team.",light=True)}
<ul class="scards">{''.join(cards)}</ul></div></section>''')
    # PROCESS
    steps=[("Consult","ruler","We visit, measure and listen to how you use the space."),
           ("Design","cube","Layouts, 3D views and a material palette for your approval."),
           ("Estimate","rupee","An itemised quote with a clear payment schedule."),
           ("Build","hand","Factory-made modules and on-site work under one manager."),
           ("Handover","check","Snag check, deep clean and keys back in your hands.")]
    st=''.join(f'<li class="step"><span class="step__n">0{i+1}</span><span class="step__ic">{icon(ic)}</span><h3 class="step__h" data-edit="home.process.h{i}">{h}</h3><p data-edit="home.process.t{i}">{t}</p></li>' for i,(h,ic,t) in enumerate(steps))
    s.append(f'''<section class="sec" data-section="home.process" data-label="Our process"><div class="wrap">
{head(pk,"process","How we work","Five clear steps, no guesswork.")}<ol class="steps">{st}</ol></div></section>''')
    # SHOWREEL
    frames=["living-evening","kitchen-pendant","bedroom-chandelier","dining-green","office-loft","restaurant"]
    fr=''.join(f'<div class="reel__f" style="--i:{i}">{pic(f, root, "reel__img", sizes="100vw", alt="")}</div>' for i,f in enumerate(frames))
    s.append(f'''<section class="sec sec--flush" data-section="home.showreel" data-label="Signature showreel"><div class="reel" data-reel>
{fr}<div class="reel__shade" aria-hidden="true"></div>
<div class="wrap reel__in"><p class="eyebrow eyebrow--light" data-edit="home.showreel.eyebrow"><span class="dia" aria-hidden="true"></span>Signature showreel</p>
<h2 class="reel__h split" data-edit="home.showreel.title">A walk through our spaces.</h2>
<button class="reel__play" data-reel-play aria-label="Play showreel">{icon("play")}</button></div></div></section>''')
    # WHY
    why=[("shield","Written scope and schedule","Every item, finish and date is written into your agreement."),
         ("cube","See it before it is built","3D views and material boards for every key room."),
         ("users","One accountable manager","A single point of contact from design to handover."),
         ("spark","Clean, careful sites","Protected floors, daily cleanup and safe working practices.")]
    w=''.join(f'<li class="why__i"><span class="why__ic">{icon(ic)}</span><div><h3 data-edit="home.why.h{i}">{h}</h3><p data-edit="home.why.t{i}">{t}</p></div></li>' for i,(ic,h,t) in enumerate(why))
    s.append(f'''<section class="sec" data-section="home.why" data-label="Why choose us"><div class="wrap why">
<div class="why__media geo-frame">{pic("kitchen-island", root, "why__img", sizes="(min-width:1024px) 45vw, 100vw", slot="home.why")}</div>
<div>{head(pk,"why","Why clients choose us","Design you can trust, delivery you can track.")}<ul class="why__list">{w}</ul></div></div></section>''')
    # TESTIMONIALS
    tm=[("Client name","Location · Project type","Replace this with your client's own words about their experience. Real reviews build trust."),
        ("Client name","Location · Project type","Add a short quote about the design, the team or the finish. Upload the client's photo from the admin."),
        ("Client name","Location · Project type","A third review here. Keep it honest and specific: what was built and how it feels to live in.")]
    t=''.join(f'''<li class="tcard"><span class="tcard__tag" data-edit="home.testimonials.tag{i}">Sample testimonial</span>{icon("quote","ic tcard__q")}
<blockquote data-edit="home.testimonials.q{i}">{q}</blockquote><div class="tcard__who"><span class="avatar" aria-hidden="true">{"ABC"[i]}</span><span><strong data-edit="home.testimonials.n{i}">{n}</strong><small data-edit="home.testimonials.p{i}">{p}</small></span></div></li>''' for i,(n,p,q) in enumerate(tm))
    t+=f'''<li class="tcard tcard--video" data-video-testimonial hidden><button class="tcard__vbtn" data-yt="" aria-label="Play video testimonial">{pic("living-calm", root, "tcard__img", sizes="(min-width:1024px) 33vw, 90vw", alt="")}<span class="reel__play">{icon("play")}</span></button><p data-edit="home.testimonials.video">Video testimonial</p></li>'''
    s.append(f'''<section class="sec sec--soft" data-section="home.testimonials" data-label="Testimonials"><div class="wrap">
{head(pk,"testimonials","Kind words","What our clients say.")}<ul class="tcards" tabindex="0" aria-label="Testimonials">{t}</ul></div></section>''')
    # PRICING
    pr=[("Essential","1 BHK","3.5","Modular kitchen, two wardrobes, TV unit and basic false ceiling.",False),
        ("Signature","2 BHK","6.5","Full kitchen, wardrobes, living and dining, ceiling, lighting and painting.",True),
        ("Premium","3 BHK+","11","Complete turnkey interiors with custom furniture, decor and smart lighting.",False)]
    p=''.join(f'''<li class="price{" price--hi" if hi else ""}"><p class="price__name" data-edit="home.pricing.n{i}">{n}</p><p class="price__size" data-edit="home.pricing.s{i}">{sz}</p>
<p class="price__amt"><small>Starting from</small><span data-edit="home.pricing.a{i}">₹{a} L</span></p><p class="price__t" data-edit="home.pricing.t{i}">{tx}</p>
<a class="btn {"btn--brass" if hi else "btn--line"} btn--block" href="{root}contact/#enquiry">Get a detailed quote</a></li>''' for i,(n,sz,a,tx,hi) in enumerate(pr))
    s.append(f'''<section class="sec" data-section="home.pricing" data-label="Pricing"><div class="wrap">
{head(pk,"pricing","Packages","Transparent starting prices.","Indicative starting prices. Your final quote depends on area, materials and scope after a site visit.")}
<ul class="prices">{p}</ul></div></section>''')
    # AREAS
    s.append(f'''<section class="sec sec--tight sec--soft" data-section="home.areas" data-label="Service areas"><div class="wrap areas">
<div>{head(pk,"areas","Where we work","Serving homes and businesses across <span data-bind=\"city\">Chennai</span>.")}</div>
<ul class="areas__list" data-areas></ul></div></section>''')
    # FAQ
    f=''.join(f'<details class="faq"><summary data-edit="home.faq.q{i}">{q}{icon("chev","ic ic--s")}</summary><div class="faq__a"><p data-edit="home.faq.a{i}">{a}</p></div></details>' for i,(q,a) in enumerate(FAQ_HOME[:5]))
    s.append(f'''<section class="sec" data-section="home.faq" data-label="FAQ"><div class="wrap faqwrap">
<div>{head(pk,"faq","Questions","About your interior project.")}<a class="link-arrow" href="{root}faq/">All FAQs {icon("arrow")}</a></div>
<div class="faqs">{f}</div></div></section>''')
    # INSTA
    ins=["bedroom-boho","living-rattan","kitchen-garden","dining-nook","console-brass","bath-stone"]
    ig=''.join(f'<li><a data-link="instagram" href="#" target="_blank" rel="noopener noreferrer" aria-label="Open our Instagram">{pic(i, root, "insta__img", sizes="(min-width:1024px) 16vw, 33vw", alt="")}<span>{icon("instagram")}</span></a></li>' for i in ins)
    s.append(f'''<section class="sec sec--tight" data-section="home.insta" data-label="Instagram gallery"><div class="wrap">
<div class="split-head">{head(pk,"insta","On Instagram","Fresh from our studio.")}<a class="link-arrow" data-link="instagram" href="#" target="_blank" rel="noopener noreferrer">Follow us {icon("arrow")}</a></div>
<ul class="insta">{ig}</ul></div></section>''')
    # CONTACT
    s.append(contact_block("home", root))
    # MAP
    s.append(f'''<section class="mapsec" data-section="home.map" data-label="Google map"><div class="map" data-map><a class="map__fallback" data-link="map" href="#" target="_blank" rel="noopener noreferrer">{icon("pin")} Open in Google Maps</a></div></section>''')
    return ''.join(s)

def service_options():
    o=['<option value="">Choose a service</option>']
    o.append('<optgroup label="Home Interior">'+''.join(f'<option>{x[1]}</option>' for x in HOME)+'</optgroup>')
    o.append('<optgroup label="Office Interior">'+''.join(f'<option>Office – {x[1]}</option>' for x in TECH)+'</optgroup>')
    o.append('<optgroup label="Commercial Interior">'+''.join(f'<option>Commercial – {x[1]}</option>' for x in TECH)+'</optgroup>')
    return ''.join(o)

def contact_block(pk, root="{{ROOT}}"):
    return f'''<section class="sec sec--deep geo-bg" id="enquiry" data-section="{pk}.contact" data-label="Enquiry form"><div class="wrap contact">
<div class="contact__info">{head(pk,"contact","Book a consultation","Tell us about your space.","Share a few details and continue the conversation on WhatsApp. We usually reply within working hours.",light=True)}
<ul class="contact__list"><li>{icon("phone")}<a data-link="tel" href="#"><span data-bind="phone"></span></a></li>
<li>{icon("whatsapp")}<a data-link="whatsapp" href="#">Chat on WhatsApp</a></li><li>{icon("mail")}<a data-link="email" href="#"><span data-bind="email"></span></a></li>
<li>{icon("pin")}<a data-link="map" href="#" target="_blank" rel="noopener noreferrer"><span data-bind="address"></span></a></li></ul></div>
<form class="form" data-enquiry novalidate>
<div class="f"><label for="{pk}-name">Your name</label><input id="{pk}-name" name="name" autocomplete="name" required maxlength="80"></div>
<div class="f"><label for="{pk}-phone">Phone number</label><input id="{pk}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="16" pattern="[0-9+ ]{{10,16}}"></div>
<div class="f f--full"><label for="{pk}-service">Service</label><select id="{pk}-service" name="service" required>{service_options()}</select></div>
<div class="f"><label for="{pk}-date">Preferred visit date</label><input id="{pk}-date" name="date" type="date"></div>
<div class="f"><label for="{pk}-loc">Location</label><input id="{pk}-loc" name="location" maxlength="80" autocomplete="address-level2"></div>
<div class="f f--full"><label for="{pk}-msg">Tell us about your project</label><textarea id="{pk}-msg" name="message" rows="3" maxlength="600"></textarea></div>
<p class="form__err" role="alert" hidden></p>
<button class="btn btn--brass btn--block btn--lg" type="submit">{icon("whatsapp")} Send on WhatsApp</button>
<p class="form__note">Submitting opens WhatsApp with your details filled in. Nothing is stored on this website.</p>
</form></div></section>'''
