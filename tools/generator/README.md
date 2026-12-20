# Page generator
Regenerates all HTML pages, `data/pages.json`, `data/services.json`, `data/image-manifest.json` and `sitemap.xml`.
Edit the content in `services.py`, `home.py`, `pages.py`, `legal.py` (service text, FAQs, projects, policies) and run:

    python tools/generator/build.py

Only needed for structural changes. Day-to-day text and photo edits belong in the admin editor.
