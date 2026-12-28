#!/usr/bin/env python3
"""python3 serveur.py : lance le site. python3 serveur.py --export : écrit manifest.json."""
import json, re, sys, webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote

RACINE = Path(__file__).resolve().parent
PHOTOS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".avif", ".svg"}
VIDEOS = {".mp4", ".webm", ".ogv", ".mov", ".m4v"}

def naturel(f):  # 2 avant 10
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", f.name)]

def fichiers(dossier, types):
    if not dossier.is_dir():
        return []
    return [quote(f.relative_to(RACINE).as_posix())
            for f in sorted(dossier.iterdir(), key=naturel)
            if f.suffix.lower() in types and not f.name.startswith(".")]

def manifest():
    logos = {Path(u).stem: u for u in fichiers(RACINE / "logos", PHOTOS)}
    pages = {d.name: {"photos": fichiers(d / "photos", PHOTOS), "videos": fichiers(d / "videos", VIDEOS)}
             for d in RACINE.iterdir() if (d / "photos").is_dir() or (d / "videos").is_dir()}
    return json.dumps({"logos": logos, "pages": pages}).encode()

class Site(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split("?")[0] != "/manifest.json":
            return super().do_GET()
        corps = manifest()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(corps)))
        self.end_headers()
        self.wfile.write(corps)

if "--export" in sys.argv:
    (RACINE / "manifest.json").write_bytes(manifest())
    print("manifest.json généré")
    for f in RACINE.glob("*/videos/*"):
        if b"hvc1" in (d := f.read_bytes()) or b"hev1" in d:
            print(f"ATTENTION : {f.name} est en HEVC (H.265), à convertir en H.264")
else:
    serveur = ThreadingHTTPServer(("127.0.0.1", 8000), partial(Site, directory=str(RACINE)))
    print("Site : http://localhost:8000 (Ctrl+C pour arrêter)")
    webbrowser.open("http://localhost:8000")
    serveur.serve_forever()
