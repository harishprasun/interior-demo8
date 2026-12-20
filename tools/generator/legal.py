from blocks import banner
B='<span data-bind="businessName">Aakar Interiors</span>'
def legal(pk, title, sub, img, sections):
    body=''
    for i,(h,ps) in enumerate(sections):
        body+=f'<h2 data-edit="{pk}.h{i}">{h}</h2>'+''.join(f'<p data-edit="{pk}.p{i}_{j}">{p}</p>' for j,p in enumerate(ps))
    return banner(pk,title,sub,img,"Legal")+f'''<section class="sec" data-section="{pk}.body" data-label="Policy text"><div class="wrap wrap--narrow prose prose--article">
<p class="note">Last updated: <span data-edit="{pk}.updated">20 December 2026</span>. This is a general template. Please have it reviewed by a legal professional before relying on it.</p>{body}</div></section>'''

PRIVACY=[("Who we are",[f"This website is operated by {B}, an interior design business in <span data-bind=\"state\">Tamil Nadu</span>, India. This policy explains how we handle personal data in line with the Digital Personal Data Protection Act, 2023 and other applicable Indian law."]),
 ("What we collect",["This website does not store form submissions on our servers. When you use the enquiry form, your details are placed into a WhatsApp message that you choose to send. If you call, email or message us, we receive the details you share, such as your name, phone number, location and project information."]),
 ("How we use it",["We use your details only to respond to your enquiry, arrange site visits, prepare quotes and deliver the project you engage us for. We do not sell your personal data."]),
 ("Third-party services",["Pages may embed Google Maps and YouTube. These services may set their own cookies and process data under their own privacy policies. Clicking WhatsApp links opens WhatsApp, which is governed by its own terms."]),
 ("Retention and your rights",["We keep enquiry information only as long as needed for the purpose it was shared, or as required by law. You may ask us to access, correct or erase your personal data by contacting us using the details below."]),
 ("Contact",["For privacy questions, email <a data-link=\"email\" href=\"#\"><span data-bind=\"email\"></span></a> or call <a data-link=\"tel\" href=\"#\"><span data-bind=\"phone\"></span></a>."])]
TERMS=[("Acceptance",[f"By using this website you agree to these terms. If you do not agree, please do not use the website. Project work is governed by the separate written agreement signed with {B}."]),
 ("Website content",["Content, layouts, text, graphics and photography on this website are protected by copyright and other laws. You may not copy, mirror, scrape, reproduce or redistribute any part of the website without written permission. Photography is used under the licences listed on the Image Credits page."]),
 ("Quotes and pricing",["Prices shown are indicative starting points only. A binding quote is issued after a site visit and design discussion, and becomes effective only when accepted in writing."]),
 ("Project agreements",["Scope, timelines, payment milestones, warranties and responsibilities for each project are set out in a written agreement. In case of conflict, the signed agreement prevails over this website."]),
 ("Limitation of liability",["The website is provided on an as-is basis. We are not liable for indirect losses arising from use of the website or reliance on its general information."]),
 ("Governing law",["These terms are governed by the laws of India. Courts in <span data-bind=\"city\">Chennai</span>, Tamil Nadu shall have exclusive jurisdiction."])]
COOKIES=[("What cookies are",["Cookies and similar technologies (such as local storage) are small pieces of data stored by your browser."]),
 ("How this website uses them",["This website does not use advertising or analytics cookies by default. It uses your browser's session storage to remember which business profile you are viewing while you move between pages."]),
 ("Third-party cookies",["Embedded Google Maps and YouTube videos may set cookies when they load or when you play a video. YouTube videos are embedded in privacy-enhanced mode and load only after you press play."]),
 ("Managing cookies",["You can clear or block cookies in your browser settings. Blocking them will not stop the main website from working."])]
DISCLAIMER=[("General information",["Content on this website is for general information only and does not constitute professional, structural or engineering advice for your specific property."]),
 ("Images",["Photographs on this website may include licensed stock photography and design concepts used for illustration. They may not represent completed projects of this business unless stated."]),
 ("Prices and timelines",["Any prices, timelines or specifications are indicative and subject to site conditions, material availability and the final signed agreement."]),
 ("External links",["Links to third-party websites are provided for convenience. We are not responsible for their content or policies."])]
REFUND=[("Design fees",["Design and consultation fees cover time already spent on site visits, drawings and 3D views. Once design work has started, these fees are generally non-refundable unless your agreement states otherwise."]),
 ("Advance payments",["Advances paid for materials and factory production are used to order materials specific to your project. If you cancel after materials are ordered, refunds are limited to the amount not yet committed to suppliers, as set out in your agreement."]),
 ("Defects and replacements",["If any item supplied by us has a manufacturing or installation defect within the warranty period, we will repair or replace it. Damage caused by misuse, water leakage from external sources or unauthorised modification is not covered."]),
 ("Returns",["Custom-made modular furniture and items made to your measurements cannot be returned. Standard catalogue items may be returned only where the supplier allows it, and in unused condition."]),
 ("How to raise a request",["Contact us with your project name, photos and a short description. We aim to respond within 3 working days and resolve accepted requests within the timeline agreed with you."])]
