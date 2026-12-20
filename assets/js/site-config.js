/* =========================================================
   CENTRAL CONFIGURATION
   Default business details, theme and protection settings.
   Each customer (tenant) overrides these through:
     data/tenants/<slug>.json      (generated from the Excel sheet)
     data/overrides/<slug>.json    (published from the admin dashboard)
   Open a customer's demo with:  https://<you>.github.io/<repo>/?c=<slug>
   ========================================================= */
window.SITE_CONFIG = {
  siteUrl: "https://harishprasun.github.io/interior-demo8/",   // used for canonical + Open Graph URLs
  defaultTenant: "",                                                  // slug loaded when no ?c= is given ("" = use the values below)

  business: {
    businessName: "Aakar Interiors",
    tagline: "Spaces shaped around the way you live.",
    shortTag: "Interiors · Spaces · Craft",
    photographer: "",                      // optional credit line for your own photography
    phone: "+91 00000 00000",              // PLACEHOLDER – replace with the real number
    whatsapp: "910000000000",              // digits only, with country code, no + or spaces
    email: "hello@example.com",            // PLACEHOLDER
    address: "Add your studio address, Chennai, Tamil Nadu 600000",
    city: "Chennai",
    state: "Tamil Nadu",
    hours: "Mon – Sat, 10:00 AM – 7:00 PM",
    areasServed: ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Vellore"],
    mapQuery: "Chennai, Tamil Nadu",       // text Google Maps should search for (address or business name)
    mapsUrl: "",                           // optional: your Google Maps share link
    social: { facebook: "", instagram: "", youtube: "", pinterest: "" },
    whatsappMessage: "Hello! I found your website and would like to discuss an interior project."
  },

  media: {
    heroVideo: { m: "", t: "", d: "" },    // optional silent loop (mp4) per device; empty = photo hero
    showreelYoutube: "",                   // 11-character YouTube video id for the Signature Showreel
    testimonialYoutube: ""                 // optional video testimonial (YouTube id)
  },

  theme: {
    preset: "brass-ink",
    colors: {},                            // any of: bg, surface, soft, ink, muted, deep, deep2, accent, accentInk, accentText
    fonts: { display: "Marcellus", body: "Jost" }
  },

  // Owner controls (from the Excel sheet): which menu items and sections customers see
  menu: { visible: [] },                   // [] = everything. e.g. ["home","about","home-interior/modular-kitchen-design","projects","contact"]
  sections: { hidden: [] },                // e.g. ["home.pricing","global.topbar"]

  form: {
    endpoint: "",                          // optional free form service (Formspree / Web3Forms) – see README
    accessKey: ""                          // Web3Forms access key if you use Web3Forms
  },

  quota: { images: 200, videos: 30, storageMB: 1024 },

  protection: {
    enabled: true,
    // Hosts allowed to render the site. A copy saved by mirroring software or re-hosted elsewhere will not render.
    // "*.github.io" allows any GitHub Pages host – replace it with your exact host, e.g. "harish.github.io".
    allowedHosts: ["harishprasun.github.io", "localhost", "127.0.0.1"],
    allowFileOpen: false,                  // true lets you double-click index.html locally (turn off before publishing)
    blockContextMenu: true,
    blockShortcuts: true
  },

  publish: {
    mode: "github",                        // "github" (customer enters a GitHub token) or "worker" (Cloudflare Worker – see /backend)
    repo: "harishprasun/interior-demo8",
    branch: "main",
    workerUrl: ""
  }
};

window.THEME_PRESETS = {
  "brass-ink":   { bg:"#F5F0E8", surface:"#FFFDF9", soft:"#EDE5D8", ink:"#1C2321", muted:"#58605B", deep:"#1F302B", deep2:"#2A4039", accent:"#C9A46A", accentInk:"#1C2321", accentText:"#7A5A2B" },
  "terracotta":  { bg:"#F7F1EC", surface:"#FFFCFA", soft:"#EFE3DA", ink:"#2A1F1A", muted:"#6A5A52", deep:"#3B2620", deep2:"#523329", accent:"#D08A5F", accentInk:"#2A1F1A", accentText:"#8A4A26" },
  "sage-stone":  { bg:"#F2F3EE", surface:"#FCFDFA", soft:"#E3E7DD", ink:"#1E241F", muted:"#596158", deep:"#38493D", deep2:"#46594B", accent:"#B9C39A", accentInk:"#1E241F", accentText:"#4E6040" },
  "midnight":    { bg:"#F1F2F5", surface:"#FFFFFF", soft:"#E2E5EC", ink:"#14171F", muted:"#545B69", deep:"#141A2B", deep2:"#1F2840", accent:"#D4B26A", accentInk:"#14171F", accentText:"#7D6020" },
  "ivory-rose":  { bg:"#FAF5F3", surface:"#FFFFFF", soft:"#F1E4E0", ink:"#2B2023", muted:"#6B5B60", deep:"#4A2E35", deep2:"#5E3B44", accent:"#D9A6A0", accentInk:"#2B2023", accentText:"#8E4F49" }
};

// Font pairs customers can pick. Bundled fonts load locally; others come from Google Fonts.
window.FONT_CHOICES = {
  display: ["Marcellus", "Cormorant Garamond", "Playfair Display", "DM Serif Display", "Cinzel", "Italiana", "Poppins"],
  body: ["Jost", "Manrope", "Inter", "DM Sans", "Montserrat", "Lato", "Poppins"],
  bundled: ["Marcellus", "Jost"]
};
