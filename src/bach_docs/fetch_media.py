"""Fetch public-domain Bach images, sheet music PDFs, verified YouTube links, and local MP3s."""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

import httpx

from bach_docs.scrape_catalog import build_catalog_meta

USER_AGENT = "bach-docs/1.0 (https://github.com/michaelrussell4/bach-docs; educational archive)"
COMMONS_API = "https://commons.wikimedia.org/w/api.php"

MAX_PDF_BYTES = 10_000_000
MAX_MP3_BYTES = 8_000_000

# Flagship works to verify top-5 YouTube performer links and fetch public-domain scores
FLAGSHIP_BWV = [
    "BWV 147", "BWV 208", "BWV 227", "BWV 232", "BWV 243", "BWV 244", "BWV 245", "BWV 248",
    "BWV 542", "BWV 565", "BWV 578", "BWV 582", "BWV 639", "BWV 645", "BWV 772", "BWV 784",
    "BWV 787", "BWV 806", "BWV 816", "BWV 825", "BWV 826", "BWV 846", "BWV 847", "BWV 851",
    "BWV 903", "BWV 971", "BWV 988", "BWV 999", "BWV 1001", "BWV 1004", "BWV 1006", "BWV 1007",
    "BWV 1008", "BWV 1009", "BWV 1012", "BWV 1013", "BWV 1043", "BWV 1046", "BWV 1048",
    "BWV 1050", "BWV 1067", "BWV 1068", "BWV 1079", "BWV 1080",
]

CURATED_IMAGES = [
    {
        "id": "haussmann-1746",
        "filename": "haussmann-1746.jpg",
        "commonsTitle": "File:Johann Sebastian Bach.jpg",
        "searchQuery": "Elias Gottlob Haussmann Johann Sebastian Bach",
        "title": "Portrait of Johann Sebastian Bach (1746/1748)",
        "year": "1746",
        "category": "Portraits",
        "location": "Leipzig",
        "caption": "Elias Gottlob Haussmann's iconic oil portrait of Bach holding the Canon triplex BWV 1076.",
    },
    {
        "id": "young-bach-weimar",
        "filename": "young-bach-weimar.jpg",
        "commonsTitle": "File:JSBach-1715.jpg",
        "searchQuery": "Bach 1715 Weimar portrait",
        "title": "Young Bach Portrait (c. 1715)",
        "year": "c. 1715",
        "category": "Portraits",
        "location": "Weimar",
        "caption": "Traditional Weimar-period portrait attributed to Johann Ernst Rentsch the Elder.",
    },
    {
        "id": "cpe-bach",
        "filename": "cpe-bach.jpg",
        "commonsTitle": "File:Carl Philipp Emanuel Bach.jpg",
        "searchQuery": "Carl Philipp Emanuel Bach portrait",
        "title": "Carl Philipp Emanuel Bach",
        "year": "1773",
        "category": "Family",
        "location": "Berlin / Hamburg",
        "caption": "Bach's second surviving son, famed keyboardist at Frederick the Great's court and co-author of the Nekrolog.",
    },
    {
        "id": "bach-seal",
        "filename": "bach-seal.png",
        "commonsTitle": "File:Bach Seal.svg",
        "searchQuery": "Bach Seal monogram JSB",
        "title": "J.S. Bach Personal Monogram Seal",
        "year": "1722",
        "category": "Artifacts",
        "location": "Köthen / Leipzig",
        "caption": "Mirror-symmetrical intertwined JSB initials surmounted by a crown, used by Bach to seal his letters.",
    },
    {
        "id": "bachhaus-eisenach",
        "filename": "bachhaus-eisenach.jpg",
        "commonsTitle": "File:Bachhaus Eisenach.jpg",
        "searchQuery": "Bachhaus Eisenach",
        "title": "Bachhaus Eisenach",
        "year": "1685",
        "category": "Locations",
        "location": "Eisenach",
        "caption": "Historic half-timbered house in Eisenach honoring Bach's birthplace and early childhood.",
    },
    {
        "id": "thomaskirche-leipzig",
        "filename": "thomaskirche-leipzig.jpg",
        "commonsTitle": "File:Thomaskirche Leipzig.jpg",
        "searchQuery": "Thomaskirche Leipzig exterior",
        "title": "St. Thomas Church (Thomaskirche)",
        "year": "1723–1750",
        "category": "Locations",
        "location": "Leipzig",
        "caption": "Where Bach served 27 years as Thomaskantor, premiered the St. Matthew Passion, and now lies buried.",
    },
    {
        "id": "nikolaikirche-leipzig",
        "filename": "nikolaikirche-leipzig.jpg",
        "commonsTitle": "File:Nikolaikirche Leipzig.jpg",
        "searchQuery": "Nikolaikirche Leipzig",
        "title": "St. Nicholas Church (Nikolaikirche)",
        "year": "1724",
        "category": "Locations",
        "location": "Leipzig",
        "caption": "Site of the Good Friday 1724 premiere of the St. John Passion, BWV 245.",
    },
    {
        "id": "bachkirche-arnstadt",
        "filename": "bachkirche-arnstadt.jpg",
        "commonsTitle": "File:Bachkirche Arnstadt.jpg",
        "searchQuery": "Bachkirche Arnstadt",
        "title": "Neue Kirche (Bachkirche), Arnstadt",
        "year": "1703–1707",
        "category": "Locations",
        "location": "Arnstadt",
        "caption": "Bach's first church organist appointment at age 18, where he tested the new Wender organ.",
    },
    {
        "id": "divi-blasii-muhlhausen",
        "filename": "divi-blasii-muhlhausen.jpg",
        "commonsTitle": "File:Divi Blasii Mühlhausen.jpg",
        "searchQuery": "Divi Blasii Mühlhausen",
        "title": "Church of St. Blasius (Divi Blasii)",
        "year": "1707–1708",
        "category": "Locations",
        "location": "Mühlhausen",
        "caption": "Where Bach composed the early council cantata Gott ist mein König, BWV 71.",
    },
    {
        "id": "schloss-koethen",
        "filename": "schloss-koethen.jpg",
        "commonsTitle": "File:Köthen Schloss.jpg",
        "searchQuery": "Schloss Köthen",
        "title": "Köthen Castle (Schloss Köthen)",
        "year": "1717–1723",
        "category": "Locations",
        "location": "Köthen",
        "caption": "Court of Prince Leopold, where Bach wrote the Brandenburg Concertos, Cello Suites, and WTC Book I.",
    },
    {
        "id": "sanssouci-potsdam",
        "filename": "sanssouci-potsdam.jpg",
        "commonsTitle": "File:Schloss Sanssouci Potsdam.jpg",
        "searchQuery": "Sanssouci Potsdam",
        "title": "Sanssouci & Potsdam Court",
        "year": "1747",
        "category": "Locations",
        "location": "Potsdam",
        "caption": "Royal residence of Frederick the Great, who gave Bach the theme for The Musical Offering (BWV 1079).",
    },
    {
        "id": "marienkirche-lubeck",
        "filename": "marienkirche-lubeck.jpg",
        "commonsTitle": "File:Marienkirche Lübeck.jpg",
        "searchQuery": "Marienkirche Lübeck",
        "title": "St. Mary's Church (Marienkirche)",
        "year": "1705–1706",
        "category": "Locations",
        "location": "Lübeck",
        "caption": "Destination of Bach's legendary 400 km winter walk to hear Dietrich Buxtehude's Abendmusiken.",
    },
    {
        "id": "wtc-autograph",
        "filename": "wtc-autograph.jpg",
        "commonsTitle": "File:Bach-WTC-I-Titlepage.jpg",
        "searchQuery": "Wohltemperirte Clavier",
        "title": "Well-Tempered Clavier Book I Title Page",
        "year": "1722",
        "category": "Manuscripts",
        "location": "Köthen",
        "caption": "Bach's calligraphic autograph title page for Das Wohltemperirte Clavier, BWV 846–869.",
    },
    {
        "id": "violin-autograph-1001",
        "filename": "violin-autograph-1001.jpg",
        "commonsTitle": "File:BWV1001.jpg",
        "searchQuery": "BWV 1001 Bach manuscript",
        "title": "Autograph Score: Violin Sonata No. 1, BWV 1001",
        "year": "1720",
        "category": "Manuscripts",
        "location": "Köthen",
        "caption": "Bach's famously crisp, ornate calligraphic manuscript of the Sei Solo a Violino.",
    },
    {
        "id": "mass-b-minor-autograph",
        "filename": "mass-b-minor-autograph.jpg",
        "commonsTitle": "File:Bach Mass in B minor Credo autograph.jpg",
        "searchQuery": "BWV 232 autograph",
        "title": "Mass in B Minor Autograph",
        "year": "1748–1749",
        "category": "Manuscripts",
        "location": "Leipzig",
        "caption": "Autograph page from Bach's crowning sacred masterwork, BWV 232.",
    },
    {
        "id": "goldberg-title",
        "filename": "goldberg-title.jpg",
        "commonsTitle": "File:Goldberg Variations title page.jpg",
        "searchQuery": "BWV 988 Goldberg",
        "title": "Goldberg Variations First Edition (1741)",
        "year": "1741",
        "category": "Manuscripts",
        "location": "Nuremberg / Leipzig",
        "caption": "Clavier Übung Part IV, published by Balthasar Schmid in 1741 (BWV 988).",
    },
]

# Curated local MP3 showcase queue (<= 8 MB each, < 9 min duration)
AUDIO_FETCH_PLAN = [
    {"bwv": "BWV 988", "performer": "Glenn Gould", "query": "Glenn Gould Bach Goldberg Variations BWV 988 Aria 1981"},
    {"bwv": "BWV 846", "performer": "Glenn Gould", "query": "Glenn Gould Bach Prelude and Fugue in C major BWV 846"},
    {"bwv": "BWV 772", "performer": "Glenn Gould", "query": "Glenn Gould Bach Two-Part Invention No. 1 BWV 772"},
    {"bwv": "BWV 847", "performer": "Arthur Loesser", "query": "Arthur Loesser Bach Well-Tempered Clavier C minor BWV 847"},
    {"bwv": "BWV 816", "performer": "Arthur Loesser", "query": "Arthur Loesser Bach French Suite No. 5 Gigue BWV 816"},
    {"bwv": "BWV 826", "performer": "András Schiff", "query": "Andras Schiff Bach Partita No. 2 Sinfonia BWV 826"},
    {"bwv": "BWV 971", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach Italian Concerto BWV 971 Allegro"},
    {"bwv": "BWV 903", "performer": "Rosalyn Tureck", "query": "Rosalyn Tureck Bach Chromatic Fantasia BWV 903"},
    {"bwv": "BWV 1007", "performer": "Yo-Yo Ma", "query": "Yo-Yo Ma Bach Cello Suite No. 1 Prelude BWV 1007"},
    {"bwv": "BWV 1009", "performer": "Pablo Casals", "query": "Pablo Casals Bach Cello Suite No. 3 Bourree BWV 1009"},
    {"bwv": "BWV 1006", "performer": "Hilary Hahn", "query": "Hilary Hahn Bach Partita No. 3 Preludio BWV 1006"},
    {"bwv": "BWV 1043", "performer": "Hilary Hahn", "query": "Hilary Hahn Bach Double Violin Concerto BWV 1043 Largo"},
    {"bwv": "BWV 565", "performer": "Karl Richter", "query": "Karl Richter Bach Toccata and Fugue D minor BWV 565"},
    {"bwv": "BWV 578", "performer": "E. Power Biggs", "query": "E Power Biggs Bach Little Fugue in G minor BWV 578"},
    {"bwv": "BWV 639", "performer": "Helmut Walcha", "query": "Helmut Walcha Bach Ich ruf zu dir BWV 639"},
    {"bwv": "BWV 645", "performer": "Ton Koopman", "query": "Ton Koopman Bach Wachet auf BWV 645"},
    {"bwv": "BWV 1048", "performer": "Trevor Pinnock", "query": "Trevor Pinnock Bach Brandenburg Concerto No. 3 Allegro BWV 1048"},
    {"bwv": "BWV 1068", "performer": "Trevor Pinnock", "query": "Trevor Pinnock Bach Air on the G String BWV 1068"},
    {"bwv": "BWV 1067", "performer": "Freiburger Barockorchester", "query": "Freiburger Barockorchester Bach Badinerie BWV 1067"},
    {"bwv": "BWV 147", "performer": "John Eliot Gardiner", "query": "John Eliot Gardiner Jesu Joy of Man's Desiring BWV 147"},
    {"bwv": "BWV 208", "performer": "Masaaki Suzuki", "query": "Masaaki Suzuki Bach Sheep May Safely Graze BWV 208"},
    {"bwv": "BWV 232", "performer": "John Eliot Gardiner", "query": "John Eliot Gardiner Bach Mass in B minor Dona nobis pacem BWV 232"},
    {"bwv": "BWV 244", "performer": "Masaaki Suzuki", "query": "Masaaki Suzuki Bach Erbarme dich BWV 244"},
    {"bwv": "BWV 1080", "performer": "Netherlands Bach Society", "query": "Netherlands Bach Society Art of Fugue Contrapunctus 1 BWV 1080"},
]


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def bwv_folder_name(bwv: str) -> str:
    m = re.search(r"(\d+[a-zA-Z]?)", bwv)
    if m:
        num = m.group(1)
        if num.isdigit():
            return f"BWV-{int(num):04d}"
        return f"BWV-{num}"
    return slugify(bwv).upper()


def load_catalog(data_dir: Path) -> list[dict[str, Any]]:
    path = data_dir / "bwv_catalog.json"
    return json.loads(path.read_text(encoding="utf-8"))


def save_catalog(data_dir: Path, works: list[dict[str, Any]]) -> None:
    (data_dir / "bwv_catalog.json").write_text(
        json.dumps(works, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    meta = build_catalog_meta(works)
    (data_dir / "catalog_meta.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8"
    )


def fetch_images(public_dir: Path) -> list[dict[str, Any]]:
    """Download curated public-domain images from Wikimedia Commons."""
    images_dir = public_dir / "images"
    images_dir.mkdir(parents=True, exist_ok=True)
    gallery: list[dict[str, Any]] = []

    with httpx.Client(timeout=30.0, headers={"User-Agent": USER_AGENT}, follow_redirects=True) as client:
        for item in CURATED_IMAGES:
            dest = images_dir / item["filename"]
            if dest.exists() and dest.stat().st_size > 1000:
                gallery.append({**item, "src": f"./images/{item['filename']}"})
                continue

            params = {
                "action": "query",
                "titles": item["commonsTitle"],
                "prop": "imageinfo",
                "iiprop": "url|size|mime",
                "iiurlwidth": "1200",
                "format": "json",
            }
            try:
                r = client.get(COMMONS_API, params=params)
                r.raise_for_status()
                pages = r.json().get("query", {}).get("pages", {})
                page = next(iter(pages.values()), {})
                infos = page.get("imageinfo", [])
                resolved_title = item["commonsTitle"]
                if not infos and item.get("searchQuery"):
                    sr = client.get(
                        COMMONS_API,
                        params={
                            "action": "query",
                            "list": "search",
                            "srsearch": f"{item['searchQuery']} -filetype:pdf -filetype:mid -filetype:ogg",
                            "srnamespace": "6",
                            "srlimit": "5",
                            "format": "json",
                        },
                    )
                    sr.raise_for_status()
                    hits = sr.json().get("query", {}).get("search", [])
                    if hits:
                        resolved_title = hits[0]["title"]
                        r2 = client.get(
                            COMMONS_API,
                            params={**params, "titles": resolved_title},
                        )
                        r2.raise_for_status()
                        page = next(iter(r2.json().get("query", {}).get("pages", {}).values()), {})
                        infos = page.get("imageinfo", [])
                if not infos:
                    print(f"[images] Missing on Commons: {item['commonsTitle']}")
                    continue
                info = infos[0]
                dl_url = info.get("thumburl") or info.get("url")
                if not dl_url:
                    continue
                time.sleep(0.35)
                img_resp = client.get(dl_url)
                img_resp.raise_for_status()
                if len(img_resp.content) < 1000:
                    continue
                dest.write_bytes(img_resp.content)
                print(f"[images] Saved {item['filename']} ({len(img_resp.content) // 1024} KB)")
                gallery.append(
                    {
                        **item,
                        "src": f"./images/{item['filename']}",
                        "commonsPage": f"https://commons.wikimedia.org/wiki/{resolved_title.replace(' ', '_')}",
                    }
                )
            except Exception as exc:
                print(f"[images] Error fetching {item['commonsTitle']}: {exc}")
            time.sleep(0.35)

    (public_dir / "data" / "gallery.json").write_text(
        json.dumps(gallery, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    return gallery


def fetch_scores(public_dir: Path, max_scores: int = 36) -> int:
    """Download clean public-domain Bach score PDFs from Wikimedia Commons (<= 10 MB each)."""
    data_dir = public_dir / "data"
    scores_dir = public_dir / "media" / "scores"
    scores_dir.mkdir(parents=True, exist_ok=True)
    works = load_catalog(data_dir)
    by_bwv = {w["bwv"]: w for w in works}

    downloaded = 0
    total_bytes = 0

    with httpx.Client(timeout=45.0, headers={"User-Agent": USER_AGENT}, follow_redirects=True) as client:
        for bwv in FLAGSHIP_BWV:
            if downloaded >= max_scores or total_bytes > 55_000_000:
                break
            work = by_bwv.get(bwv)
            if not work:
                continue
            fname = f"{bwv_folder_name(bwv)}.pdf"
            dest = scores_dir / fname
            if dest.exists() and dest.stat().st_size > 2000:
                work["localScorePath"] = f"./media/scores/{fname}"
                work["localScoreSource"] = "Wikimedia Commons / IMSLP Public Domain"
                downloaded += 1
                total_bytes += dest.stat().st_size
                continue

            bwv_num = re.search(r"(\d+)", bwv).group(1)  # type: ignore[union-attr]
            # Search Wikimedia Commons for PDF files mentioning Bach and BWV number
            try:
                hits = []
                for q_str in (f"filetype:pdf Bach BWV {bwv_num}", f"filetype:pdf BWV {bwv_num}"):
                    sr = client.get(
                        COMMONS_API,
                        params={
                            "action": "query",
                            "list": "search",
                            "srsearch": q_str,
                            "srnamespace": "6",
                            "srlimit": "10",
                            "format": "json",
                        },
                    )
                    sr.raise_for_status()
                    hits = sr.json().get("query", {}).get("search", [])
                    if hits:
                        break
                if not hits:
                    continue
                titles = "|".join(h["title"] for h in hits)
                info_resp = client.get(
                    COMMONS_API,
                    params={
                        "action": "query",
                        "titles": titles,
                        "prop": "imageinfo",
                        "iiprop": "url|size|mime",
                        "format": "json",
                    },
                )
                info_resp.raise_for_status()
                pages = info_resp.json().get("query", {}).get("pages", {}).values()
                chosen = None
                for p in pages:
                    t = p.get("title", "")
                    tl = t.lower()
                    if not re.search(rf"(?:bwv[\s_-]*0*{re.escape(bwv_num)}\b)", tl):
                        continue
                    ii = (p.get("imageinfo") or [{}])[0]
                    sz = ii.get("size", 0)
                    if 5000 <= sz <= MAX_PDF_BYTES and ii.get("url"):
                        chosen = (t, ii["url"], sz)
                        break
                if not chosen:
                    continue

                time.sleep(0.4)
                pdf_resp = client.get(chosen[1])
                pdf_resp.raise_for_status()
                if not pdf_resp.content.startswith(b"%PDF-"):
                    continue
                if len(pdf_resp.content) > MAX_PDF_BYTES:
                    continue
                dest.write_bytes(pdf_resp.content)
                total_bytes += len(pdf_resp.content)
                downloaded += 1
                work["localScorePath"] = f"./media/scores/{fname}"
                work["localScoreSource"] = f"Wikimedia Commons ({chosen[0].replace('File:', '')})"
                print(f"[scores] Saved {fname} ({len(pdf_resp.content) // 1024} KB)")
            except Exception as exc:
                print(f"[scores] Error for {bwv}: {exc}")
            time.sleep(0.35)

    save_catalog(data_dir, works)
    print(f"[scores] Total local PDFs: {downloaded} ({total_bytes / (1024*1024):.1f} MB)")
    return downloaded


def _ytdlp_prefix() -> list[str]:
    if shutil.which("uvx"):
        return ["uvx", "yt-dlp"]
    if shutil.which("yt-dlp"):
        return ["yt-dlp"]
    return [sys.executable, "-m", "yt_dlp"]


def _yt_lookup(query: str) -> dict[str, Any] | None:
    """Run yt-dlp metadata search for a single YouTube result."""
    cmd = [
        *_ytdlp_prefix(),
        f"ytsearch1:{query}",
        "--dump-single-json",
        "--no-warnings",
        "--skip-download",
        "--no-playlist",
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=22, encoding="utf-8", errors="replace")
        if proc.returncode != 0 or not proc.stdout.strip():
            return None
        data = json.loads(proc.stdout)
        entries = data.get("entries") or []
        entry = entries[0] if entries else data
        vid = entry.get("id")
        if not vid:
            return None
        dur_s = entry.get("duration")
        dur_str = f"{int(dur_s)//60}:{int(dur_s)%60:02d}" if isinstance(dur_s, (int, float)) else None
        return {
            "videoId": vid,
            "videoTitle": entry.get("title"),
            "duration": dur_str,
            "youtubeUrl": f"https://www.youtube.com/watch?v={vid}",
            "verified": True,
        }
    except Exception:
        return None


def verify_performer_links(public_dir: Path, bwv_list: list[str] | None = None) -> int:
    """Resolve real YouTube video IDs for the top 5 performers on flagship BWV works."""
    data_dir = public_dir / "data"
    works = load_catalog(data_dir)
    targets = set(bwv_list or FLAGSHIP_BWV)
    jobs: list[tuple[dict[str, Any], int, str]] = []

    for w in works:
        if w["bwv"] not in targets:
            continue
        short_title = re.sub(r"\(.*?\)", "", w["title"]).strip()[:42]
        for idx, perf in enumerate(w["performers"]):
            if perf.get("verified") and perf.get("videoId"):
                continue
            q = f"Bach {w['bwv']} {short_title} {perf['name']}"
            jobs.append((w, idx, q))

    print(f"[youtube] Verifying {len(jobs)} performer links across {len(targets)} flagship works...")
    verified_count = 0
    with ThreadPoolExecutor(max_workers=6) as pool:
        future_map = {pool.submit(_yt_lookup, q): (w, idx) for (w, idx, q) in jobs}
        for fut in as_completed(future_map):
            w, idx = future_map[fut]
            res = fut.result()
            if res:
                w["performers"][idx].update(res)
                verified_count += 1

    save_catalog(data_dir, works)
    total_verified = sum(1 for w in works for p in w["performers"] if p.get("verified"))
    print(f"[youtube] Verified {verified_count} new links (total verified: {total_verified})")
    return total_verified


def find_ffmpeg_dir() -> str | None:
    exe = shutil.which("ffmpeg")
    return str(Path(exe).parent) if exe else None


def download_single_audio(bwv: str, performer: str, query: str, public_dir: Path) -> dict[str, Any] | None:
    """Download one MP3 track via yt-dlp + ffmpeg into organized BWV folder."""
    audio_root = public_dir / "media" / "audio"
    folder = audio_root / bwv_folder_name(bwv)
    folder.mkdir(parents=True, exist_ok=True)
    perf_slug = slugify(performer)
    final_mp3 = folder / f"{perf_slug}.mp3"

    if final_mp3.exists() and final_mp3.stat().st_size > 10_000:
        return {
            "performer": performer,
            "slug": perf_slug,
            "path": f"./media/audio/{folder.name}/{final_mp3.name}",
            "sizeBytes": final_mp3.stat().st_size,
            "title": query,
        }

    out_tmpl = str(folder / f"{perf_slug}.%(ext)s")
    cmd = [
        *_ytdlp_prefix(),
        f"ytsearch1:{query}",
        "-x",
        "--audio-format",
        "mp3",
        "--audio-quality",
        "96K",
        "--match-filter",
        "duration < 540",
        "--no-playlist",
        "--no-warnings",
        "--print-json",
        "-o",
        out_tmpl,
    ]
    ff_dir = find_ffmpeg_dir()
    if ff_dir:
        cmd.extend(["--ffmpeg-location", ff_dir])

    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=90, encoding="utf-8", errors="replace")
        if not final_mp3.exists():
            print(f"[audio] Failed {bwv} ({performer}): {proc.stderr[-250:] if proc.stderr else 'no output'}")
            return None
        sz = final_mp3.stat().st_size
        if sz > MAX_MP3_BYTES or sz < 10_000:
            print(f"[audio] Removing out-of-bounds MP3 {final_mp3.name} ({sz} bytes)")
            final_mp3.unlink(missing_ok=True)
            return None

        title = query
        duration = None
        for line in proc.stdout.splitlines():
            line = line.strip()
            if line.startswith("{"):
                try:
                    info = json.loads(line)
                    title = info.get("title") or query
                    d = info.get("duration")
                    if isinstance(d, (int, float)):
                        duration = f"{int(d)//60}:{int(d)%60:02d}"
                    break
                except Exception:
                    pass
        print(f"[audio] Saved {folder.name}/{final_mp3.name} ({sz // 1024} KB)")
        return {
            "performer": performer,
            "slug": perf_slug,
            "path": f"./media/audio/{folder.name}/{final_mp3.name}",
            "sizeBytes": sz,
            "title": title,
            "duration": duration,
        }
    except Exception as exc:
        print(f"[audio] Exception for {bwv} ({performer}): {exc}")
        return None


def fetch_curated_audio(public_dir: Path) -> int:
    """Download the curated local MP3 collection and attach paths to bwv_catalog.json."""
    data_dir = public_dir / "data"
    works = load_catalog(data_dir)
    by_bwv = {w["bwv"]: w for w in works}

    count = 0
    total_bytes = 0
    for item in AUDIO_FETCH_PLAN:
        if total_bytes > 85_000_000:
            print("[audio] Reached 85 MB repo audio budget, stopping.")
            break
        res = download_single_audio(item["bwv"], item["performer"], item["query"], public_dir)
        if not res:
            continue
        total_bytes += res["sizeBytes"]
        count += 1
        w = by_bwv.get(item["bwv"])
        if w:
            existing = [a for a in w.get("localAudio", []) if a.get("slug") != res["slug"]]
            existing.append(res)
            w["localAudio"] = existing

    save_catalog(data_dir, works)
    print(f"[audio] Total local MP3s: {count} ({total_bytes / (1024*1024):.1f} MB)")
    return count
