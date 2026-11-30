#!/usr/bin/env python3
"""Manage the theorem database (Python standard library only).

  serve                               preview at http://localhost:8000
  list                                count theorems per category
  check [--links]                     validate files; --links also checks Wikipedia
  add CATEGORY TITLE SUMMARY [--name NAME]
  remove TITLE
  add-category ID NAME
"""
import argparse, functools, http.server, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "src"
CONFIG = SITE / "data" / "config.json"

def path(cid): return SITE / "data" / "theorems" / f"{cid}.json"
def read(p): return json.loads(p.read_text(encoding="utf-8"))
def write(p, data): p.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

def problems(config, db):
    out, titles, names = [], {}, {}
    ids = [c["id"] for c in config["categories"]]
    if len(set(ids)) != len(ids): out.append("config.json: duplicate category id")
    for f in path("x").parent.glob("*.json"):
        if f.stem not in ids: out.append(f"{f.name}: not listed in config.json")
    for cid, rows in db.items():
        for i, t in enumerate(rows, 1):
            at = f"{cid}.json entry {i}"
            if not isinstance(t, dict): out.append(f"{at}: must be an object"); continue
            for key in ("title", "summary"):
                if not isinstance(t.get(key), str) or not t[key].strip(): out.append(f"{at}: missing {key}")
            for key in t.keys() - {"title", "summary", "name"}: out.append(f"{at}: unknown field {key!r}")
            for seen, value in ((titles, t.get("title")), (names, t.get("name") or t.get("title"))):
                if isinstance(value, str):
                    if value in seen: out.append(f"{at}: {value!r} duplicates {seen[value]}")
                    seen.setdefault(value, at)
    return out

def check_links(titles):
    bad = []
    for i in range(0, len(titles), 40):
        if i: time.sleep(12)  # stay under Wikipedia's rate limit
        q = urllib.parse.urlencode(dict(action="query", titles="|".join(titles[i:i+40]), redirects=1,
            prop="pageprops", ppprop="disambiguation", format="json", formatversion=2))
        req = urllib.request.Request("https://en.wikipedia.org/w/api.php?" + q, headers={"User-Agent": "theorem-link-check/1.0"})
        with urllib.request.urlopen(req, timeout=30) as r: pages = json.load(r)["query"]["pages"]
        for p in pages:
            if p.get("missing") or p.get("invalid"): bad.append(f"no Wikipedia article: {p['title']}")
            elif p.get("pageprops"): bad.append(f"disambiguation page: {p['title']}")
    return bad

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("serve"); sub.add_parser("list")
    sub.add_parser("check").add_argument("--links", action="store_true")
    a = sub.add_parser("add")
    for x in ("category", "title", "summary"): a.add_argument(x)
    a.add_argument("--name")
    sub.add_parser("remove").add_argument("title")
    c = sub.add_parser("add-category"); c.add_argument("id"); c.add_argument("name")
    args = ap.parse_args()

    if args.cmd == "serve":
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(SITE))
        print("Open http://localhost:8000 (Ctrl+C to stop)", flush=True)
        try: http.server.ThreadingHTTPServer(("127.0.0.1", 8000), handler).serve_forever()
        except KeyboardInterrupt: return

    config = read(CONFIG)
    if args.cmd == "add-category":
        if not re.fullmatch("[a-z0-9-]+", args.id): sys.exit("The id may use only a-z, 0-9 and hyphens.")
        if path(args.id).exists() or any(args.name == x["name"] or args.id == x["id"] for x in config["categories"]):
            sys.exit("That category already exists.")
        write(path(args.id), [])
        config["categories"].append({"id": args.id, "name": args.name}); write(CONFIG, config)
        print("Added category", args.name); return

    try: db = {x["id"]: read(path(x["id"])) for x in config["categories"]}
    except (OSError, json.JSONDecodeError) as e: sys.exit(f"Cannot read the database: {e}")

    if args.cmd == "list":
        for x in config["categories"]: print(f"{len(db[x['id']]):4}  {x['id']}")
        print(f"{sum(map(len, db.values())):4}  total")
    elif args.cmd == "check":
        bad = problems(config, db)
        if args.links and not bad: bad = check_links([t["title"] for r in db.values() for t in r])
        if bad: sys.exit("\n".join(bad))
        print(f"OK: {sum(map(len, db.values()))} theorems")
    elif args.cmd == "add":
        if args.category not in db: sys.exit("Unknown category. Use one of: " + ", ".join(db))
        db[args.category].append({"title": args.title, **({"name": args.name} if args.name else {}), "summary": args.summary})
        bad = problems(config, db)
        if bad: sys.exit("Not added:\n" + "\n".join(bad))
        write(path(args.category), db[args.category]); print("Added", args.title)
    elif args.cmd == "remove":
        for cid, rows in db.items():
            keep = [t for t in rows if t["title"] != args.title]
            if len(keep) < len(rows): write(path(cid), keep); print("Removed from", cid); return
        sys.exit("No theorem has that title.")

if __name__ == "__main__": main()
