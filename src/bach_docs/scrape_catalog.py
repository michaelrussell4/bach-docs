"""Scrape and enrich the complete BWV catalog from Wikipedia / Bach Digital / IMSLP."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any
from urllib.parse import quote_plus

import httpx
from bs4 import BeautifulSoup, Tag

USER_AGENT = "bach-docs/1.0 (https://github.com/michaelrussell4/bach-docs; educational archive)"
WIKI_API = "https://en.wikipedia.org/w/api.php"

CHAPTER_NAMES: dict[str, str] = {
    "1": "Cantatas (BWV 1–224)",
    "2": "Motets (BWV 225–231)",
    "3": "Masses, Mass Movements & Magnificat (BWV 232–243)",
    "4": "Passions & Oratorios (BWV 244–249)",
    "5": "Four-Part Chorales (BWV 250–438)",
    "6": "Songs, Arias & Quodlibet (BWV 439–524)",
    "7": "Works for Organ (BWV 525–771)",
    "8": "Keyboard Compositions (BWV 772–994)",
    "9": "Lute Compositions (BWV 995–1000)",
    "10": "Chamber Music (BWV 1001–1040)",
    "11": "Orchestral Works & Concertos (BWV 1041–1071)",
    "12": "Canons (BWV 1072–1078)",
    "13": "Late Contrapuntal Works (BWV 1079–1080)",
    "Later": "20th/21st-Century Additions (BWV 1081+)",
    "Anh": "BWV Anhang (Lost, Doubtful & Spurious)",
}

PERFORMER_ROSTERS: dict[str, list[dict[str, str]]] = {
    "keyboard": [
        {"name": "András Schiff", "short": "Schiff", "slug": "andras-schiff"},
        {"name": "Angela Hewitt", "short": "Hewitt", "slug": "angela-hewitt"},
        {"name": "Gustav Leonhardt", "short": "Leonhardt", "slug": "gustav-leonhardt"},
        {"name": "Christophe Rousset", "short": "Rousset", "slug": "christophe-rousset"},
        {"name": "Murray Perahia", "short": "Perahia", "slug": "murray-perahia"},
        {"name": "Rosalyn Tureck", "short": "Tureck", "slug": "rosalyn-tureck"},
        {"name": "Trevor Pinnock", "short": "Pinnock", "slug": "trevor-pinnock"},
        {"name": "Sviatoslav Richter", "short": "S. Richter", "slug": "sviatoslav-richter"},
        {"name": "Glenn Gould", "short": "Gould", "slug": "glenn-gould"},
        {"name": "Arthur Loesser", "short": "Loesser", "slug": "arthur-loesser"},
    ],
    "organ": [
        {"name": "Helmut Walcha", "short": "Walcha", "slug": "helmut-walcha"},
        {"name": "Marie-Claire Alain", "short": "Alain", "slug": "marie-claire-alain"},
        {"name": "Ton Koopman", "short": "Koopman", "slug": "ton-koopman"},
        {"name": "E. Power Biggs", "short": "Biggs", "slug": "e-power-biggs"},
        {"name": "Karl Richter", "short": "Richter", "slug": "karl-richter"},
        {"name": "Olivier Latry", "short": "Latry", "slug": "olivier-latry"},
    ],
    "vocal": [
        {"name": "Masaaki Suzuki", "short": "Suzuki", "slug": "masaaki-suzuki"},
        {"name": "John Eliot Gardiner", "short": "Gardiner", "slug": "john-eliot-gardiner"},
        {"name": "Nikolaus Harnoncourt", "short": "Harnoncourt", "slug": "nikolaus-harnoncourt"},
        {"name": "Philippe Herreweghe", "short": "Herreweghe", "slug": "philippe-herreweghe"},
        {"name": "Ton Koopman", "short": "Koopman", "slug": "ton-koopman"},
        {"name": "Karl Richter", "short": "Richter", "slug": "karl-richter"},
    ],
    "cello": [
        {"name": "Yo-Yo Ma", "short": "Yo-Yo Ma", "slug": "yo-yo-ma"},
        {"name": "Pablo Casals", "short": "Casals", "slug": "pablo-casals"},
        {"name": "Mstislav Rostropovich", "short": "Rostropovich", "slug": "mstislav-rostropovich"},
        {"name": "Pierre Fournier", "short": "Fournier", "slug": "pierre-fournier"},
        {"name": "Jean-Guihen Queyras", "short": "Queyras", "slug": "jean-guihen-queyras"},
        {"name": "Anner Bylsma", "short": "Bylsma", "slug": "anner-bylsma"},
    ],
    "violin": [
        {"name": "Hilary Hahn", "short": "Hahn", "slug": "hilary-hahn"},
        {"name": "Nathan Milstein", "short": "Milstein", "slug": "nathan-milstein"},
        {"name": "Arthur Grumiaux", "short": "Grumiaux", "slug": "arthur-grumiaux"},
        {"name": "Rachel Podger", "short": "Podger", "slug": "rachel-podger"},
        {"name": "Itzhak Perlman", "short": "Perlman", "slug": "itzhak-perlman"},
        {"name": "Augustin Hadelich", "short": "Hadelich", "slug": "augustin-hadelich"},
    ],
    "lute_flute": [
        {"name": "Hopkinson Smith", "short": "H. Smith", "slug": "hopkinson-smith"},
        {"name": "Göran Söllscher", "short": "Söllscher", "slug": "goran-sollscher"},
        {"name": "Julian Bream", "short": "Bream", "slug": "julian-bream"},
        {"name": "Emmanuel Pahud", "short": "Pahud", "slug": "emmanuel-pahud"},
        {"name": "Barthold Kuijken", "short": "Kuijken", "slug": "barthold-kuijken"},
    ],
    "orchestral": [
        {"name": "Trevor Pinnock", "short": "Pinnock", "slug": "trevor-pinnock"},
        {"name": "Café Zimmermann", "short": "Café Z.", "slug": "cafe-zimmermann"},
        {"name": "Freiburger Barockorchester", "short": "Freiburger", "slug": "freiburger-barockorchester"},
        {"name": "Netherlands Bach Society", "short": "All of Bach", "slug": "netherlands-bach-society"},
        {"name": "Akademie für Alte Musik Berlin", "short": "Akamus", "slug": "akademie-fur-alte-musik-berlin"},
        {"name": "Karl Richter", "short": "Richter", "slug": "karl-richter"},
    ],
}

PERFORMER_BY_SLUG: dict[str, dict[str, str]] = {
    p["slug"]: p for roster in PERFORMER_ROSTERS.values() for p in roster
}

# Per-piece curated top performers (4-6 tags depending on popularity/canonical repertoire)
CURATED_PIECE_PERFORMERS: dict[str, list[str]] = {
    "BWV 988": ["andras-schiff", "angela-hewitt", "gustav-leonhardt", "murray-perahia", "rosalyn-tureck", "glenn-gould"],
    "BWV 971": ["angela-hewitt", "gustav-leonhardt", "christophe-rousset", "andras-schiff", "murray-perahia", "trevor-pinnock"],
    "BWV 903": ["andras-schiff", "angela-hewitt", "christophe-rousset", "gustav-leonhardt", "rosalyn-tureck"],
    "BWV 846": ["andras-schiff", "angela-hewitt", "gustav-leonhardt", "sviatoslav-richter", "rosalyn-tureck", "glenn-gould"],
    "BWV 847": ["andras-schiff", "angela-hewitt", "gustav-leonhardt", "sviatoslav-richter", "arthur-loesser", "rosalyn-tureck"],
    "BWV 825": ["murray-perahia", "andras-schiff", "angela-hewitt", "trevor-pinnock", "christophe-rousset"],
    "BWV 826": ["andras-schiff", "murray-perahia", "trevor-pinnock", "angela-hewitt", "rosalyn-tureck"],
    "BWV 816": ["angela-hewitt", "christophe-rousset", "andras-schiff", "gustav-leonhardt", "murray-perahia"],
    "BWV 772": ["andras-schiff", "angela-hewitt", "christophe-rousset", "gustav-leonhardt"],
    "BWV 784": ["andras-schiff", "angela-hewitt", "christophe-rousset", "gustav-leonhardt"],
    "BWV 1004": ["hilary-hahn", "nathan-milstein", "arthur-grumiaux", "rachel-podger", "itzhak-perlman", "augustin-hadelich"],
    "BWV 1006": ["hilary-hahn", "nathan-milstein", "rachel-podger", "arthur-grumiaux", "augustin-hadelich"],
    "BWV 1006.1": ["hilary-hahn", "nathan-milstein", "rachel-podger", "arthur-grumiaux", "augustin-hadelich"],
    "BWV 1007": ["yo-yo-ma", "pablo-casals", "mstislav-rostropovich", "pierre-fournier", "jean-guihen-queyras", "anner-bylsma"],
    "BWV 1008": ["pablo-casals", "yo-yo-ma", "mstislav-rostropovich", "pierre-fournier", "jean-guihen-queyras"],
    "BWV 1009": ["pablo-casals", "yo-yo-ma", "mstislav-rostropovich", "pierre-fournier", "anner-bylsma"],
    "BWV 1010": ["yo-yo-ma", "pablo-casals", "pierre-fournier", "jean-guihen-queyras", "anner-bylsma"],
    "BWV 1011": ["mstislav-rostropovich", "yo-yo-ma", "pablo-casals", "pierre-fournier", "anner-bylsma"],
    "BWV 1012": ["yo-yo-ma", "pablo-casals", "mstislav-rostropovich", "pierre-fournier", "jean-guihen-queyras", "anner-bylsma"],
    "BWV 1013": ["emmanuel-pahud", "barthold-kuijken", "netherlands-bach-society", "freiburger-barockorchester"],
    "BWV 995": ["hopkinson-smith", "goran-sollscher", "julian-bream", "netherlands-bach-society"],
    "BWV 996": ["hopkinson-smith", "goran-sollscher", "julian-bream", "netherlands-bach-society"],
    "BWV 997": ["hopkinson-smith", "goran-sollscher", "julian-bream", "netherlands-bach-society"],
    "BWV 998": ["hopkinson-smith", "goran-sollscher", "julian-bream", "netherlands-bach-society"],
    "BWV 999": ["goran-sollscher", "hopkinson-smith", "julian-bream", "netherlands-bach-society"],
    "BWV 565": ["karl-richter", "helmut-walcha", "marie-claire-alain", "ton-koopman", "e-power-biggs", "olivier-latry"],
    "BWV 578": ["e-power-biggs", "helmut-walcha", "marie-claire-alain", "ton-koopman", "karl-richter"],
    "BWV 582": ["helmut-walcha", "marie-claire-alain", "karl-richter", "ton-koopman", "olivier-latry", "e-power-biggs"],
    "BWV 542": ["helmut-walcha", "marie-claire-alain", "ton-koopman", "karl-richter", "olivier-latry"],
    "BWV 639": ["helmut-walcha", "marie-claire-alain", "ton-koopman", "e-power-biggs"],
    "BWV 645": ["ton-koopman", "helmut-walcha", "marie-claire-alain", "e-power-biggs", "karl-richter"],
    "BWV 1043": ["hilary-hahn", "arthur-grumiaux", "itzhak-perlman", "rachel-podger", "trevor-pinnock", "cafe-zimmermann"],
    "BWV 1046": ["trevor-pinnock", "cafe-zimmermann", "freiburger-barockorchester", "netherlands-bach-society", "akademie-fur-alte-musik-berlin", "karl-richter"],
    "BWV 1048": ["trevor-pinnock", "freiburger-barockorchester", "cafe-zimmermann", "netherlands-bach-society", "karl-richter"],
    "BWV 1050": ["trevor-pinnock", "cafe-zimmermann", "freiburger-barockorchester", "netherlands-bach-society", "akademie-fur-alte-musik-berlin"],
    "BWV 1067": ["freiburger-barockorchester", "trevor-pinnock", "cafe-zimmermann", "emmanuel-pahud", "netherlands-bach-society"],
    "BWV 1068": ["trevor-pinnock", "freiburger-barockorchester", "cafe-zimmermann", "karl-richter", "netherlands-bach-society", "akademie-fur-alte-musik-berlin"],
    "BWV 147.2": ["john-eliot-gardiner", "masaaki-suzuki", "nikolaus-harnoncourt", "ton-koopman", "karl-richter"],
    "BWV 208": ["masaaki-suzuki", "john-eliot-gardiner", "ton-koopman", "nikolaus-harnoncourt"],
    "BWV 232": ["john-eliot-gardiner", "masaaki-suzuki", "philippe-herreweghe", "nikolaus-harnoncourt", "karl-richter", "ton-koopman"],
    "BWV 244": ["john-eliot-gardiner", "masaaki-suzuki", "philippe-herreweghe", "nikolaus-harnoncourt", "karl-richter", "ton-koopman"],
    "BWV 245": ["john-eliot-gardiner", "masaaki-suzuki", "philippe-herreweghe", "nikolaus-harnoncourt", "ton-koopman"],
    "BWV 248": ["john-eliot-gardiner", "masaaki-suzuki", "nikolaus-harnoncourt", "ton-koopman", "karl-richter"],
    "BWV 1079": ["netherlands-bach-society", "trevor-pinnock", "freiburger-barockorchester", "cafe-zimmermann", "nikolaus-harnoncourt"],
    "BWV 1080": ["glenn-gould", "netherlands-bach-society", "andras-schiff", "helmut-walcha", "freiburger-barockorchester"],
}

# Curated Henle/ABRSM-aligned difficulty grades: (technical, musical, sight_reading)
CURATED_DIFFICULTY: dict[str, tuple[int, int, int]] = {
    # Anna Magdalena & Little Preludes
    "Anh. 114": (2, 3, 2),
    "Anh. 115": (2, 3, 2),
    "Anh. 116": (2, 3, 2),
    "Anh. 121": (2, 3, 2),
    "Anh. 122": (3, 3, 2),
    "Anh. 126": (3, 3, 3),
    "Anh. 131": (2, 2, 2),
    "924": (3, 4, 3),
    "925": (3, 4, 3),
    "926": (3, 4, 3),
    "927": (3, 3, 3),
    "928": (3, 4, 3),
    "930": (3, 4, 3),
    "933": (4, 4, 3),
    "934": (4, 4, 3),
    "935": (4, 4, 3),
    "936": (4, 4, 4),
    "937": (4, 4, 4),
    "938": (4, 5, 4),
    "939": (3, 3, 3),
    "940": (4, 4, 3),
    "941": (4, 4, 4),
    "942": (4, 4, 4),
    "943": (4, 4, 4),
    "999": (4, 4, 4),
    # Two-Part Inventions (BWV 772-786)
    "772": (4, 5, 4),
    "773": (5, 5, 5),
    "774": (5, 5, 5),
    "775": (4, 5, 4),
    "776": (5, 5, 5),
    "777": (5, 5, 5),
    "778": (5, 5, 5),
    "779": (4, 5, 4),
    "780": (5, 6, 5),
    "781": (5, 5, 5),
    "782": (5, 6, 5),
    "783": (5, 5, 5),
    "784": (4, 5, 4),
    "785": (5, 5, 5),
    "786": (6, 6, 5),
    # Three-Part Sinfonias (BWV 787-801)
    "787": (6, 6, 6),
    "788": (6, 6, 6),
    "789": (6, 6, 6),
    "790": (6, 7, 6),
    "791": (6, 7, 6),
    "792": (6, 6, 6),
    "793": (6, 6, 6),
    "794": (6, 6, 6),
    "795": (6, 7, 6),
    "796": (6, 6, 6),
    "797": (6, 7, 6),
    "798": (6, 6, 6),
    "799": (6, 6, 6),
    "800": (6, 6, 6),
    "801": (6, 7, 6),
    # French Suites (BWV 812-817)
    "812": (6, 6, 6),
    "813": (6, 6, 6),
    "814": (6, 6, 6),
    "815": (6, 7, 6),
    "816": (7, 7, 6),
    "817": (7, 7, 6),
    # English Suites (BWV 806-811)
    "806": (7, 7, 7),
    "807": (7, 8, 7),
    "808": (8, 8, 7),
    "809": (7, 7, 7),
    "810": (8, 8, 7),
    "811": (8, 8, 8),
    # Partitas (BWV 825-830)
    "825": (7, 7, 7),
    "826": (8, 8, 7),
    "827": (8, 8, 7),
    "828": (8, 9, 8),
    "829": (8, 8, 8),
    "830": (9, 9, 8),
    # Well-Tempered Clavier Book I (BWV 846-869)
    "846": (5, 7, 5),
    "847": (6, 7, 6),
    "848": (7, 7, 7),
    "849": (7, 9, 7),
    "850": (6, 6, 6),
    "851": (6, 7, 6),
    "852": (7, 8, 7),
    "853": (6, 8, 6),
    "854": (6, 7, 6),
    "855": (7, 7, 6),
    "856": (6, 7, 6),
    "857": (7, 8, 7),
    "858": (7, 7, 6),
    "859": (7, 7, 7),
    "860": (8, 7, 7),
    "861": (6, 7, 6),
    "862": (7, 7, 7),
    "863": (7, 8, 7),
    "864": (7, 7, 7),
    "865": (8, 8, 8),
    "866": (7, 7, 6),
    "867": (7, 9, 7),
    "868": (7, 7, 7),
    "869": (7, 9, 7),
    # WTC Book II highlights
    "870": (6, 7, 6),
    "871": (6, 7, 6),
    "874": (7, 8, 7),
    "876": (7, 8, 7),
    "878": (7, 8, 7),
    "881": (7, 8, 7),
    "883": (7, 8, 7),
    "885": (8, 8, 7),
    "889": (8, 8, 8),
    "891": (8, 9, 8),
    # Landmark Keyboard Masterworks
    "903": (9, 9, 8),
    "904": (7, 8, 7),
    "906": (8, 8, 7),
    "910": (8, 8, 7),
    "911": (8, 8, 7),
    "912": (7, 8, 7),
    "913": (7, 8, 7),
    "914": (7, 7, 7),
    "971": (7, 8, 7),
    "831": (8, 8, 8),
    "988": (9, 9, 8),
    # Organ Masterworks
    "525": (8, 8, 8),
    "526": (8, 8, 8),
    "529": (8, 8, 8),
    "532": (8, 8, 7),
    "538": (8, 8, 7),
    "540": (9, 8, 8),
    "542": (8, 9, 8),
    "543": (8, 8, 7),
    "544": (8, 9, 8),
    "548": (9, 9, 8),
    "552": (8, 9, 8),
    "565": (7, 7, 6),
    "578": (6, 6, 6),
    "582": (8, 9, 7),
    "599": (4, 5, 4),
    "614": (5, 6, 5),
    "622": (5, 7, 5),
    "639": (4, 7, 4),
    "645": (6, 7, 6),
    "659": (5, 8, 5),
    "680": (7, 7, 7),
    # Solo Violin & Cello & Lute
    "995": (8, 9, 7),
    "996": (7, 7, 7),
    "997": (8, 8, 7),
    "998": (8, 9, 7),
    "1001": (8, 9, 8),
    "1002": (8, 8, 8),
    "1003": (9, 9, 8),
    "1004": (9, 9, 8),
    "1005": (9, 9, 8),
    "1006": (8, 8, 7),
    "1007": (5, 7, 5),
    "1008": (6, 8, 6),
    "1009": (7, 8, 6),
    "1010": (8, 9, 7),
    "1011": (8, 9, 7),
    "1012": (9, 9, 8),
    "1013": (8, 9, 7),
    # Orchestral / Chamber / Late Contrapuntal
    "1041": (7, 8, 7),
    "1042": (7, 8, 7),
    "1043": (7, 8, 7),
    "1046": (7, 8, 7),
    "1047": (8, 8, 7),
    "1048": (7, 8, 7),
    "1049": (7, 8, 7),
    "1050": (9, 9, 8),
    "1051": (7, 8, 7),
    "1052": (8, 9, 8),
    "1056": (7, 8, 7),
    "1067": (7, 7, 7),
    "1068": (6, 8, 6),
    "1079": (8, 9, 8),
    "1080": (8, 9, 8),
    # Iconic Vocal Works
    "4": (6, 8, 6),
    "21": (7, 8, 7),
    "51": (9, 9, 8),
    "78": (7, 8, 7),
    "80": (7, 8, 7),
    "82": (6, 9, 6),
    "106": (6, 8, 6),
    "140": (7, 8, 7),
    "147": (6, 8, 6),
    "198": (7, 9, 7),
    "208": (6, 7, 6),
    "225": (9, 9, 8),
    "227": (8, 9, 8),
    "232": (9, 9, 8),
    "243": (8, 9, 8),
    "244": (8, 9, 8),
    "245": (8, 9, 8),
    "248": (7, 8, 7),
}


def clean_text(text: str) -> str:
    """Collapse whitespace and non-breaking spaces cleanly."""
    text = text.replace("\xa0", " ").replace("\u2009", " ")
    return re.sub(r"\s+", " ", text).strip()


def parse_bwv_id(raw: str) -> tuple[str, float, bool]:
    """Return canonical BWV label, numeric sort value, and whether it is a sub-movement."""
    s = clean_text(raw)
    s = re.sub(r"\[.*?\]", "", s).strip()
    is_sub = "/" in s
    is_anh = "Anh" in s
    m = re.search(r"(\d+)", s)
    num = float(m.group(1)) if m else 9999.0
    if is_anh:
        num += 5000.0
    if is_sub:
        sub_m = re.search(r"/(\d+)", s)
        if sub_m:
            num += int(sub_m.group(1)) / 1000.0
    label = s if s.startswith("BWV") else f"BWV {s}"
    return label, num, is_sub


def parse_years(date_raw: str, sort_val: str = "") -> tuple[int | None, int | None, int | None]:
    """Extract start, end, and midpoint composition year."""
    combined = f"{date_raw} {sort_val}"
    years = [int(y) for y in re.findall(r"\b(16[89]\d|17[0-5]\d)\b", combined)]
    if not years:
        return None, None, None
    y_start = min(years)
    y_end = max(years)
    y_mid = round((y_start + y_end) / 2)
    return y_start, y_end, y_mid


def classify_period(year_mid: int | None) -> tuple[str, str]:
    """Map midpoint composition year to Bach's life period and city."""
    if year_mid is None:
        return "Undated / Uncertain", "Unknown"
    if year_mid <= 1707:
        return "Early Years (1685–1707)", "Arnstadt / Lüneburg"
    if year_mid <= 1708:
        return "Mühlhausen (1707–1708)", "Mühlhausen"
    if year_mid <= 1717:
        return "Weimar (1708–1717)", "Weimar"
    if year_mid <= 1723:
        return "Köthen (1717–1723)", "Köthen"
    if year_mid <= 1729:
        return "Leipzig I: Cantata Cycles (1723–1729)", "Leipzig"
    if year_mid <= 1739:
        return "Leipzig II: Collegium Musicum (1729–1739)", "Leipzig"
    return "Leipzig III: Late Masterworks (1740–1750)", "Leipzig"


def normalize_key(raw_key: str) -> tuple[str, str]:
    """Normalize key signature and extract mode (Major / Minor / Modal)."""
    k = clean_text(raw_key)
    if not k or k in {"—", "-", "–"}:
        return "Unspecified", "Unspecified"
    k = (
        k.replace("♯", "-sharp")
        .replace("#", "-sharp")
        .replace("♭", "-flat")
        .replace("maj.", "major")
        .replace("min.", "minor")
        .replace("Dor.", "Dorian")
        .replace("Phr.", "Phrygian")
        .replace("Mix.", "Mixolydian")
        .replace("Lyd.", "Lydian")
    )
    k = re.sub(r"\s+", " ", k).strip()
    lower = k.lower()
    if "major" in lower:
        mode = "Major"
    elif "minor" in lower:
        mode = "Minor"
    elif any(m in lower for m in ("dorian", "phrygian", "mixolydian", "lydian")):
        mode = "Modal"
    else:
        mode = "Mixed / Other"
    # Take primary key before comma/semicolon for clean grouping
    primary = re.split(r"[,;/]", k)[0].strip()
    return primary, mode


def classify_instrument_group(chapter: str, scoring: str, title: str, bwv_num: float) -> str:
    """Assign a high-level instrumentation category."""
    s = f"{scoring} {title}".lower()
    if "anh." not in chapter.lower():
        if bwv_num <= 224:
            return "Cantatas & Passions"
        if 225 <= bwv_num <= 243:
            return "Masses & Motets"
        if 244 <= bwv_num <= 249:
            return "Cantatas & Passions"
        if 250 <= bwv_num <= 438:
            return "Four-Part Chorales"
        if 439 <= bwv_num <= 524:
            return "Songs & Arias"
        if 525 <= bwv_num <= 771:
            return "Solo Organ"
        if 772 <= bwv_num <= 994:
            return "Solo Keyboard"
        if 995 <= bwv_num <= 1000:
            return "Solo Lute & Flute"
        if 1001 <= bwv_num <= 1006:
            return "Solo Violin"
        if 1007 <= bwv_num <= 1012:
            return "Solo Cello"
        if 1013 <= bwv_num <= 1040:
            return "Solo Lute & Flute" if "bwv 1013" in title.lower() or int(bwv_num) == 1013 else "Chamber"
        if 1041 <= bwv_num <= 1071:
            return "Orchestral & Concertos"
        if 1072 <= bwv_num <= 1080:
            return "Chamber" if "1079" in title.lower() or int(bwv_num) == 1079 else "Solo Keyboard"
    if "org" in s or "organ" in s:
        return "Solo Organ"
    if any(x in s for x in ("kbd", "harpsichord", "clav", "piano", "minuet", "polonaise", "prelude")):
        return "Solo Keyboard"
    if "cello" in s or "vc" in s:
        return "Solo Cello"
    if "violin" in s or "vl" in s:
        return "Solo Violin"
    if "cantata" in s or "satb" in s:
        return "Cantatas & Passions"
    return "Chamber"


def classify_musical_form(title: str, chapter: str, bwv_num: float) -> str:
    """Assign musical form taxonomy."""
    t = title.lower()
    if "passions" in t or "passion" in t or "oratorio" in t or "mass" in t or "magnificat" in t:
        return "Passion / Oratorio / Mass"
    if "motet" in t:
        return "Motet"
    if "secular cantata" in chapter.lower() or (201 <= bwv_num <= 216):
        return "Secular Cantata"
    if "cantata" in t or (1 <= bwv_num <= 200):
        return "Sacred Cantata"
    if "chorale setting" in t or "four-part chorale" in t or (250 <= bwv_num <= 438):
        return "Four-Part Chorale"
    if "chorale prelude" in t or "chorale partita" in t or "orgelbüchlein" in t or (599 <= bwv_num <= 771):
        return "Chorale Prelude"
    if "concerto" in t:
        return "Concerto"
    if "variation" in t or "goldberg" in t:
        return "Variations"
    if "suite" in t or "partita" in t or "ouverture" in t:
        return "Suite & Partita"
    if "sonata" in t or "trio" in t:
        return "Sonata"
    if "fugue" in t or "canon" in t or "ricercar" in t or "contrapunctus" in t or "invention" in t or "sinfonia" in t:
        return "Fugue & Canon"
    if "prelude" in t or "toccata" in t or "fantasia" in t or "passacaglia" in t:
        return "Prelude / Toccata / Fantasia"
    if "aria" in t or "song" in t or "lied" in t or "minuet" in t:
        return "Aria / Song"
    return "Other"


def classify_liturgical_season(title: str, notes: str, instrument_group: str) -> str:
    """Infer liturgical season for sacred vocal/organ works."""
    if instrument_group not in ("Cantatas & Passions", "Masses & Motets", "Four-Part Chorales", "Solo Organ", "Songs & Arias"):
        return "Non-Liturgical / Instrumental"
    txt = f"{title} {notes}".lower()
    if "advent" in txt:
        return "Advent"
    if "christmas" in txt or "nativity" in txt or "new year" in txt or "circumcision" in txt:
        return "Christmas & New Year"
    if "epiphany" in txt or "purification" in txt or "annunciation" in txt:
        return "Epiphany & Marian Feasts"
    if "passion" in txt or "good friday" in txt or "lent" in txt or "esto mihi" in txt or "palmarum" in txt:
        return "Lent & Passiontide"
    if "easter" in txt or "ostern" in txt:
        return "Easter"
    if "ascension" in txt:
        return "Ascension"
    if "pentecost" in txt or "whitsun" in txt:
        return "Pentecost"
    if "trinity" in txt or "michaelmas" in txt or "reformation" in txt:
        return "Trinity & Reformation"
    if any(k in txt for k in ("wedding", "funeral", "mourning", "council", "inauguration", "birthday", "homage")):
        return "Wedding / Funeral / Civic"
    if "chorale" in txt or "mass" in txt:
        return "General Liturgical"
    return "Non-Liturgical / Instrumental"


def classify_mood(form: str, mode: str, title: str) -> str:
    """Assign evocative listening context / mood."""
    t = title.lower()
    if any(w in t for w in ("passion", "mourning", "trauer", "crucifixus", "ich habe genug", "aus tiefer not")):
        return "Melancholic & Tragic"
    if form in ("Fugue & Canon",) or "art of fugue" in t or "musical offering" in t:
        return "Mathematical & Contrapuntal"
    if "toccata" in t or "chromatic" in t or "concerto" in t or "brandenburg" in t:
        return "Virtuosic & Fiery"
    if any(w in t for w in ("christmas", "easter", "magnificat", "fest", "gloria", "jauchzet")):
        return "Joyful & Festive"
    if form in ("Aria / Song", "Suite & Partita") or "goldberg" in t:
        return "Intimate & Domestic"
    if mode == "Minor":
        return "Contemplative & Devotional"
    return "Joyful & Festive" if form == "Concerto" else "Contemplative & Devotional"


def compute_difficulty(bwv_key: str, form: str, inst_group: str) -> dict[str, Any]:
    """Return 1-9 Henle-scale technical, musical, and sight-reading difficulty."""
    clean_key = bwv_key.replace("BWV ", "").strip()
    if clean_key in CURATED_DIFFICULTY:
        tech, mus, sr = CURATED_DIFFICULTY[clean_key]
        return {
            "technical": tech,
            "musical": mus,
            "sightReading": sr,
            "overall": round((tech + mus) / 2, 1),
            "source": "Curated (Henle/ABRSM)",
        }
    # Sensible baseline by form and instrumentation
    if inst_group == "Four-Part Chorales":
        tech, mus, sr = (3, 5, 4)
    elif inst_group == "Songs & Arias":
        tech, mus, sr = (4, 5, 4)
    elif inst_group == "Solo Cello":
        tech, mus, sr = (7, 8, 6)
    elif inst_group == "Solo Violin":
        tech, mus, sr = (8, 9, 8)
    elif inst_group == "Solo Organ":
        tech, mus, sr = (7, 7, 7) if form != "Chorale Prelude" else (5, 7, 5)
    elif inst_group == "Solo Keyboard":
        if form == "Fugue & Canon":
            tech, mus, sr = (7, 8, 7)
        elif form == "Suite & Partita":
            tech, mus, sr = (7, 7, 7)
        else:
            tech, mus, sr = (6, 6, 6)
    elif inst_group == "Orchestral & Concertos":
        tech, mus, sr = (7, 8, 7)
    elif inst_group in ("Cantatas & Passions", "Masses & Motets"):
        tech, mus, sr = (7, 8, 7)
    else:
        tech, mus, sr = (6, 7, 6)
    return {
        "technical": tech,
        "musical": mus,
        "sightReading": sr,
        "overall": round((tech + mus) / 2, 1),
        "source": "Estimated",
    }


def choose_performer_group(inst_group: str) -> str:
    """Map instrumentation group to one of the curated performer rosters."""
    if inst_group == "Solo Keyboard":
        return "keyboard"
    if inst_group == "Solo Organ":
        return "organ"
    if inst_group == "Solo Cello":
        return "cello"
    if inst_group == "Solo Violin":
        return "violin"
    if inst_group == "Solo Lute & Flute":
        return "lute_flute"
    if inst_group in ("Cantatas & Passions", "Masses & Motets", "Four-Part Chorales", "Songs & Arias"):
        return "vocal"
    return "orchestral"


def build_default_performers(
    bwv_label: str,
    title: str,
    perf_group: str,
    inst_group: str,
    chapter: str,
) -> list[dict[str, Any]]:
    """Build 3-6 per-piece performer tags with clean YouTube search URLs."""
    if bwv_label in CURATED_PIECE_PERFORMERS:
        roster = [PERFORMER_BY_SLUG[s] for s in CURATED_PIECE_PERFORMERS[bwv_label] if s in PERFORMER_BY_SLUG]
    else:
        full_roster = PERFORMER_ROSTERS.get(perf_group, PERFORMER_ROSTERS["orchestral"])
        clean_num = bwv_label.replace("BWV ", "").strip()
        if clean_num in CURATED_DIFFICULTY:
            target_count = 5
        elif inst_group in ("Four-Part Chorales", "Songs & Arias") or "Anhang" in chapter:
            target_count = 3
        else:
            target_count = 4
        roster = full_roster[:target_count]

    short_title = re.sub(r"\(.*?\)", "", title).strip()[:40]
    out: list[dict[str, Any]] = []
    for p in roster:
        q = quote_plus(f"Bach {bwv_label} {short_title} {p['name']}")
        out.append(
            {
                "name": p["name"],
                "short": p["short"],
                "slug": p["slug"],
                "youtubeUrl": f"https://www.youtube.com/results?search_query={q}",
                "videoId": None,
                "videoTitle": None,
                "duration": None,
                "verified": False,
            }
        )
    return out


def fetch_and_parse_catalog(output_dir: Path) -> list[dict[str, Any]]:
    """Fetch Wikipedia's BWV catalog table and produce enriched JSON records."""
    params = {
        "action": "parse",
        "page": "List_of_compositions_by_Johann_Sebastian_Bach",
        "prop": "text",
        "section": "16",
        "format": "json",
    }
    headers = {"User-Agent": USER_AGENT}
    with httpx.Client(timeout=45.0, headers=headers) as client:
        resp = client.get(WIKI_API, params=params)
        resp.raise_for_status()
        html = resp.json()["parse"]["text"]["*"]

    soup = BeautifulSoup(html, "lxml")
    table = soup.find("table", {"id": "TOP"}) or soup.find("table", class_="wikitable")
    if not isinstance(table, Tag):
        raise RuntimeError("Could not locate BWV wikitable in Wikipedia section 16")

    works: list[dict[str, Any]] = []
    seen_ids: dict[str, int] = {}

    # Track rowspan carry-overs per column index (10 columns total in BWV table)
    active_spans: dict[int, tuple[int, Tag]] = {}
    current_chapter = "1"

    for tr in table.find_all("tr"):
        raw_cells = tr.find_all(["td", "th"], recursive=False)
        if not raw_cells:
            continue
        if raw_cells[0].name == "th":
            continue

        # Check if this is a chapter divider row (e.g., colspan="8")
        if any(c.has_attr("colspan") and int(c["colspan"]) >= 6 for c in raw_cells):
            chap_txt = clean_text(raw_cells[0].get_text())
            chap_num = chap_txt.rstrip(".")
            if chap_num in CHAPTER_NAMES:
                current_chapter = chap_num
            elif "anh" in clean_text(tr.get_text()).lower():
                current_chapter = "Anh"
            continue

        # Reconstruct 10 logical columns respecting rowspans
        row_cells: list[Tag | None] = []
        raw_idx = 0
        for col in range(10):
            if col in active_spans:
                rem, cell_tag = active_spans[col]
                row_cells.append(cell_tag)
                if rem - 1 > 0:
                    active_spans[col] = (rem - 1, cell_tag)
                else:
                    del active_spans[col]
            else:
                if raw_idx < len(raw_cells):
                    cell_tag = raw_cells[raw_idx]
                    raw_idx += 1
                    row_cells.append(cell_tag)
                    rs = int(cell_tag.get("rowspan", 1))
                    if rs > 1:
                        active_spans[col] = (rs - 1, cell_tag)
                else:
                    row_cells.append(None)

        bwv_cell = row_cells[0]
        chap_cell = row_cells[1]
        date_cell = row_cells[2]
        name_cell = row_cells[3]
        key_cell = row_cells[4]
        scoring_cell = row_cells[5]
        bg_cell = row_cells[6]
        nba_cell = row_cells[7]
        info_cell = row_cells[8]
        bd_cell = row_cells[9]

        if bwv_cell is None or name_cell is None:
            continue

        bwv_raw = clean_text(bwv_cell.get_text())
        if not bwv_raw or bwv_raw in {"—", "-", "–"}:
            continue

        bwv_label, bwv_sort, is_sub = parse_bwv_id(bwv_raw)
        # Skip minor sub-movements (e.g. 2/6) to keep the catalog focused on canonical BWV works,
        # while keeping famous standalone entries like 1080/1 etc. only if not duplicating main entry
        if is_sub:
            continue

        # Determine chapter
        chap_raw = clean_text(chap_cell.get_text()).rstrip(".") if chap_cell else current_chapter
        if "Anh" in bwv_label:
            chap_key = "Anh"
        elif bwv_sort >= 1081 and bwv_sort < 5000:
            chap_key = "Later"
        elif chap_raw in CHAPTER_NAMES:
            chap_key = chap_raw
        else:
            chap_key = current_chapter

        title = clean_text(name_cell.get_text())
        if not title:
            continue

        date_raw = clean_text(date_cell.get_text()) if date_cell else ""
        date_sort = str(date_cell.get("data-sort-value", "")) if date_cell else ""
        y_start, y_end, y_mid = parse_years(date_raw, date_sort)
        period, city = classify_period(y_mid)

        key_raw = clean_text(key_cell.get_text()) if key_cell else ""
        key_norm, mode = normalize_key(key_raw)
        scoring = clean_text(scoring_cell.get_text()) if scoring_cell else ""
        notes = clean_text(info_cell.get_text()) if info_cell else ""
        nba_ref = clean_text(nba_cell.get_text()) if nba_cell else ""

        # Extract IMSLP & Wikipedia links
        imslp_url = None
        if bg_cell:
            for a in bg_cell.find_all("a", href=True):
                if "imslp.org" in a["href"]:
                    imslp_url = a["href"]
                    break
        if not imslp_url:
            for a in name_cell.find_all("a", href=True):
                if "imslp.org" in a["href"]:
                    imslp_url = a["href"]
                    break
        if not imslp_url:
            imslp_url = f"https://imslp.org/index.php?title=Special:Search&search={quote_plus('Bach ' + bwv_label)}"

        wiki_url = None
        for a in name_cell.find_all("a", href=True):
            href = a["href"]
            if href.startswith("/wiki/") and "redlink=1" not in href:
                wiki_url = f"https://en.wikipedia.org{href}"
                break

        bd_url = None
        if bd_cell:
            for a in bd_cell.find_all("a", href=True):
                if "bachdigital" in a["href"]:
                    bd_url = a["href"]
                    break

        all_of_bach_url = f"https://www.bachvereniging.nl/en/search?q={quote_plus(bwv_label)}"

        inst_group = classify_instrument_group(CHAPTER_NAMES.get(chap_key, ""), scoring, title, bwv_sort)
        musical_form = classify_musical_form(title, CHAPTER_NAMES.get(chap_key, ""), bwv_sort)
        liturgical = classify_liturgical_season(title, notes, inst_group)
        mood = classify_mood(musical_form, mode, title)
        difficulty = compute_difficulty(bwv_label, musical_form, inst_group)
        perf_group = choose_performer_group(inst_group)
        performers = build_default_performers(
            bwv_label, title, perf_group, inst_group, CHAPTER_NAMES.get(chap_key, "Other")
        )

        # Unique slug ID
        base_id = re.sub(r"[^a-zA-Z0-9]+", "-", bwv_label).strip("-")
        if base_id in seen_ids:
            seen_ids[base_id] += 1
            work_id = f"{base_id}-{seen_ids[base_id]}"
        else:
            seen_ids[base_id] = 1
            work_id = base_id

        works.append(
            {
                "id": work_id,
                "bwv": bwv_label,
                "bwvSort": round(bwv_sort, 4),
                "chapter": CHAPTER_NAMES.get(chap_key, "Other"),
                "title": title,
                "dateRaw": date_raw or "Undated",
                "yearStart": y_start,
                "yearEnd": y_end,
                "yearMid": y_mid,
                "period": period,
                "city": city,
                "key": key_norm,
                "mode": mode,
                "scoring": scoring or "Unspecified",
                "nbaRef": nba_ref,
                "notes": notes,
                "instrumentGroup": inst_group,
                "musicalForm": musical_form,
                "liturgicalSeason": liturgical,
                "mood": mood,
                "difficulty": difficulty,
                "performerGroup": perf_group,
                "performers": performers,
                "imslpUrl": imslp_url,
                "bachDigitalUrl": bd_url,
                "wikiUrl": wiki_url,
                "allOfBachUrl": all_of_bach_url,
                "localScorePath": None,
                "localScoreSource": None,
                "localAudio": [],
            }
        )

    # Sort canonically by bwvSort
    works.sort(key=lambda w: (w["bwvSort"], w["bwv"]))

    output_dir.mkdir(parents=True, exist_ok=True)
    catalog_path = output_dir / "bwv_catalog.json"

    # Preserve existing localScorePath, localAudio, and verified YouTube metadata when syncing
    if catalog_path.exists():
        try:
            old_works = json.loads(catalog_path.read_text(encoding="utf-8"))
            old_by_id = {ow["id"]: ow for ow in old_works}
            for w in works:
                prev = old_by_id.get(w["id"])
                if not prev:
                    continue
                if prev.get("localScorePath"):
                    w["localScorePath"] = prev["localScorePath"]
                    w["localScoreSource"] = prev.get("localScoreSource")
                if prev.get("localAudio"):
                    w["localAudio"] = prev["localAudio"]
                prev_perfs = {p["slug"]: p for p in prev.get("performers", []) if p.get("verified")}
                for p in w["performers"]:
                    if p["slug"] in prev_perfs:
                        p.update(
                            {
                                "videoId": prev_perfs[p["slug"]].get("videoId"),
                                "videoTitle": prev_perfs[p["slug"]].get("videoTitle"),
                                "duration": prev_perfs[p["slug"]].get("duration"),
                                "youtubeUrl": prev_perfs[p["slug"]].get("youtubeUrl", p["youtubeUrl"]),
                                "verified": True,
                            }
                        )
        except Exception:
            pass

    catalog_path.write_text(json.dumps(works, ensure_ascii=False, indent=2), encoding="utf-8")

    meta = build_catalog_meta(works)
    (output_dir / "catalog_meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    return works


def build_catalog_meta(works: list[dict[str, Any]]) -> dict[str, Any]:
    """Compute aggregate statistics for fast dashboard loading."""
    by_year: dict[int, dict[str, Any]] = {}
    by_period: dict[str, int] = {}
    by_inst: dict[str, int] = {}
    by_form: dict[str, int] = {}
    by_key: dict[str, int] = {}
    verified_links = 0
    local_scores = 0
    local_audio_tracks = 0
    works_with_audio = 0

    for w in works:
        by_period[w["period"]] = by_period.get(w["period"], 0) + 1
        by_inst[w["instrumentGroup"]] = by_inst.get(w["instrumentGroup"], 0) + 1
        by_form[w["musicalForm"]] = by_form.get(w["musicalForm"], 0) + 1
        if w["key"] != "Unspecified":
            by_key[w["key"]] = by_key.get(w["key"], 0) + 1
        if w["yearMid"] is not None:
            y = w["yearMid"]
            if y not in by_year:
                by_year[y] = {"year": y, "count": 0, "period": w["period"], "city": w["city"]}
            by_year[y]["count"] += 1
        verified_links += sum(1 for p in w["performers"] if p.get("verified"))
        if w.get("localScorePath"):
            local_scores += 1
        if w.get("localAudio"):
            works_with_audio += 1
            local_audio_tracks += len(w["localAudio"])

    return {
        "totalWorks": len(works),
        "verifiedPerformerLinks": verified_links,
        "localScoresCount": local_scores,
        "localAudioTracksCount": local_audio_tracks,
        "worksWithLocalAudio": works_with_audio,
        "performerRosters": PERFORMER_ROSTERS,
        "byPeriod": by_period,
        "byInstrumentGroup": by_inst,
        "byMusicalForm": by_form,
        "topKeys": dict(sorted(by_key.items(), key=lambda kv: kv[1], reverse=True)[:18]),
        "timelineByYear": [by_year[y] for y in sorted(by_year)],
    }
