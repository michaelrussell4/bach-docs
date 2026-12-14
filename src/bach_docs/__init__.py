"""CLI entrypoint for the J.S. Bach Compendium data and media pipeline."""

from __future__ import annotations

import argparse
from pathlib import Path

from bach_docs.fetch_media import (
    attach_local_audio,
    download_single_audio,
    fetch_ambience,
    fetch_commons_audio,
    fetch_curated_audio,
    fetch_images,
    fetch_scores,
    load_catalog,
    resolve_work_by_bwv,
    save_catalog,
    sync_local_audio,
    verify_performer_links,
)
from bach_docs.scrape_catalog import fetch_and_parse_catalog

DEFAULT_PUBLIC = Path("web/public")


def main() -> None:
    parser = argparse.ArgumentParser(
        prog="bach-docs",
        description="Scrape BWV catalog and download public-domain Bach scores, images, and MP3 audio.",
    )
    parser.add_argument(
        "--public-dir",
        type=Path,
        default=DEFAULT_PUBLIC,
        help="Path to the frontend public directory (default: web/public)",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("sync-catalog", help="Scrape and enrich the complete BWV catalog JSON")
    sub.add_parser("fetch-images", help="Download historical portraits, places, and manuscripts")
    p_scores = sub.add_parser("fetch-scores", help="Download public-domain PDF sheet music")
    p_scores.add_argument("--max", type=int, default=160, help="Max PDF scores to download")
    sub.add_parser("verify-links", help="Verify top performer YouTube links for flagship works")
    sub.add_parser("sync-audio", help="Scan local audio folders and link all valid MP3s in catalog")
    sub.add_parser("fetch-ambience", help="Download 6 real nature/ambience field recordings")

    p_audio = sub.add_parser("fetch-audio", help="Download curated MP3s, Commons recordings, or BWV ranges")
    p_audio.add_argument("--bwv", type=str, help="Specific BWV number (e.g. 'BWV 988')")
    p_audio.add_argument("--performer", type=str, help="Performer name (e.g. 'Glenn Gould')")
    p_audio.add_argument("--query", type=str, help="Optional custom YouTube search query")
    p_audio.add_argument("--commons", action="store_true", help="Also fetch public-domain Wikimedia Commons audio")
    p_audio.add_argument("--commons-max", type=int, default=25, help="Max Wikimedia Commons tracks to fetch")
    p_audio.add_argument("--bwv-range", nargs=2, type=int, metavar=("START", "END"), help="Batch fetch a numeric BWV range")
    p_audio.add_argument("--limit", type=int, default=30, help="Max tracks for --bwv-range batch mode")

    sub.add_parser("build-all", help="Run full sync-catalog + images + scores + verify-links + audio")

    args = parser.parse_args()
    pub: Path = args.public_dir

    if args.command == "sync-catalog":
        works = fetch_and_parse_catalog(pub / "data")
        print(f"Synced {len(works)} BWV works.")
    elif args.command == "fetch-images":
        gallery = fetch_images(pub)
        print(f"Fetched {len(gallery)} gallery images.")
    elif args.command == "fetch-scores":
        n = fetch_scores(pub, max_scores=args.max)
        print(f"Ready with {n} local PDF scores.")
    elif args.command == "verify-links":
        n = verify_performer_links(pub)
        print(f"Verified {n} YouTube performer links.")
    elif args.command == "sync-audio":
        n = sync_local_audio(pub)
        print(f"Synced {n} local MP3 tracks.")
    elif args.command == "fetch-ambience":
        n = fetch_ambience(pub)
        print(f"Ready with {n} ambient field recordings.")
    elif args.command == "fetch-audio":
        if args.bwv and args.performer:
            bwv_norm = args.bwv if args.bwv.upper().startswith("BWV") else f"BWV {args.bwv}"
            q = args.query or f"{args.performer} Bach {bwv_norm}"
            res = download_single_audio(bwv_norm, args.performer, q, pub)
            if res and (pub / "data" / "bwv_catalog.json").exists():
                works = load_catalog(pub / "data")
                w = resolve_work_by_bwv(works, bwv_norm)
                if w:
                    attach_local_audio(w, res)
                    save_catalog(pub / "data", works)
            print("Result:", res)
        elif args.bwv_range:
            start, end = args.bwv_range
            works = load_catalog(pub / "data")
            fetched = 0
            for w in works:
                if fetched >= args.limit:
                    break
                if not (start <= w["bwvSort"] <= end):
                    continue
                perf = (
                    args.performer
                    or (w["performers"][0]["name"] if w.get("performers") else "Netherlands Bach Society")
                )
                q = f"Bach {w['bwv']} {w['title'][:38]} {perf}"
                res = download_single_audio(w["bwv"], perf, q, pub)
                if res:
                    attach_local_audio(w, res)
                    fetched += 1
            save_catalog(pub / "data", works)
            print(f"Batch fetched {fetched} tracks in BWV {start}–{end}.")
        else:
            n = fetch_curated_audio(pub, performer_filter=args.performer)
            print(f"Ready with {n} curated local MP3 tracks.")
            if args.commons:
                c = fetch_commons_audio(pub, max_tracks=args.commons_max)
                print(f"Added {c} Wikimedia Commons tracks.")
    elif args.command == "build-all":
        works = fetch_and_parse_catalog(pub / "data")
        print(f"[build-all] Catalog: {len(works)} works")
        gallery = fetch_images(pub)
        print(f"[build-all] Images: {len(gallery)} saved")
        n_scores = fetch_scores(pub, max_scores=36)
        print(f"[build-all] Scores: {n_scores} local PDFs")
        n_links = verify_performer_links(pub)
        print(f"[build-all] YouTube verified links: {n_links}")
        n_audio = fetch_curated_audio(pub)
        c_audio = fetch_commons_audio(pub, max_tracks=25)
        print(f"[build-all] Audio: {n_audio} curated + {c_audio} Commons MP3 tracks")
