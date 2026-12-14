"""CLI entrypoint for the J.S. Bach Compendium data and media pipeline."""

from __future__ import annotations

import argparse
from pathlib import Path

from bach_docs.fetch_media import (
    download_single_audio,
    fetch_curated_audio,
    fetch_images,
    fetch_scores,
    load_catalog,
    save_catalog,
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
    p_scores.add_argument("--max", type=int, default=36, help="Max PDF scores to download")
    sub.add_parser("verify-links", help="Verify top-5 YouTube performer links for flagship works")

    p_audio = sub.add_parser("fetch-audio", help="Download curated MP3s or a specific BWV + performer")
    p_audio.add_argument("--bwv", type=str, help="Specific BWV number (e.g. 'BWV 988')")
    p_audio.add_argument("--performer", type=str, help="Performer name (e.g. 'Glenn Gould')")
    p_audio.add_argument("--query", type=str, help="Optional custom YouTube search query")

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
    elif args.command == "fetch-audio":
        if args.bwv and args.performer:
            bwv_norm = args.bwv if args.bwv.upper().startswith("BWV") else f"BWV {args.bwv}"
            q = args.query or f"{args.performer} Bach {bwv_norm}"
            res = download_single_audio(bwv_norm, args.performer, q, pub)
            if res and (pub / "data" / "bwv_catalog.json").exists():
                works = load_catalog(pub / "data")
                for w in works:
                    if w["bwv"].lower() == bwv_norm.lower():
                        existing = [a for a in w.get("localAudio", []) if a.get("slug") != res["slug"]]
                        existing.append(res)
                        w["localAudio"] = existing
                        break
                save_catalog(pub / "data", works)
            print("Result:", res)
        else:
            n = fetch_curated_audio(pub)
            print(f"Ready with {n} local MP3 tracks.")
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
        print(f"[build-all] Audio: {n_audio} local MP3 tracks")
