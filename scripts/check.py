"""Static checks for the template. No dependencies, no network: python3 scripts/check.py

For every HTML page in the repo root:
  - every local link, script, stylesheet, image and CSS url() resolves to a file (and #anchors exist)
  - nothing is loaded from another origin (HTML, CSS and JS are scanned for absolute URLs)
  - a Content-Security-Policy meta tag is present, and there are no inline scripts, inline handlers or inline styles
  - every <img> has alt, width and height
  - exactly one h1 and no skipped heading levels
Also: the content file exists, _headers carries the same policy, no secret-looking values, first-load weight is under budget.
"""
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUDGET = 300 * 1024  # bytes a first visit to index.html may transfer (uncompressed)
EXTERNAL = re.compile(r"""(?:https?:)?//[a-z0-9.-]+\.[a-z]{2,}""", re.I)
ALLOWED_URLS = ("http://www.w3.org",)  # XML namespaces, never fetched
SKIP_SCHEMES = re.compile(r"^(mailto:|tel:|data:|#)")
bad = []


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.ids, self.anchors, self.headings = [], set(), [], []
        self.csp, self.problems, self.loads = None, [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.add(a["id"])
        if re.fullmatch(r"h[1-6]", tag):
            self.headings.append(int(tag[1]))
        if tag == "meta" and (a.get("http-equiv") or "").lower() == "content-security-policy":
            self.csp = a.get("content") or ""
        if tag == "script" and not a.get("src"):
            self.problems.append("inline <script>")
        if tag == "style":
            self.problems.append("inline <style>")
        for k in a:
            if k.startswith("on"):
                self.problems.append("inline handler %s on <%s>" % (k, tag))
            if k == "style":
                self.problems.append("inline style attribute on <%s>" % tag)
        if tag == "img":
            for need in ("alt", "width", "height"):
                if need not in a:
                    self.problems.append("<img src=%s> has no %s" % (a.get("src"), need))
        for k in ("href", "src", "poster", "action"):
            v = a.get(k)
            if not v:
                continue
            if EXTERNAL.match(v):
                self.problems.append("external URL %s" % v)
            elif v.startswith("#"):
                self.anchors.append(v[1:])
            elif not SKIP_SCHEMES.match(v):
                self.refs.append(v)
                # what the browser downloads on first load: styles, scripts, preloads, eager images
                if tag in ("script", "img") or (tag == "link" and (a.get("rel") or "") in ("stylesheet", "preload", "modulepreload")):
                    self.loads.append(v.split("#")[0].split("?")[0])
        if tag == "meta" and (a.get("property") or "") == "og:image":
            self.refs.append(a.get("content") or "")


def local(base_dir, ref):
    ref = ref.split("#")[0].split("?")[0]
    path = os.path.normpath(os.path.join(base_dir, ref))
    if ref.endswith("/"):
        path = os.path.join(path, "index.html")
    return path


def js_imports(path, seen):
    """Follow static imports so the weight budget counts every module the page pulls in."""
    if path in seen or not os.path.exists(path):
        return
    seen.add(path)
    for m in re.finditer(r"""(?:import|from)\s*["'](\.{1,2}/[^"']+)["']""", read(path)):
        target = local(os.path.dirname(path), m.group(1))
        if not os.path.exists(target):
            bad.append("%s: import %s does not exist" % (os.path.relpath(path, ROOT), m.group(1)))
        js_imports(target, seen)


def css_urls(path, seen):
    seen.add(path)
    for m in re.finditer(r"""url\(\s*["']?([^"')]+)["']?\s*\)""", read(path)):
        u = m.group(1)
        if u.startswith("data:"):
            continue
        target = local(os.path.dirname(path), u)
        if not os.path.exists(target):
            bad.append("%s: url(%s) does not exist" % (os.path.relpath(path, ROOT), u))
        else:
            seen.add(target)


pages = sorted(n for n in os.listdir(ROOT) if n.endswith(".html"))
if "index.html" not in pages:
    bad.append("index.html is missing")
policies = set()
for name in pages:
    p = Page()
    p.feed(read(os.path.join(ROOT, name)))
    for msg in p.problems:
        bad.append("%s: %s" % (name, msg))
    if p.csp is None:
        bad.append("%s: no Content-Security-Policy meta tag" % name)
    else:
        policies.add(p.csp)
        if "unsafe-inline" in p.csp or "unsafe-eval" in p.csp:
            bad.append("%s: the policy allows unsafe-inline or unsafe-eval" % name)
    if p.headings.count(1) != 1:
        bad.append("%s: %d h1 elements (want 1)" % (name, p.headings.count(1)))
    for prev, cur in zip(p.headings, p.headings[1:]):
        if cur > prev + 1:
            bad.append("%s: heading level jumps from h%d to h%d" % (name, prev, cur))
    for ref in p.refs:
        if not os.path.exists(local(ROOT, ref)):
            bad.append("%s: missing %s" % (name, ref))
    for anchor in p.anchors:
        if anchor and anchor not in p.ids:
            bad.append("%s: link to #%s but nothing has that id" % (name, anchor))
    # first-load weight: the page, its styles (and their url() files), scripts and their imports
    files = {os.path.join(ROOT, name)}
    for ref in p.loads:
        path = local(ROOT, ref)
        if path.endswith(".css") and os.path.exists(path):
            css_urls(path, files)
        elif path.endswith(".js"):
            js_imports(path, files)
        elif os.path.exists(path):
            files.add(path)
    weight = sum(os.path.getsize(f) for f in files if os.path.exists(f))
    print("%s: first load %d files, %.1f KB" % (name, len(files), weight / 1024))
    if weight > BUDGET:
        bad.append("%s: first load is %.0f KB, over the %d KB budget" % (name, weight / 1024, BUDGET // 1024))

if not os.path.exists(os.path.join(ROOT, "content.js")):
    bad.append("content.js is missing")

headers = os.path.join(ROOT, "_headers")
if not os.path.exists(headers):
    bad.append("_headers is missing")
else:
    h = read(headers)
    for policy in policies:
        if policy not in h:
            bad.append("_headers does not carry the same Content-Security-Policy as the HTML pages")
    for need in ("X-Content-Type-Options: nosniff", "Referrer-Policy:", "Permissions-Policy:", "X-Frame-Options: DENY"):
        if need not in h:
            bad.append("_headers: missing %s" % need)

for d, dirs, names in os.walk(ROOT):
    dirs[:] = [x for x in dirs if not x.startswith(".") and x not in ("node_modules", "docs")]
    for n in names:
        if not n.endswith((".html", ".js", ".mjs", ".css", ".json", ".svg")):
            continue
        path = os.path.join(d, n)
        text = read(path)
        rel = os.path.relpath(path, ROOT)
        if re.search(r"(sk-|sk_live_|pk_live_|rk_live_)[A-Za-z0-9]{16,}", text):
            bad.append("%s: secret-looking value" % rel)
        if rel.startswith("scripts"):
            continue
        for m in EXTERNAL.finditer(text):
            if not m.group(0).startswith(ALLOWED_URLS):
                bad.append("%s: external URL %s" % (rel, m.group(0)))

print("\n".join(bad) if bad else "ok")
sys.exit(1 if bad else 0)
