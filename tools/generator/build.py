import os, json, shutil, sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from layout import page, BRAND, nav_model, pic
from icons import icon
import home, pages, legal
from blocks import banner
from services import HOME, TECH, SECTORS
from catalog import IMAGES
OUT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
REG=[]  # (path, title, desc, key, label, group)
def w(path, title, desc, body, active="", crumbs=None, schemas=(), key="", label="", group="Main", noindex=False, insitemap=True):
    d=os.path.join(OUT,path); os.makedirs(d,exist_ok=True)
    with open(os.path.join(d,'index.html') if not path.endswith('.html') else os.path.join(OUT,path),'w') as f:
        f.write(page(path if not path.endswith('.html') else '', title, desc, body, active, crumbs, schemas, key, noindex))
    if insitemap: REG.append((path,title,desc,key,label or title,group))

LB={"@context":"https://schema.org","@type":["LocalBusiness","ProfessionalService"],"@id":"#business","name":BRAND,
    "description":"Interior design and turnkey execution for homes, offices and commercial spaces.",
    "image":"https://harishprasun.github.io/interior-demo8/assets/images/og-image.jpg","url":"https://harishprasun.github.io/interior-demo8/",
    "telephone":"+91-00000-00000","priceRange":"₹₹","address":{"@type":"PostalAddress","streetAddress":"Add your street address","addressLocality":"Chennai","addressRegion":"Tamil Nadu","postalCode":"600000","addressCountry":"IN"},
    "areaServed":[{"@type":"City","name":c} for c in ["Chennai","Coimbatore","Madurai","Tiruchirappalli","Salem","Vellore"]],
    "openingHours":"Mo-Sa 10:00-19:00","sameAs":[]}

w('', BRAND, "Interior designers in Chennai for modular kitchens, wardrobes, living rooms, offices and commercial spaces. Design, 3D visualisation and turnkey execution.",
  home.home_body(), "home", None, [LB, pages.faq_ld(home.FAQ_HOME[:5])], "home", "Home")
w('about/', "About Us", "About our interior design studio: how we plan, design and deliver homes, offices and commercial interiors in Tamil Nadu.", pages.about(), "about", [("About Us","about/")], key="about")
w('team/', "Our Team", "Meet the designers, project managers and site supervisors who plan and deliver your interiors.", pages.team(), "about/team", [("About Us","about/"),("Our Team","team/")], key="about/team")
w('process/', "Our Process", "Our six-step interior design process: consultation, planning, 3D design, estimate, production and handover.", pages.process(), "about/process", [("About Us","about/"),("Our Process","process/")], key="about/process")
w('testimonials/', "Testimonials", "Client reviews and video testimonials for our home, office and commercial interior projects.", pages.testimonials(), "about/testimonials", [("About Us","about/"),("Testimonials","testimonials/")], key="about/testimonials")
w('pricing/', "Pricing & Packages", "Indicative starting prices for 1 BHK, 2 BHK and 3 BHK interior packages, with what each package includes.", pages.pricing(), "about/pricing", [("About Us","about/"),("Pricing","pricing/")], key="about/pricing")
w('faq/', "Frequently Asked Questions", "Answers about interior project timelines, materials, 3D design, quotes and payments.", pages.faq(), "about/faq", [("About Us","about/"),("FAQ","faq/")], [pages.faq_ld(pages.FAQ_MORE)], key="about/faq")
w('blog/', "Blog", "Practical guides on modular kitchens, wardrobes, false ceilings and interior planning.", pages.blog_index(), "about/blog", [("Blog","blog/")], key="about/blog")
for i,(s,t,img,paras) in enumerate(pages.POSTS):
    art={"@context":"https://schema.org","@type":"Article","headline":t,"author":{"@type":"Organization","name":BRAND},"image":f"https://harishprasun.github.io/interior-demo8/assets/images/photos/{img}-d.webp"}
    w(f'blog/{s}/', t, paras[0][:150], pages.blog_post(i), "about/blog", [("Blog","blog/"),(t,f"blog/{s}/")], [art], key=f"blog/{s}", group="Blog")
w('services/', "Interior Services", "All our home, office and commercial interior services in one place, from modular kitchens to HVAC, CCTV and glazing.", pages.services_index(), "", [("Services","services/")], key="services", group="Services")
for gk,gname in [("home-interior","Home Interior"),("office-interior","Office Interior"),("commercial-interior","Commercial Interior")]:
    w(f'services/{gk}/', f"{gname} Services", f"{gname} design and execution services in Chennai and across Tamil Nadu.", pages.sector_page(gk), gk, [("Services","services/"),(gname,f"services/{gk}/")], key=gk, group=gname)
    items = HOME if gk=="home-interior" else TECH
    for it in items:
        s,n=it[0],it[1]
        ctx = "" if gk=="home-interior" else (" for offices" if gk=="office-interior" else " for commercial spaces")
        desc = (it[4].replace("{s}", "office" if gk=="office-interior" else "commercial space")).split(". ")[0][:150]
        svc={"@context":"https://schema.org","@type":"Service","name":f"{n}{ctx}","serviceType":n,"provider":{"@id":"#business"},"areaServed":"Tamil Nadu"}
        w(f'services/{gk}/{s}/', f"{n}{ctx.title() if ctx else ''} | {gname}" if ctx else n, desc+".", pages.service_page(gk,it), f"{gk}/{s}",
          [("Services","services/"),(gname,f"services/{gk}/"),(n,f"services/{gk}/{s}/")], [svc], key=f"{gk}/{s}", group=gname)
w('projects/', "Projects", "Home, office and commercial interior projects and design concepts.", pages.projects_index(), "projects", [("Projects","projects/")], key="projects", group="Projects")
for i,p in enumerate(pages.PROJECTS):
    w(f'projects/{p[0]}/', p[1], p[5][:155], pages.project_page(i), "projects", [("Projects","projects/"),(p[1],f"projects/{p[0]}/")], key=f"projects/{p[0]}", group="Projects")
w('gallery/', "Gallery", "Interior design gallery: kitchens, living rooms, bedrooms, bathrooms, offices and commercial spaces.", pages.gallery(), "gallery", [("Gallery","gallery/")], key="gallery")
w('contact/', "Contact Us", "Call, WhatsApp, email or visit our interior design studio. Book a site visit and get a quote.", pages.contact(), "contact", [("Contact","contact/")], [LB], key="contact")
for slug,t,sub,img,secs,k in [("privacy-policy","Privacy Policy","How we handle your personal data.","office-desk",legal.PRIVACY,"contact/privacy-policy"),
    ("terms-and-conditions","Terms & Conditions","Terms for using this website.","plans",legal.TERMS,"contact/terms-and-conditions"),
    ("cookie-policy","Cookie Policy","How this website uses cookies and storage.","decor-corner",legal.COOKIES,"cookie-policy"),
    ("disclaimer","Disclaimer","Important information about website content.","living-calm",legal.DISCLAIMER,"disclaimer"),
    ("refund-and-return-policy","Refund & Return Policy","Refunds, cancellations, defects and returns.","wardrobe-shelves",legal.REFUND,"refund-and-return-policy")]:
    w(f'{slug}/', t, f"{t} of our interior design business: {sub[0].lower()+sub[1:]}", legal.legal(slug.replace('-','_'), t.replace('&','&amp;'), sub, img, secs), k, [(t.replace('&','&amp;'),f"{slug}/")], key=k, group="Legal")
# image credits
rows=''.join(f'<tr><td>{a}</td><td><a href="https://unsplash.com/photos/{pid}" rel="noopener noreferrer" target="_blank">Unsplash photo {pid.split("-")[0]}</a></td></tr>' for k,(pid,a,t) in IMAGES.items())
w('image-credits/', "Image Credits", "Credits and licences for photography used on this website.",
  banner("credits","Image credits","Photography used under the Unsplash License.","living-shelves","Legal")+f'<section class="sec" data-section="credits.list" data-label="Credits"><div class="wrap wrap--narrow prose"><p>All photographs are used under the <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer">Unsplash License</a> and are stored on this website. Thank you to the photographers.</p><div class="tablewrap"><table class="table"><thead><tr><th>Image</th><th>Source</th></tr></thead><tbody>{rows}</tbody></table></div></div></section>',
  "", [("Image credits","image-credits/")], key="image-credits", group="Legal")

# sitemap page (generated last, after REG has everything else)
groups={}
for p,t,d,k,l,g in REG: groups.setdefault(g,[]).append((p,l))
groups.setdefault("Legal",[]).append(("sitemap/","Sitemap"))
html_=''.join(f'<div class="smap__g"><h2>{g}</h2><ul>'+''.join(f'<li><a href="{{{{ROOT}}}}{p}">{l.replace("&","&amp;") if "&amp;" not in l else l}</a></li>' for p,l in items)+'</ul></div>' for g,items in groups.items())
w('sitemap/', "Sitemap", "A complete list of pages on this website.", banner("sitemap","Sitemap","Every page on this website.","living-open","Legal")+f'<section class="sec" data-section="sitemap.list" data-label="Pages"><div class="wrap smap">{html_}</div></section>', "contact/sitemap", [("Sitemap","sitemap/")], key="contact/sitemap", group="Legal")

# 404
d404 = page('', "Page not found", "The page you are looking for could not be found.",
  f'<section class="nf geo-bg"><div class="wrap nf__in"><p class="nf__n">404</p><h1 class="split">This room does not exist.</h1><p>The page may have moved. Try the homepage or our services.</p><div class="btnrow"><a class="btn btn--brass" href="{{{{ROOT}}}}">Go to homepage</a><a class="btn btn--ghost-light" href="{{{{ROOT}}}}services/">View services</a></div></div></section>', noindex=True, page_key="404")
open(os.path.join(OUT,'404.html'),'w').write(d404)

# data files
os.makedirs(f'{OUT}/data',exist_ok=True)
pages_list=[{"path":p,"title":t,"key":k,"group":g} for p,t,d,k,l,g in REG]
json.dump(pages_list, open(f'{OUT}/data/pages.json','w'), indent=1, ensure_ascii=False)
svc={"home-interior":[{"slug":x[0],"name":x[1],"icon":x[2],"images":x[3],"intro":x[4],"includes":x[5],"materials":x[6],"idealFor":x[7],"url":f"services/home-interior/{x[0]}/"} for x in HOME]}
for sk,(sn,_,word,_,_,ideal) in SECTORS.items():
    svc[sk]=[{"slug":x[0],"name":x[1],"icon":x[2],"images":x[3],"intro":x[4].replace("{s}",word),"includes":x[5],"materials":x[6],"idealFor":ideal,"url":f"services/{sk}/{x[0]}/"} for x in TECH]
json.dump(svc, open(f'{OUT}/data/services.json','w'), indent=1, ensure_ascii=False)
man={"source":"Unsplash (https://unsplash.com/license), downloaded and stored locally","variants":{"m":"720x900 (4:5) mobile","t":"1024x768 (4:3) tablet","d":"1600x900 (16:9) laptop/desktop"},
     "images":{k:{"unsplashId":pid,"sourceUrl":f"https://images.unsplash.com/photo-{pid}","alt":a,"tags":t,"files":{v:f"assets/images/photos/{k}-{v}.webp" for v in "mtd"}} for k,(pid,a,t) in IMAGES.items()},
     "serviceMap":{x["url"]:x["images"] for g in svc.values() for x in g},
     "closestMatchNotes":{"pooja shelves":"No dedicated pooja-unit photographs in the licensed set; consoles and niches (console-brass, console-mirror, console-plants) are used as closest match.",
        "fire-and-safety":"Uses ceiling services and site safety images as closest match.","outdoor-utility-area-space-planning":"Uses garden and exterior photos as closest match.",
        "havc-works":"Uses office ceiling-cassette and exposed-duct photos."}}
json.dump(man, open(f'{OUT}/data/image-manifest.json','w'), indent=1, ensure_ascii=False)
# sitemap.xml
base="https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPO/"
xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{base}{p}</loc><lastmod>2026-12-20</lastmod></url>\n' for p,*_ in REG)+'</urlset>\n'
open(f'{OUT}/sitemap.xml','w').write(xml)
print(len(REG)+1,"pages")
