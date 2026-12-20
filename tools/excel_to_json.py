#!/usr/bin/env python3
"""
Convert the customer Excel sheet into per-customer JSON files.

    pip install openpyxl
    python tools/excel_to_json.py owner-private/tenants.xlsx

Writes data/tenants/<slug>.json for every row of the "Tenants" sheet.
Passwords are stored only as salted PBKDF2-SHA256 hashes, never as text.
Keep the .xlsx file OUT of your public GitHub repository (see .gitignore).
(The same conversion is available in the browser: open /owner/ on your site.)
"""
import sys, os, re, json, hashlib, secrets
from openpyxl import load_workbook

ITER = 100000
SLUG = re.compile(r"^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])$")
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "data", "tenants")

def lst(v): return [x.strip() for x in str(v or "").replace("\n", ",").split(",") if x.strip()]
def num(v, d):
    try: return int(float(v))
    except (TypeError, ValueError): return d

def row_to_tenant(r):
    slug = str(r.get("slug") or "").strip().lower()
    if not SLUG.match(slug): raise ValueError(f"invalid slug '{slug}' (use a-z, 0-9 and hyphens, 3-48 chars)")
    t = {"slug": slug,
         "business": {"businessName": r.get("business_name") or "", "tagline": r.get("tagline") or "", "shortTag": r.get("short_tag") or "",
                      "phone": str(r.get("phone") or ""), "whatsapp": re.sub(r"\D", "", str(r.get("whatsapp") or "")), "email": r.get("email") or "",
                      "address": r.get("address") or "", "city": r.get("city") or "", "state": r.get("state") or "Tamil Nadu", "hours": r.get("hours") or "",
                      "areasServed": lst(r.get("areas_served")), "mapQuery": r.get("map_query") or r.get("address") or "", "mapsUrl": r.get("maps_url") or "",
                      "social": {k: (r.get(k) or "") for k in ("facebook", "instagram", "youtube", "pinterest")}},
         "theme": {"preset": r.get("theme_preset") or "brass-ink", "fonts": {"display": r.get("font_display") or "Marcellus", "body": r.get("font_body") or "Jost"}},
         "menu": {"visible": lst(r.get("visible_menu"))},
         "sections": {"hidden": lst(r.get("hidden_sections"))},
         "media": {"showreelYoutube": r.get("showreel_youtube") or ""},
         "quota": {"images": num(r.get("images_quota"), 200), "videos": num(r.get("videos_quota"), 30), "storageMB": num(r.get("storage_mb"), 1024)},
         "form": {"endpoint": r.get("form_endpoint") or ""},
         "publish": {k: v for k, v in {"mode": r.get("publish_mode") or "", "repo": r.get("publish_repo") or "", "branch": r.get("publish_branch") or "", "workerUrl": r.get("worker_url") or ""}.items() if v}}
    if r.get("accent_color"):
        if not re.match(r"^#[0-9a-fA-F]{6}$", str(r["accent_color"])): raise ValueError("accent_color must look like #C9A46A")
        t["theme"]["colors"] = {"accent": r["accent_color"]}
    pw = str(r.get("admin_password") or "")
    if len(pw) < 8: raise ValueError("admin_password must be at least 8 characters")
    salt = secrets.token_bytes(16)
    t["admin"] = {"salt": salt.hex(), "iter": ITER, "hash": hashlib.pbkdf2_hmac("sha256", pw.encode(), salt, ITER).hex()}
    return t

def main(path):
    ws = load_workbook(path, data_only=True)["Tenants"]
    rows = list(ws.iter_rows(values_only=True))
    head = [str(h or "").strip().lower() for h in rows[0]]
    os.makedirs(OUT, exist_ok=True); n = 0
    for i, vals in enumerate(rows[1:], start=2):
        r = dict(zip(head, vals))
        if not r.get("slug"): continue
        try: t = row_to_tenant(r)
        except ValueError as e: print(f"Row {i}: skipped – {e}"); continue
        with open(os.path.join(OUT, t["slug"] + ".json"), "w", encoding="utf-8") as f: json.dump(t, f, ensure_ascii=False, indent=1)
        ov = os.path.join(OUT, "..", "overrides", t["slug"] + ".json")
        if not os.path.exists(ov):  # empty overrides file so the site never requests a missing file
            os.makedirs(os.path.dirname(ov), exist_ok=True); open(ov, "w").write("{}\n")
        n += 1; print(f"Row {i}: {t['slug']} → data/tenants/{t['slug']}.json")
    print(f"Done: {n} customer file(s).")

if __name__ == "__main__":
    if len(sys.argv) != 2: print(__doc__); sys.exit(1)
    main(sys.argv[1])
