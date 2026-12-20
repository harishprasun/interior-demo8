from layout import pic, e, BRAND, nav_model, SECTOR_BLURB
from blocks import banner, tile, head, cta_inline
from icons import icon
from services import HOME, TECH, SECTORS
from home import FAQ_HOME, contact_block, PORTFOLIO
from catalog import IMAGES
R="{{ROOT}}"

def prose(pk, paras, key="body"):
    return ''.join(f'<p data-edit="{pk}.{key}.p{i}">{p}</p>' for i,p in enumerate(paras))

# ---------------- About ----------------
def about():
    pk="about"
    vals=[("ruler","Measure twice","Every drawing starts from an accurate site survey."),("cube","Show, then build","3D views and samples before production."),
          ("shield","Write it down","Scope, finishes, dates and payments in writing."),("hand","Finish properly","Snag lists closed before handover.")]
    v=''.join(f'<li class="why__i"><span class="why__ic">{icon(ic)}</span><div><h3 data-edit="{pk}.values.h{i}">{h}</h3><p data-edit="{pk}.values.t{i}">{t}</p></div></li>' for i,(ic,h,t) in enumerate(vals))
    return banner(pk,"A studio built on geometry and craft.","Interior design and turnkey execution for homes, offices and commercial spaces.","living-arch","About us") + f'''
<section class="sec" data-section="{pk}.story" data-label="Our story"><div class="wrap why">
<div class="why__media geo-frame">{pic("plans", R, "why__img", slot=f"{pk}.story")}</div>
<div class="prose">{head(pk,"story","Our story","Good interiors begin with good planning.")}
{prose(pk,["<span data-bind=\"businessName\">"+BRAND+"</span> is an interior design and execution studio based in <span data-bind=\"city\">Chennai</span>, Tamil Nadu. We design and build complete interiors for apartments, independent houses, offices and commercial spaces.",
"Our approach is simple: understand how you live or work, plan the space carefully, show you exactly what will be built, and then deliver it with a single accountable team.",
"Edit this story from the admin dashboard to share your own history, founders and milestones."],"story")}</div></div></section>
<section class="sec sec--soft" data-section="{pk}.values" data-label="Values"><div class="wrap">{head(pk,"values","What we believe","Four habits behind every project.")}<ul class="why__list why__list--grid">{v}</ul></div></section>
''' + cta_inline(pk)

def team():
    pk="team"
    roles=[("Principal Designer","Leads concept, space planning and material direction."),("Project Manager","Owns schedule, vendors and site coordination."),
           ("3D Visualiser","Creates the 3D views you approve before production."),("Site Supervisor","Runs daily work, quality checks and safety on site.")]
    c=''.join(f'<li class="mcard"><span class="avatar avatar--lg" aria-hidden="true">{icon("users")}</span><h3 data-edit="{pk}.m{i}.name">Team member name</h3><p class="mcard__r" data-edit="{pk}.m{i}.role">{r}</p><p data-edit="{pk}.m{i}.bio">{b}</p></li>' for i,(r,b) in enumerate(roles))
    return banner(pk,"The people behind your project.","A small, accountable team from first visit to handover.","workshop","Our team") + f'''
<section class="sec" data-section="{pk}.members" data-label="Team members"><div class="wrap">{head(pk,"members","Team","Meet the studio.","Add names and photos of your team from the admin dashboard.")}<ul class="mcards">{c}</ul></div></section>'''+cta_inline(pk)

STEPS=[("Consultation and site visit","ruler","We meet you at site, take measurements and photos, and understand your needs, budget and timeline.","plans"),
       ("Concept and space planning","plan","We prepare furniture layouts and a mood board so you can see the direction early.","living-calm"),
       ("3D design and materials","cube","You approve 3D views of key rooms along with laminate, fabric, stone and hardware samples.","decor-corner"),
       ("Estimate and agreement","rupee","An itemised quote, payment milestones and a written schedule are signed before work starts.","office-desk"),
       ("Production and site work","hand","Modules are made in the factory while civil, electrical, plumbing and ceiling work progress at site.","carpentry"),
       ("Installation and handover","check","Installation, snag check, deep cleaning and a walkthrough before we hand over the keys.","living-bright")]
def process():
    pk="process"
    rows=''.join(f'''<li class="prow"><div class="prow__media">{pic(img, R, "prow__img", sizes="(min-width:1024px) 40vw, 100vw", slot=f"{pk}.s{i}")}</div>
<div class="prow__txt"><span class="step__n">0{i+1}</span><h2 class="prow__h" data-edit="{pk}.s{i}.h">{h}</h2><p data-edit="{pk}.s{i}.t">{t}</p></div></li>''' for i,(h,ic,t,img) in enumerate(STEPS))
    return banner(pk,"How a project moves from idea to handover.","Six steps, each with a clear output you approve.","plans","Our process")+f'<section class="sec" data-section="{pk}.steps" data-label="Process steps"><div class="wrap"><ol class="prows">{rows}</ol></div></section>'+cta_inline(pk)

def testimonials():
    pk="testimonials"
    c=''.join(f'''<li class="tcard"><span class="tcard__tag" data-edit="{pk}.tag{i}">Sample testimonial</span>{icon("quote","ic tcard__q")}<blockquote data-edit="{pk}.q{i}">Replace this text with a real review from your client. Mention the room, the experience and the result.</blockquote>
<div class="tcard__who"><span class="avatar" aria-hidden="true">{chr(65+i)}</span><span><strong data-edit="{pk}.n{i}">Client name</strong><small data-edit="{pk}.p{i}">Location · Project type</small></span></div></li>''' for i in range(6))
    return banner(pk,"Stories from our clients.","Reviews and video testimonials from homes and businesses we have designed.","living-calm","Testimonials")+f'''
<section class="sec" data-section="{pk}.list" data-label="Testimonials"><div class="wrap">{head(pk,"list","Reviews","In their words.","These are editable placeholders. Add genuine client reviews and photos from the admin dashboard.")}<ul class="tcards tcards--grid">{c}</ul></div></section>'''+cta_inline(pk)

def pricing():
    pk="pricing"
    pr=[("Essential","1 BHK","3.5",["Modular kitchen (straight or L)","2 wardrobes with loft","TV unit","Basic false ceiling in living"]),
        ("Signature","2 BHK","6.5",["Modular kitchen with tall unit","Wardrobes in all bedrooms","Living, TV and dining units","False ceiling, lighting and painting"]),
        ("Premium","3 BHK+","11",["Kitchen with premium finishes","Walk-in or sliding wardrobes","Custom furniture and decor","Smart lighting and full turnkey work"])]
    p=''.join(f'''<li class="price{" price--hi" if i==1 else ""}"><p class="price__name" data-edit="{pk}.n{i}">{n}</p><p class="price__size" data-edit="{pk}.s{i}">{sz}</p>
<p class="price__amt"><small>Starting from</small><span data-edit="{pk}.a{i}">₹{a} L</span></p><ul class="ticks">{"".join(f'<li data-edit="{pk}.f{i}{j}">{icon("check")}{x}</li>' for j,x in enumerate(f))}</ul>
<a class="btn {"btn--brass" if i==1 else "btn--line"} btn--block" href="{R}contact/#enquiry">Get a detailed quote</a></li>''' for i,(n,sz,a,f) in enumerate(pr))
    return banner(pk,"Packages with transparent starting prices.","Indicative prices to help you plan. Your final quote follows a site visit.","kitchen-island","Pricing")+f'''
<section class="sec" data-section="{pk}.plans" data-label="Price plans"><div class="wrap"><ul class="prices">{p}</ul>
<p class="note" data-edit="{pk}.note">Prices are indicative starting points, exclusive of appliances and civil changes, and vary with area, materials and finishes. Taxes as applicable.</p></div></section>'''+cta_inline(pk)

FAQ_MORE = FAQ_HOME + [
 ("Do you work outside the city?","Yes, we take projects across the service areas listed on our contact page. For other locations, message us on WhatsApp and we will confirm."),
 ("Is there a warranty?","Warranty terms depend on the materials and hardware chosen. They are written into your agreement and handover document."),
 ("Can I reuse my existing furniture?","Yes. We can plan around pieces you love and refinish or re-upholster them where it makes sense."),
 ("Do you design offices and shops too?","Yes. We handle office and commercial interiors including glazing, false ceilings, HVAC, lighting, network, CCTV and access control."),
]
def faq_ld(items):
    return {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in items]}
def faq():
    pk="faq"
    f=''.join(f'<details class="faq"><summary data-edit="{pk}.q{i}">{q}{icon("chev","ic ic--s")}</summary><div class="faq__a"><p data-edit="{pk}.a{i}">{a}</p></div></details>' for i,(q,a) in enumerate(FAQ_MORE))
    return banner(pk,"Answers to common questions.","Timelines, materials, payments and what to expect.","dining-nook","FAQ")+f'<section class="sec" data-section="{pk}.list" data-label="Questions"><div class="wrap wrap--narrow"><div class="faqs">{f}</div></div></section>'+cta_inline(pk,"Still have a question? Ask us directly.")

# ---------------- Blog ----------------
POSTS=[("modular-kitchen-planning-guide","Planning a modular kitchen for Indian cooking","kitchen-lshape",
  ["A good modular kitchen starts with how you cook, not with shutter colours. Before choosing finishes, list the appliances you use daily, where groceries are stored, and how many people cook at once.",
   "Layout: L-shaped and parallel layouts suit most Indian apartments. Keep the work triangle between hob, sink and refrigerator compact, and leave at least 900 mm of clear passage.",
   "Materials: For carcasses near the sink, boiling-water-proof plywood or HDHMR handles moisture better. Shutters can be laminate for durability, acrylic for gloss, or PU for a painted look.",
   "Ventilation: Indian cooking produces oil and smoke. Choose a chimney sized to your hob, and plan the duct route before the false ceiling is finalised.",
   "Storage: Tall units for groceries, a dedicated spot for the mixer-grinder, and deep drawers for vessels usually matter more than extra wall cabinets."]),
 ("choosing-wardrobe-materials","Choosing wardrobe materials and finishes","wardrobe-shelves",
  ["Wardrobes are used every day for many years, so the carcass material and hardware matter more than the shutter finish.",
   "Carcass: Plywood and HDHMR are the common choices. Plywood holds screws well and handles humidity; HDHMR offers a smooth, stable surface at a good price.",
   "Shutters: Laminates are practical and come in hundreds of textures. Acrylic and lacquered glass give a glossy, modern face. Veneer brings natural wood grain.",
   "Hinged or sliding: Sliding shutters save floor space in small bedrooms. Hinged shutters give full access and are easier to maintain.",
   "Inside: Plan drawers, trouser pull-outs, saree racks and a loft for suitcases. Internal lighting makes everyday use easier."]),
 ("false-ceiling-guide","False ceilings: types, uses and common mistakes","living-ceiling",
  ["A false ceiling hides wiring and ducts, improves acoustics and lets you layer lighting. It also reduces ceiling height, so plan it carefully.",
   "Types: Gypsum board gives smooth, seamless surfaces for homes. Grid ceilings with mineral fibre tiles suit offices where access to services is needed. Metal baffles add a modern look in commercial spaces.",
   "Lighting: Decide the lighting plan before the ceiling is built. Cove lights, downlights and profile lights each need different details.",
   "Common mistakes: Dropping the ceiling too low, ignoring AC and sprinkler positions, and forgetting access panels for maintenance.",
   "Keep at least 2.6 metres of clear height in living areas wherever possible."])]
def blog_index():
    pk="blog"
    c=''.join(f'<li class="pcard"><a href="{R}blog/{s}/">{pic(img, R, "pcard__img", sizes="(min-width:1024px) 33vw, 100vw")}<span class="pcard__b"><span class="eyebrow">Guide</span><span class="pcard__h">{t}</span><span class="link-arrow">Read article {icon("arrow")}</span></span></a></li>' for s,t,img,_ in POSTS)
    return banner(pk,"Notes from the studio.","Practical guides on planning, materials and finishes.","decor-corner","Blog")+f'<section class="sec" data-section="{pk}.list" data-label="Articles"><div class="wrap"><ul class="pcards">{c}</ul></div></section>'
def blog_post(i):
    s,t,img,paras=POSTS[i]; pk=f"blog.{s}"
    return banner(pk,t,"A practical guide from our design team.",img,"Guide")+f'''<section class="sec" data-section="{pk}.body" data-label="Article"><div class="wrap wrap--narrow prose prose--article">{prose(pk,paras)}
<p><a class="link-arrow" href="{R}blog/">Back to all articles {icon("arrow")}</a></p></div></section>'''+cta_inline(pk)

# ---------------- Services ----------------
def services_index():
    pk="services"
    blocks=[]
    groups=[("home-interior","Home Interior","home","living-modern",[(f"home-interior/{x[0]}",x[1],x[2]) for x in HOME])]
    for sk,(sn,sic,_,imgs,_,_) in SECTORS.items(): groups.append((sk,sn,sic,imgs[0],[(f"{sk}/{x[0]}",x[1],x[2]) for x in TECH]))
    for gk,gn,gic,img,items in groups:
        li=''.join(f'<li><a href="{R}services/{k}/"><span class="mega__ic">{icon(ic)}</span>{n}</a></li>' for k,n,ic in items)
        blocks.append(f'''<div class="sgroup"><div class="sgroup__media">{pic(img, R, "sgroup__img", sizes="(min-width:1024px) 40vw, 100vw")}</div><div>
<p class="eyebrow">{icon(gic)} {len(items)} services</p><h2 class="sgroup__h"><a href="{R}services/{gk}/">{gn}</a></h2><p>{SECTOR_BLURB[gk]}</p><ul class="slinks">{li}</ul></div></div>''')
    return banner(pk,"Everything your space needs, under one roof.","Home, office and commercial interiors with design, execution and services coordinated by one team.","office-loft","Services")+f'<section class="sec" data-section="{pk}.groups" data-label="Service groups"><div class="wrap sgroups">{"".join(blocks)}</div></section>'+cta_inline(pk)

def sector_page(gk):
    if gk=="home-interior":
        name,ic,imgs,lead,ideal="Home Interior","home",["living-modern"],SECTOR_BLURB[gk],"Apartments, independent houses and villas."
        items=[(x[0],x[1],x[2],x[3][0],x[4]) for x in HOME]
    else:
        name,ic,word,imgs,lead,ideal=SECTORS[gk]
        items=[(x[0],x[1],x[2],x[3][0],x[4].replace("{s}",word)) for x in TECH]
    pk=f"services.{gk}"
    cards=''.join(f'''<li class="svc"><a href="{R}services/{gk}/{s}/">{pic(img, R, "svc__img", sizes="(min-width:1024px) 33vw, (min-width:600px) 50vw, 100vw")}
<span class="svc__b"><span class="svc__ic">{icon(ic2)}</span><span class="svc__h">{n}</span><span class="svc__t">{t.split(". ")[0].rstrip(".")}.</span></span></a></li>''' for s,n,ic2,img,t in items)
    return banner(pk,name,lead,imgs[0],"Services")+f'''<section class="sec" data-section="{pk}.list" data-label="Services list"><div class="wrap">
{head(pk,"list","What we offer",f"{len(items)} {name.lower()} services.",f"Ideal for {ideal[0].lower()+ideal[1:]}")}<ul class="svcs">{cards}</ul></div></section>'''+cta_inline(pk)

def service_page(gk, item):
    if gk=="home-interior":
        s,n,ic,imgs,intro,inc,mat,ideal=item; gname="Home Interior"; word="home"
        siblings=[(x[0],x[1],x[2]) for x in HOME if x[0]!=s]
    else:
        s,n,ic,imgs,intro,inc,mat=item; gname,_,word,_,_,ideal=SECTORS[gk]
        intro=intro.replace("{s}",word)
        siblings=[(x[0],x[1],x[2]) for x in TECH if x[0]!=s]
    pk=f"svc.{gk}.{s}"
    incl=''.join(f'<li data-edit="{pk}.inc{i}">{icon("check")}{x}</li>' for i,x in enumerate(inc))
    gal=''.join(tile(img, IMAGES[img][1], R, slot=f"{pk}.g{i}") for i,img in enumerate(imgs))
    rel=''.join(f'<li><a href="{R}services/{gk}/{a}/"><span class="mega__ic">{icon(c)}</span>{b}</a></li>' for a,b,c in siblings[:6])
    steps=''.join(f'<li><span class="step__n">0{i+1}</span>{h}</li>' for i,(h,*_) in enumerate(STEPS[:5]))
    return banner(pk,n,intro.split(". ")[0].rstrip(".")+".",imgs[0],gname)+f'''
<section class="sec" data-section="{pk}.intro" data-label="Overview"><div class="wrap why">
<div class="prose">{head(pk,"intro","Overview",f"{n} by <span data-bind=\"businessName\">{BRAND}</span>")}<p data-edit="{pk}.intro.p">{intro}</p>
<h3>What is included</h3><ul class="ticks">{incl}</ul>
<dl class="facts"><div><dt>Materials</dt><dd data-edit="{pk}.mat">{mat}</dd></div><div><dt>Ideal for</dt><dd data-edit="{pk}.ideal">{ideal}</dd></div><div><dt>Areas served</dt><dd><span data-bind="areasText"></span></dd></div></dl>
<div class="btnrow"><a class="btn btn--brass" data-link="whatsapp" data-wa-text="Hi, I'd like a quote for {e(n)} ({gname})." href="#">{icon("whatsapp")} Get a quote</a><a class="btn btn--line" data-link="tel" href="#">{icon("phone")} Call us</a></div></div>
<div class="why__media geo-frame">{pic(imgs[1], R, "why__img", sizes="(min-width:1024px) 45vw, 100vw", slot=f"{pk}.feature")}</div></div></section>
<section class="sec sec--soft" data-section="{pk}.gallery" data-label="Gallery"><div class="wrap">{head(pk,"gallery","Gallery",f"{n} ideas.")}<ul class="grid-gal grid-gal--4" data-gallery>{gal}</ul></div></section>
<section class="sec sec--tight" data-section="{pk}.process" data-label="Process"><div class="wrap">{head(pk,"process","How it works","From site visit to handover.")}<ol class="ministeps">{steps}</ol></div></section>
<section class="sec sec--tight" data-section="{pk}.related" data-label="Related services"><div class="wrap">{head(pk,"related","Related",f"More {gname.lower()} services.")}<ul class="slinks slinks--wide">{rel}<li><a href="{R}services/{gk}/"><span class="mega__ic">{icon("grid")}</span>All {gname.lower()}</a></li></ul></div></section>
'''+cta_inline(pk)

# ---------------- Projects ----------------
PROJECTS=[("warm-minimal-apartment","Warm Minimal Apartment","3 BHK apartment · Home interior","living-warm",["living-warm","kitchen-pendant","bedroom-soft","dining-green","bath-stone","console-brass"],
  "A calm palette of oak, linen and brass for a family of four, with a compact island kitchen and generous wardrobe storage."),
 ("courtyard-villa","Courtyard Villa","Independent house · Home interior","living-arch",["living-arch","living-dining","bedroom-chandelier","kitchen-classic","garden","bath-tub"],
  "Arched openings, a light-filled living room and classic shaker kitchen designed around a central courtyard."),
 ("compact-2bhk","Compact Smart 2BHK","2 BHK apartment · Home interior","living-airy",["living-airy","kitchen-lshape","bedroom-timber","wardrobe-shelves","tv-shelves","dining-nook"],
  "Space-saving storage, sliding wardrobes and an L-shaped kitchen that make a compact apartment feel open."),
 ("tech-office","Glass & Timber Tech Office","80-seat office · Office interior","office-loft",["office-loft","conference-glazing","office-glass","coworking","boardroom","office-green"],
  "Glass cabins, an open-plan floor, video-ready meeting rooms and planted breakout zones."),
 ("neighbourhood-cafe","Neighbourhood Cafe","Cafe · Commercial interior","cafe",["cafe","cafe-dining","restaurant","restaurant-loft","pendant-black","chair-floor"],
  "Warm timber, layered pendant lighting and durable finishes for a busy all-day cafe."),
 ("boutique-store","Boutique Fashion Store","Retail store · Commercial interior","retail-store",["retail-store","retail-fashion","glass-facade","lights-placeholder"],
  "Flexible display walls, a glazed shopfront and track lighting that adapts to each season's collection.")]
PROJECTS[5]=(PROJECTS[5][0],PROJECTS[5][1],PROJECTS[5][2],PROJECTS[5][3],["retail-store","retail-fashion","glass-facade","pendant-white","wall-art","exterior-door"],PROJECTS[5][5])

def projects_index():
    pk="projects"
    c=''.join(f'''<li class="pcard"><a href="{R}projects/{s}/">{pic(img, R, "pcard__img", sizes="(min-width:1024px) 50vw, 100vw", slot=f"{pk}.c{i}")}<span class="pcard__b"><span class="eyebrow">{m}</span><span class="pcard__h">{t}</span><span class="link-arrow">View project {icon("arrow")}</span></span></a></li>''' for i,(s,t,m,img,_,_) in enumerate(PROJECTS))
    return banner(pk,"Projects and design concepts.","A selection of home, office and commercial spaces.","living-modern","Portfolio")+f'''<section class="sec" data-section="{pk}.list" data-label="Projects"><div class="wrap">
<p class="note" data-edit="{pk}.note">Showcase concepts shown with licensed photography. Replace them with your completed projects from the admin dashboard.</p><ul class="pcards pcards--2">{c}</ul></div></section>'''+cta_inline(pk)

def project_page(i):
    s,t,m,img,gal,desc=PROJECTS[i]; pk=f"project.{s}"
    g=''.join(tile(x, IMAGES[x][1], R, slot=f"{pk}.g{j}") for j,x in enumerate(gal))
    nxt=PROJECTS[(i+1)%len(PROJECTS)]
    return banner(pk,t,m,img,"Project")+f'''<section class="sec" data-section="{pk}.about" data-label="Project overview"><div class="wrap why">
<div class="prose">{head(pk,"about","The brief","Designed around daily life.")}<p data-edit="{pk}.desc">{desc}</p>
<dl class="facts"><div><dt>Type</dt><dd data-edit="{pk}.type">{m}</dd></div><div><dt>Location</dt><dd data-edit="{pk}.loc"><span data-bind="city">Chennai</span></dd></div><div><dt>Scope</dt><dd data-edit="{pk}.scope">Design, 3D visualisation and turnkey execution</dd></div></dl></div>
<div class="why__media geo-frame">{pic(gal[1], R, "why__img", slot=f"{pk}.feature")}</div></div></section>
<section class="sec sec--soft" data-section="{pk}.gallery" data-label="Gallery"><div class="wrap">{head(pk,"gallery","Gallery","Inside the project.")}<ul class="grid-gal" data-gallery>{g}</ul>
<p class="next-proj"><a class="link-arrow" href="{R}projects/{nxt[0]}/">Next project: {nxt[1]} {icon("arrow")}</a></p></div></section>'''+cta_inline(pk)

# ---------------- Gallery ----------------
GCATS=[("kitchen","Kitchens"),("living","Living"),("bedroom","Bedrooms"),("bathroom","Bathrooms"),("dining","Dining"),("office","Office"),("commercial","Commercial")]
def gallery():
    pk="gallery"
    seen=set(); tiles=[]
    for ck,cn in GCATS:
        for k,(pid,alt,tags) in IMAGES.items():
            if ck in tags and k not in seen:
                seen.add(k); tiles.append(tile(k, alt, R, cat=ck))
    tabs='<button class="chip is-on" data-filter="all" aria-pressed="true">All</button>'+''.join(f'<button class="chip" data-filter="{k}" aria-pressed="false">{n}</button>' for k,n in GCATS)
    return banner(pk,"Gallery","Kitchens, living rooms, bedrooms, offices and commercial spaces.","living-gallery","Inspiration")+f'''<section class="sec" data-section="{pk}.grid" data-label="Gallery grid"><div class="wrap">
<div class="chips" role="group" aria-label="Filter gallery">{tabs}</div><ul class="grid-gal" data-gallery>{"".join(tiles)}</ul></div></section>'''

# ---------------- Contact ----------------
def contact():
    pk="contact"
    return banner(pk,"Let's talk about your space.","Call, WhatsApp, email or visit our studio.","console-plants","Contact us")+f'''
<section class="sec sec--tight" data-section="{pk}.cards" data-label="Contact cards"><div class="wrap ccards">
<a class="ccard" data-link="tel" href="#">{icon("phone")}<span class="ccard__l">Call</span><span data-bind="phone"></span></a>
<a class="ccard" data-link="whatsapp" href="#">{icon("whatsapp")}<span class="ccard__l">WhatsApp</span><span>Chat with us</span></a>
<a class="ccard" data-link="email" href="#">{icon("mail")}<span class="ccard__l">Email</span><span data-bind="email"></span></a>
<a class="ccard" data-link="map" href="#" target="_blank" rel="noopener noreferrer">{icon("pin")}<span class="ccard__l">Visit</span><span data-bind="address"></span></a></div></section>
{contact_block(pk)}
<section class="sec sec--tight" data-section="{pk}.areas" data-label="Service areas"><div class="wrap areas">{head(pk,"areas","Service areas","Where we work.")}<ul class="areas__list" data-areas></ul></div></section>
<section class="mapsec" data-section="{pk}.map" data-label="Google map"><div class="map map--tall" data-map><a class="map__fallback" data-link="map" href="#" target="_blank" rel="noopener noreferrer">{icon("pin")} Open in Google Maps</a></div></section>'''
