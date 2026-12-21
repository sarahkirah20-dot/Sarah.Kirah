"""Pull the live content from the Hostinger site: state.json, the images it uses, and the site's code files.
If Hostinger can't be reached, nothing here changes and the GitHub copy keeps its last good version."""
import json, os, re, sys, urllib.request, urllib.parse
SRC = os.environ["SRC"].rstrip("/")
def get(path, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(f"{SRC}/{path}", headers={"User-Agent": "Mozilla/5.0 (compatible; KirahSync/1.0; +https://github.com/sarahkirah20-dot/Sarah.Kirah)"}), timeout=25) as r:
                if r.status == 200: return r.read()
        except Exception as e: err = e
    raise RuntimeError(f"{path}: {err}")
try:
    raw = get("api.php?a=state"); state = json.loads(raw)
    assert state.get("site") and state.get("projects"), "empty state"
except Exception as e:
    print("Hostinger did not answer, keeping the last copy:", e); sys.exit(0)
# code files: follow whatever is live on Hostinger (host.js stays the GitHub version)
for f in ["index.html", "app.js", "admin.js", "arena.js", "kirah.js", "holo.js", "fog.js", "sound.js", "data.js", "style.css", "credits.txt"]:
    try:
        b = get(f)
        if f == "index.html" and b"<html" not in b.lower()[:2000]: continue
        if f == "index.html":  # drop the banner that Hostinger's free plan adds to every page
            b = re.sub(rb"<hst-trial-banner>.*?</hst-trial-banner>", b"", b, flags=re.S)
        open(f, "wb").write(b)
    except Exception as e: print("skip", f, e)
for d in ["sound/film.mp3", "sound/theme.mp3"]:
    if not os.path.exists(d):
        try: open(d, "wb").write(get(d))
        except Exception as e: print("skip", d, e)
# images and files the content points to
used = sorted(set(re.findall(r'uploads/[^"\\\s?#]+', raw.decode("utf-8"))))
ok = 0
for u in used:
    name = urllib.parse.unquote(u[len("uploads/"):])
    if "/" in name or name.startswith("."): continue
    p = os.path.join("uploads", name)
    if os.path.exists(p): ok += 1; continue
    try: open(p, "wb").write(get("uploads/" + urllib.parse.quote(name))); ok += 1; print("new", name)
    except Exception as e: print("missing", name, e)
# drop images the site no longer uses
keep = {urllib.parse.unquote(u[len("uploads/"):]) for u in used}
for n in os.listdir("uploads"):
    if n != ".keep" and n not in keep: os.remove(os.path.join("uploads", n)); print("removed", n)
open("state.json", "w", encoding="utf-8").write(json.dumps(state, ensure_ascii=False, separators=(",", ":")))
print(f"done: {ok} of {len(used)} files")
