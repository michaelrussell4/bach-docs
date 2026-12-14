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
MAX_HARVEST_PDF_BYTES = 4_500_000
MAX_PDF_REPO_BYTES = 95_000_000
MAX_MP3_BYTES = 8_500_000
MAX_AUDIO_REPO_BYTES = 340_000_000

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

# Curated local MP3 showcase queue favoring historically faithful & crisp modern studio recordings
AUDIO_FETCH_PLAN = [
    # French Suites 1-6 (BWV 812-817) - clean modern studio & HIP
    {"bwv": "BWV 812", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach French Suite No. 1 Allemande BWV 812"},
    {"bwv": "BWV 813", "performer": "András Schiff", "query": "Andras Schiff Bach French Suite No. 2 Courante BWV 813"},
    {"bwv": "BWV 814", "performer": "Christophe Rousset", "query": "Christophe Rousset Bach French Suite No. 3 BWV 814"},
    {"bwv": "BWV 815", "performer": "Murray Perahia", "query": "Murray Perahia Bach French Suite No. 4 BWV 815"},
    {"bwv": "BWV 816", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach French Suite No. 5 Gigue BWV 816"},
    {"bwv": "BWV 816", "performer": "Christophe Rousset", "query": "Christophe Rousset Bach French Suite No. 5 Gavotte BWV 816"},
    {"bwv": "BWV 817", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach French Suite No. 6 BWV 817"},
    # English Suites 1-6 (BWV 806-811)
    {"bwv": "BWV 806", "performer": "Murray Perahia", "query": "Murray Perahia Bach English Suite No. 1 Prelude BWV 806"},
    {"bwv": "BWV 807", "performer": "András Schiff", "query": "Andras Schiff Bach English Suite No. 2 Prelude BWV 807"},
    {"bwv": "BWV 808", "performer": "Murray Perahia", "query": "Murray Perahia Bach English Suite No. 3 Gavotte BWV 808"},
    {"bwv": "BWV 809", "performer": "Gustav Leonhardt", "query": "Gustav Leonhardt Bach English Suite No. 4 BWV 809"},
    {"bwv": "BWV 810", "performer": "Christophe Rousset", "query": "Christophe Rousset Bach English Suite No. 5 BWV 810"},
    {"bwv": "BWV 811", "performer": "András Schiff", "query": "Andras Schiff Bach English Suite No. 6 Prelude BWV 811"},
    # Keyboard Partitas 1-6 (BWV 825-830)
    {"bwv": "BWV 825", "performer": "Murray Perahia", "query": "Murray Perahia Bach Partita No. 1 Praeludium BWV 825"},
    {"bwv": "BWV 825", "performer": "András Schiff", "query": "Andras Schiff Bach Partita No. 1 BWV 825 Praeludium"},
    {"bwv": "BWV 826", "performer": "András Schiff", "query": "Andras Schiff Bach Partita No. 2 Sinfonia BWV 826"},
    {"bwv": "BWV 827", "performer": "András Schiff", "query": "Andras Schiff Bach Partita No. 3 BWV 827 Fantasia"},
    {"bwv": "BWV 828", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach Partita No. 4 Ouverture BWV 828"},
    {"bwv": "BWV 829", "performer": "Trevor Pinnock", "query": "Trevor Pinnock Bach Partita No. 5 Praeambulum BWV 829"},
    {"bwv": "BWV 830", "performer": "Murray Perahia", "query": "Murray Perahia Bach Partita No. 6 Toccata BWV 830"},
    # Inventions & Sinfonias (BWV 772-801)
    {"bwv": "BWV 772", "performer": "András Schiff", "query": "Andras Schiff Bach Invention No. 1 BWV 772"},
    {"bwv": "BWV 775", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach Invention No. 4 BWV 775"},
    {"bwv": "BWV 779", "performer": "András Schiff", "query": "Andras Schiff Bach Invention No. 8 BWV 779"},
    {"bwv": "BWV 784", "performer": "Christophe Rousset", "query": "Christophe Rousset Bach Invention No. 13 BWV 784"},
    {"bwv": "BWV 787", "performer": "Rosalyn Tureck", "query": "Rosalyn Tureck Bach Sinfonia No. 1 BWV 787"},
    {"bwv": "BWV 795", "performer": "András Schiff", "query": "Andras Schiff Bach Sinfonia No. 9 F minor BWV 795"},
    # Well-Tempered Clavier Book I & II (Schiff, Hewitt, Leonhardt, Rousset, Richter)
    {"bwv": "BWV 846", "performer": "András Schiff", "query": "Andras Schiff Bach Well-Tempered Clavier BWV 846"},
    {"bwv": "BWV 846", "performer": "Rosalyn Tureck", "query": "Rosalyn Tureck Bach Prelude and Fugue C major BWV 846"},
    {"bwv": "BWV 846", "performer": "Glenn Gould", "query": "Glenn Gould Bach Prelude and Fugue in C major BWV 846"},
    {"bwv": "BWV 847", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach Prelude and Fugue C minor BWV 847"},
    {"bwv": "BWV 848", "performer": "András Schiff", "query": "Andras Schiff Bach WTC I C-sharp major BWV 848"},
    {"bwv": "BWV 849", "performer": "Sviatoslav Richter", "query": "Sviatoslav Richter Bach WTC I C-sharp minor BWV 849"},
    {"bwv": "BWV 850", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach WTC I D major BWV 850"},
    {"bwv": "BWV 851", "performer": "András Schiff", "query": "Andras Schiff Bach WTC I D minor BWV 851"},
    {"bwv": "BWV 852", "performer": "András Schiff", "query": "Andras Schiff Bach Well-Tempered Clavier D-sharp minor BWV 852"},
    {"bwv": "BWV 853", "performer": "Gustav Leonhardt", "query": "Gustav Leonhardt Bach WTC I E-flat minor BWV 853"},
    {"bwv": "BWV 854", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach WTC I E major BWV 854"},
    {"bwv": "BWV 855", "performer": "András Schiff", "query": "Andras Schiff Bach WTC I E minor BWV 855"},
    {"bwv": "BWV 856", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach Well-Tempered Clavier F major BWV 856"},
    {"bwv": "BWV 857", "performer": "András Schiff", "query": "Andras Schiff Bach Well-Tempered Clavier F minor BWV 857"},
    {"bwv": "BWV 860", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach Well-Tempered Clavier G major BWV 860"},
    {"bwv": "BWV 861", "performer": "Sviatoslav Richter", "query": "Sviatoslav Richter Bach WTC I G minor BWV 861"},
    {"bwv": "BWV 867", "performer": "András Schiff", "query": "Andras Schiff Bach WTC I B-flat minor BWV 867"},
    {"bwv": "BWV 869", "performer": "Gustav Leonhardt", "query": "Gustav Leonhardt Bach WTC I B minor BWV 869"},
    {"bwv": "BWV 870", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach WTC II C major BWV 870"},
    {"bwv": "BWV 881", "performer": "András Schiff", "query": "Andras Schiff Bach WTC II F minor BWV 881"},
    # Goldberg, Italian Concerto, French Overture, Chromatic Fantasia
    {"bwv": "BWV 988", "performer": "András Schiff", "query": "Andras Schiff Bach Goldberg Variations Aria BWV 988"},
    {"bwv": "BWV 988", "performer": "Gustav Leonhardt", "query": "Gustav Leonhardt Bach Goldberg Variations Aria BWV 988"},
    {"bwv": "BWV 988", "performer": "Rosalyn Tureck", "query": "Rosalyn Tureck Bach Goldberg Variations Aria BWV 988"},
    {"bwv": "BWV 988", "performer": "Glenn Gould", "query": "Glenn Gould Bach Goldberg Variations BWV 988 Aria 1981"},
    {"bwv": "BWV 971", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach Italian Concerto BWV 971 Allegro"},
    {"bwv": "BWV 971", "performer": "Christophe Rousset", "query": "Christophe Rousset Bach Italian Concerto BWV 971"},
    {"bwv": "BWV 831", "performer": "Gustav Leonhardt", "query": "Gustav Leonhardt Bach French Overture BWV 831"},
    {"bwv": "BWV 903", "performer": "Angela Hewitt", "query": "Angela Hewitt Bach Chromatic Fantasia and Fugue BWV 903"},
    {"bwv": "BWV 903", "performer": "Rosalyn Tureck", "query": "Rosalyn Tureck Bach Chromatic Fantasia BWV 903"},
    # Solo Cello (Yo-Yo Ma, Casals, Rostropovich, Fournier, Queyras, Bylsma)
    {"bwv": "BWV 1007", "performer": "Yo-Yo Ma", "query": "Yo-Yo Ma Bach Cello Suite No. 1 Prelude BWV 1007"},
    {"bwv": "BWV 1007", "performer": "Jean-Guihen Queyras", "query": "Jean-Guihen Queyras Bach Cello Suite 1 Prelude BWV 1007"},
    {"bwv": "BWV 1008", "performer": "Pablo Casals", "query": "Pablo Casals Bach Cello Suite No. 2 Prelude BWV 1008"},
    {"bwv": "BWV 1009", "performer": "Pablo Casals", "query": "Pablo Casals Bach Cello Suite No. 3 Bourree BWV 1009"},
    {"bwv": "BWV 1010", "performer": "Yo-Yo Ma", "query": "Yo-Yo Ma Bach Cello Suite No. 4 Prelude BWV 1010"},
    {"bwv": "BWV 1011", "performer": "Mstislav Rostropovich", "query": "Rostropovich Bach Cello Suite No. 5 Sarabande BWV 1011"},
    {"bwv": "BWV 1012", "performer": "Yo-Yo Ma", "query": "Yo-Yo Ma Bach Cello Suite No. 6 Prelude BWV 1012"},
    # Solo Violin & Violin Concertos
    {"bwv": "BWV 1001", "performer": "Hilary Hahn", "query": "Hilary Hahn Bach Violin Sonata No. 1 Adagio BWV 1001"},
    {"bwv": "BWV 1002", "performer": "Nathan Milstein", "query": "Nathan Milstein Bach Violin Partita No. 1 Sarabande BWV 1002"},
    {"bwv": "BWV 1003", "performer": "Arthur Grumiaux", "query": "Arthur Grumiaux Bach Violin Sonata No. 2 Andante BWV 1003"},
    {"bwv": "BWV 1004", "performer": "Hilary Hahn", "query": "Hilary Hahn Bach Chaconne BWV 1004"},
    {"bwv": "BWV 1005", "performer": "Hilary Hahn", "query": "Hilary Hahn Bach Violin Sonata No. 3 Largo BWV 1005"},
    {"bwv": "BWV 1006", "performer": "Hilary Hahn", "query": "Hilary Hahn Bach Partita No. 3 Preludio BWV 1006"},
    {"bwv": "BWV 1041", "performer": "Arthur Grumiaux", "query": "Arthur Grumiaux Bach Violin Concerto A minor BWV 1041 I"},
    {"bwv": "BWV 1042", "performer": "Hilary Hahn", "query": "Hilary Hahn Bach Violin Concerto E major BWV 1042 I"},
    {"bwv": "BWV 1043", "performer": "Hilary Hahn", "query": "Hilary Hahn Bach Double Violin Concerto BWV 1043 Largo"},
    # Organ Masters
    {"bwv": "BWV 565", "performer": "Karl Richter", "query": "Karl Richter Bach Toccata and Fugue D minor BWV 565"},
    {"bwv": "BWV 578", "performer": "E. Power Biggs", "query": "E Power Biggs Bach Little Fugue in G minor BWV 578"},
    {"bwv": "BWV 582", "performer": "Helmut Walcha", "query": "Helmut Walcha Bach Passacaglia C minor BWV 582"},
    {"bwv": "BWV 542", "performer": "Helmut Walcha", "query": "Helmut Walcha Bach Fantasia and Fugue G minor BWV 542"},
    {"bwv": "BWV 543", "performer": "Marie-Claire Alain", "query": "Marie-Claire Alain Bach Prelude and Fugue A minor BWV 543"},
    {"bwv": "BWV 552", "performer": "Ton Koopman", "query": "Ton Koopman Bach St Anne Prelude BWV 552"},
    {"bwv": "BWV 639", "performer": "Helmut Walcha", "query": "Helmut Walcha Bach Ich ruf zu dir BWV 639"},
    {"bwv": "BWV 645", "performer": "Ton Koopman", "query": "Ton Koopman Bach Wachet auf BWV 645"},
    {"bwv": "BWV 659", "performer": "Marie-Claire Alain", "query": "Marie-Claire Alain Bach Nun komm der Heiden Heiland BWV 659"},
    # Lute & Flute
    {"bwv": "BWV 996", "performer": "Hopkinson Smith", "query": "Hopkinson Smith Bach Lute Suite BWV 996 Bourree"},
    {"bwv": "BWV 999", "performer": "Göran Söllscher", "query": "Goran Sollscher Bach Prelude in C minor BWV 999"},
    {"bwv": "BWV 1013", "performer": "Emmanuel Pahud", "query": "Emmanuel Pahud Bach Partita A minor BWV 1013 Allemande"},
    # Orchestral & Concertos
    {"bwv": "BWV 1046", "performer": "Trevor Pinnock", "query": "Trevor Pinnock Bach Brandenburg Concerto No. 1 I BWV 1046"},
    {"bwv": "BWV 1047", "performer": "Trevor Pinnock", "query": "Trevor Pinnock Bach Brandenburg Concerto No. 2 I BWV 1047"},
    {"bwv": "BWV 1048", "performer": "Trevor Pinnock", "query": "Trevor Pinnock Bach Brandenburg Concerto No. 3 Allegro BWV 1048"},
    {"bwv": "BWV 1049", "performer": "Freiburger Barockorchester", "query": "Freiburger Barockorchester Brandenburg Concerto No. 4 I BWV 1049"},
    {"bwv": "BWV 1050", "performer": "Café Zimmermann", "query": "Cafe Zimmermann Bach Brandenburg Concerto No. 5 Allegro BWV 1050"},
    {"bwv": "BWV 1051", "performer": "Netherlands Bach Society", "query": "Netherlands Bach Society Brandenburg Concerto No. 6 BWV 1051"},
    {"bwv": "BWV 1052", "performer": "Trevor Pinnock", "query": "Trevor Pinnock Bach Harpsichord Concerto D minor BWV 1052 I"},
    {"bwv": "BWV 1056", "performer": "Murray Perahia", "query": "Murray Perahia Bach Piano Concerto F minor BWV 1056 Largo"},
    {"bwv": "BWV 1066", "performer": "Trevor Pinnock", "query": "Trevor Pinnock Bach Orchestral Suite No. 1 Gavotte BWV 1066"},
    {"bwv": "BWV 1067", "performer": "Freiburger Barockorchester", "query": "Freiburger Barockorchester Bach Badinerie BWV 1067"},
    {"bwv": "BWV 1068", "performer": "Trevor Pinnock", "query": "Trevor Pinnock Bach Air on the G String BWV 1068"},
    {"bwv": "BWV 1069", "performer": "Netherlands Bach Society", "query": "Netherlands Bach Society Orchestral Suite No. 4 BWV 1069"},
    # Vocal, Cantatas, Passions & Contrapuntal
    {"bwv": "BWV 4", "performer": "John Eliot Gardiner", "query": "Bach Cantata BWV 4 Christ lag in Todesbanden Sinfonia Versus 1 Monteverdi Gardiner"},
    {"bwv": "BWV 78", "performer": "Philippe Herreweghe", "query": "Philippe Herreweghe Bach Wir eilen BWV 78"},
    {"bwv": "BWV 80", "performer": "John Eliot Gardiner", "query": "John Eliot Gardiner Bach Ein feste Burg BWV 80"},
    {"bwv": "BWV 82", "performer": "Masaaki Suzuki", "query": "Masaaki Suzuki Bach Ich habe genug BWV 82"},
    {"bwv": "BWV 106", "performer": "John Eliot Gardiner", "query": "John Eliot Gardiner Bach Actus Tragicus Sonatina BWV 106"},
    {"bwv": "BWV 140", "performer": "John Eliot Gardiner", "query": "John Eliot Gardiner Bach Wachet auf BWV 140"},
    {"bwv": "BWV 147", "performer": "John Eliot Gardiner", "query": "John Eliot Gardiner Jesu Joy of Man's Desiring BWV 147"},
    {"bwv": "BWV 208", "performer": "Masaaki Suzuki", "query": "Masaaki Suzuki Bach Sheep May Safely Graze BWV 208"},
    {"bwv": "BWV 227", "performer": "John Eliot Gardiner", "query": "John Eliot Gardiner Bach Jesu meine Freude BWV 227"},
    {"bwv": "BWV 232", "performer": "John Eliot Gardiner", "query": "John Eliot Gardiner Bach Mass in B minor Dona nobis pacem BWV 232"},
    {"bwv": "BWV 243", "performer": "John Eliot Gardiner", "query": "John Eliot Gardiner Bach Magnificat BWV 243"},
    {"bwv": "BWV 244", "performer": "Philippe Herreweghe", "query": "Philippe Herreweghe Bach St Matthew Passion Erbarme dich BWV 244"},
    {"bwv": "BWV 245", "performer": "John Eliot Gardiner", "query": "John Eliot Gardiner Bach St John Passion Ruht wohl BWV 245"},
    {"bwv": "BWV 248", "performer": "John Eliot Gardiner", "query": "John Eliot Gardiner Bach Christmas Oratorio Jauchzet frohlocket BWV 248"},
    {"bwv": "BWV 1079", "performer": "Netherlands Bach Society", "query": "Netherlands Bach Society Musical Offering Ricercar a 3 BWV 1079"},
    {"bwv": "BWV 1080", "performer": "Netherlands Bach Society", "query": "Netherlands Bach Society Art of Fugue Contrapunctus 1 BWV 1080"},
]

AMBIENCE_SOURCES = [
    {
        "id": "rain",
        "filename": "rain.mp3",
        "commonsQuery": "",
        "ytQuery": "rain on roof sound effect 5 minutes",
    },
    {
        "id": "birds",
        "filename": "birds.mp3",
        "commonsQuery": "filetype:audio birdsong morning woods",
        "ytQuery": "morning birds chirping forest sound effect 5 minutes",
    },
    {
        "id": "fireplace",
        "filename": "fireplace.mp3",
        "commonsQuery": "",
        "ytQuery": "fireplace crackling sound effect 5 minutes",
    },
    {
        "id": "stream",
        "filename": "stream.mp3",
        "commonsQuery": "filetype:audio brook OR stream water",
        "ytQuery": "babbling brook forest stream sound effect 5 minutes",
    },
    {
        "id": "wind",
        "filename": "wind.mp3",
        "commonsQuery": "",
        "ytQuery": "wind in trees sound effect 5 minutes",
    },
    {
        "id": "brown-noise",
        "filename": "brown-noise.mp3",
        "commonsQuery": "",
        "ytQuery": "brown noise 5 minutes sleep",
    },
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


def fetch_scores(public_dir: Path, max_scores: int = 160) -> int:
    """Harvest 100+ clean public-domain Bach score PDFs from Wikimedia Commons."""
    data_dir = public_dir / "data"
    scores_dir = public_dir / "media" / "scores"
    scores_dir.mkdir(parents=True, exist_ok=True)
    works = load_catalog(data_dir)
    for w in works:
        w["localScorePath"] = None
        w["localScoreSource"] = None

    downloaded = 0
    total_bytes = 0

    # First register any existing valid PDFs on disk
    for pdf_path in sorted(scores_dir.glob("*.pdf")):
        if pdf_path.stat().st_size < 2000:
            pdf_path.unlink(missing_ok=True)
            continue
        m = re.match(r"BWV-0*(\d+[a-zA-Z]?)", pdf_path.stem)
        if not m:
            continue
        work = resolve_work_by_bwv(works, f"BWV {m.group(1)}")
        if work:
            work["localScorePath"] = f"./media/scores/{pdf_path.name}"
            work["localScoreSource"] = "Wikimedia Commons / IMSLP Public Domain"
            downloaded += 1
            total_bytes += pdf_path.stat().st_size

    with httpx.Client(timeout=45.0, headers={"User-Agent": USER_AGENT}, follow_redirects=True) as client:
        # Paginate Wikimedia Commons PDF search results (up to 550 PDFs)
        candidates: list[dict[str, Any]] = []
        seen_titles: set[str] = set()
        for query in ("filetype:pdf Bach BWV", "filetype:pdf Johann Sebastian Bach"):
            for offset in range(0, 450, 50):
                if len(candidates) >= 500:
                    break
                try:
                    sr = client.get(
                        COMMONS_API,
                        params={
                            "action": "query",
                            "list": "search",
                            "srsearch": query,
                            "srnamespace": "6",
                            "srlimit": "50",
                            "sroffset": str(offset),
                            "format": "json",
                        },
                    )
                    sr.raise_for_status()
                    hits = sr.json().get("query", {}).get("search", [])
                    if not hits:
                        break
                    for h in hits:
                        if h["title"] not in seen_titles:
                            seen_titles.add(h["title"])
                            candidates.append(h)
                    time.sleep(0.25)
                except Exception:
                    break

        # Batch resolve imageinfo in chunks of 40 titles
        for idx in range(0, len(candidates), 40):
            if downloaded >= max_scores or total_bytes >= MAX_PDF_REPO_BYTES:
                break
            chunk = candidates[idx : idx + 40]
            titles = "|".join(h["title"] for h in chunk)
            try:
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
            except Exception:
                continue

            for p in pages:
                if downloaded >= max_scores or total_bytes >= MAX_PDF_REPO_BYTES:
                    break
                t = p.get("title", "")
                tl = t.lower()
                if "bach" not in tl and "bwv" not in tl:
                    continue
                m = re.search(r"bwv[\s_-]*0*(\d+[a-z]?)", tl)
                if not m:
                    continue
                bwv_num = m.group(1)
                work = resolve_work_by_bwv(works, f"BWV {bwv_num}")
                if not work or work.get("localScorePath"):
                    continue
                ii = (p.get("imageinfo") or [{}])[0]
                sz = ii.get("size", 0)
                url = ii.get("url")
                if not url or not (5000 <= sz <= MAX_HARVEST_PDF_BYTES):
                    continue
                if total_bytes + sz > MAX_PDF_REPO_BYTES:
                    continue

                fname = f"{bwv_folder_name(work['bwv'])}.pdf"
                dest = scores_dir / fname
                for attempt in range(3):
                    try:
                        time.sleep(1.3 + attempt * 4.0)
                        pdf_resp = client.get(url)
                        if pdf_resp.status_code == 429:
                            retry_after = float(pdf_resp.headers.get("Retry-After", "6"))
                            print(f"[scores] Rate-limited (429) on {work['bwv']}, sleeping {retry_after}s...")
                            time.sleep(retry_after)
                            continue
                        pdf_resp.raise_for_status()
                        if not pdf_resp.content.startswith(b"%PDF-") or len(pdf_resp.content) > MAX_HARVEST_PDF_BYTES:
                            break
                        dest.write_bytes(pdf_resp.content)
                        total_bytes += len(pdf_resp.content)
                        downloaded += 1
                        work["localScorePath"] = f"./media/scores/{fname}"
                        work["localScoreSource"] = f"Wikimedia Commons ({t.replace('File:', '')})"
                        print(f"[scores] Saved {fname} ({len(pdf_resp.content) // 1024} KB) [{downloaded}]")
                        break
                    except Exception as exc:
                        if attempt == 2:
                            print(f"[scores] Error for {work['bwv']}: {exc}")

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


def resolve_work_by_bwv(works: list[dict[str, Any]], bwv: str) -> dict[str, Any] | None:
    """Find matching BWV entry handling .1 / .2 / lettered variants."""
    norm = bwv.strip().lower()
    for w in works:
        if w["bwv"].lower() == norm:
            return w
    # Prefer .2 or .1 when Wikipedia uses versioned BWV3 numbers (e.g. BWV 147.2, BWV 1006.1)
    for suffix in (".2", ".1", "a", "b"):
        for w in works:
            if w["bwv"].lower() == f"{norm}{suffix}":
                return w
    return None


def attach_local_audio(work: dict[str, Any], track: dict[str, Any]) -> None:
    """Attach a local audio track to a catalog work and keep performers in sync."""
    existing = [a for a in work.get("localAudio", []) if a.get("slug") != track["slug"]]
    existing.append(track)
    work["localAudio"] = existing
    # Ensure performer tag exists if not already listed
    if not any(p.get("slug") == track["slug"] for p in work.get("performers", [])):
        work.setdefault("performers", []).append(
            {
                "name": track["performer"],
                "short": track["performer"].split()[-1],
                "slug": track["slug"],
                "youtubeUrl": f"https://www.youtube.com/results?search_query=Bach+{work['bwv'].replace(' ', '+')}+{track['performer'].replace(' ', '+')}",
                "videoId": None,
                "videoTitle": track.get("title"),
                "duration": track.get("duration"),
                "verified": False,
            }
        )


NON_MUSIC_WORDS = (
    "introduces",
    "introduction",
    "interview",
    "lecture",
    "talk",
    "explains",
    "analysis",
    "commentary",
    "lesson",
    "tutorial",
    "documentary",
    "rehearsal",
    "podcast",
    "masterclass",
    "trailer",
    "promo",
    "discusses",
    "speaks",
    "about ",
)


def _search_yt_candidates(
    query: str,
    limit: int = 4,
    max_dur: int = 720,
    reject_words: tuple[str, ...] = NON_MUSIC_WORDS,
) -> list[dict[str, Any]]:
    """Return top YouTube search candidates via flat-playlist metadata."""
    cmd = [
        *_ytdlp_prefix(),
        f"ytsearch{limit}:{query}",
        "--flat-playlist",
        "--dump-single-json",
        "--no-warnings",
        "--skip-download",
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=25, encoding="utf-8", errors="replace")
        if proc.returncode != 0 or not proc.stdout.strip():
            return []
        data = json.loads(proc.stdout)
        entries = data.get("entries") or []
        out = []
        for e in entries:
            vid = e.get("id")
            dur = e.get("duration")
            title = e.get("title") or query
            tl = title.lower()
            if not vid:
                continue
            if isinstance(dur, (int, float)) and (dur < 30 or dur >= max_dur):
                continue
            if any(w in tl for w in reject_words):
                continue
            out.append(
                {
                    "id": vid,
                    "url": f"https://www.youtube.com/watch?v={vid}",
                    "title": title,
                    "duration": f"{int(dur)//60}:{int(dur)%60:02d}" if isinstance(dur, (int, float)) else None,
                    "durationSec": dur if isinstance(dur, (int, float)) else None,
                }
            )
        return out
    except Exception:
        return []


def download_single_audio(bwv: str, performer: str, query: str, public_dir: Path) -> dict[str, Any] | None:
    """Download one MP3 track via yt-dlp + ffmpeg with multi-candidate fallback."""
    audio_root = public_dir / "media" / "audio"
    folder = audio_root / bwv_folder_name(bwv)
    folder.mkdir(parents=True, exist_ok=True)
    perf_slug = slugify(performer)
    final_mp3 = folder / f"{perf_slug}.mp3"

    if final_mp3.exists() and final_mp3.stat().st_size > 10_000:
        dur_str = None
        try:
            p = subprocess.run(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(final_mp3)],
                capture_output=True,
                text=True,
                timeout=8,
            )
            if p.returncode == 0 and p.stdout.strip():
                sec = float(p.stdout.strip())
                dur_str = f"{int(sec)//60}:{int(sec)%60:02d}"
        except Exception:
            pass
        return {
            "performer": performer,
            "slug": perf_slug,
            "path": f"./media/audio/{folder.name}/{final_mp3.name}",
            "sizeBytes": final_mp3.stat().st_size,
            "title": query,
            "duration": dur_str,
        }

    candidates = _search_yt_candidates(query, limit=4)
    if not candidates:
        candidates = [{"id": "", "url": f"ytsearch1:{query}", "title": query, "duration": None}]

    ff_dir = find_ffmpeg_dir()
    out_tmpl = str(folder / f"{perf_slug}.%(ext)s")

    for cand in candidates:
        cmd = [
            *_ytdlp_prefix(),
            cand["url"],
            "-x",
            "--audio-format",
            "mp3",
            "--audio-quality",
            "80K",
            "--match-filter",
            "duration < 720",
            "--no-playlist",
            "--no-warnings",
            "--print-json",
            "-o",
            out_tmpl,
        ]
        if ff_dir:
            cmd.extend(["--ffmpeg-location", ff_dir])

        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=90, encoding="utf-8", errors="replace")
            if not final_mp3.exists():
                continue
            sz = final_mp3.stat().st_size
            if sz > MAX_MP3_BYTES or sz < 10_000:
                final_mp3.unlink(missing_ok=True)
                continue

            title = cand["title"] or query
            duration = cand["duration"]
            for line in proc.stdout.splitlines():
                line = line.strip()
                if line.startswith("{"):
                    try:
                        info = json.loads(line)
                        title = info.get("title") or title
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
        except Exception:
            final_mp3.unlink(missing_ok=True)
            continue

    print(f"[audio] Failed {bwv} ({performer}) across {len(candidates)} candidate(s)")
    return None


def fetch_commons_audio(public_dir: Path, max_tracks: int = 25) -> int:
    """Fetch additional public-domain Bach audio recordings from Wikimedia Commons."""
    data_dir = public_dir / "data"
    works = load_catalog(data_dir)
    audio_root = public_dir / "media" / "audio"
    added = 0

    with httpx.Client(timeout=45.0, headers={"User-Agent": USER_AGENT}, follow_redirects=True) as client:
        sr = client.get(
            COMMONS_API,
            params={
                "action": "query",
                "list": "search",
                "srsearch": "filetype:audio Johann Sebastian Bach BWV -midi",
                "srnamespace": "6",
                "srlimit": "50",
                "format": "json",
            },
        )
        sr.raise_for_status()
        hits = sr.json().get("query", {}).get("search", [])
        if not hits:
            return 0
        titles = "|".join(h["title"] for h in hits[:45])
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

        for p in pages:
            if added >= max_tracks:
                break
            t = p.get("title", "")
            tl = t.lower()
            if tl.endswith(".mid") or tl.endswith(".midi"):
                continue
            m = re.search(r"bwv[\s_-]*0*(\d+[a-z]?)", tl)
            if not m:
                continue
            bwv_num = m.group(1)
            bwv_label = f"BWV {bwv_num}"
            work = resolve_work_by_bwv(works, bwv_label)
            if not work or work.get("localAudio"):
                continue
            ii = (p.get("imageinfo") or [{}])[0]
            url = ii.get("url")
            sz = ii.get("size", 0)
            if not url or sz < 50_000 or sz > 18_000_000:
                continue

            folder = audio_root / bwv_folder_name(work["bwv"])
            folder.mkdir(parents=True, exist_ok=True)
            final_mp3 = folder / "wikimedia-commons.mp3"
            if final_mp3.exists() and final_mp3.stat().st_size > 10_000:
                continue

            time.sleep(0.35)
            try:
                resp = client.get(url)
                resp.raise_for_status()
                ext = ".mp3" if tl.endswith(".mp3") else ".ogg"
                raw_tmp = folder / f"_tmp_commons{ext}"
                raw_tmp.write_bytes(resp.content)
                proc = subprocess.run(
                    ["ffmpeg", "-y", "-i", str(raw_tmp), "-vn", "-b:a", "80k", str(final_mp3)],
                    capture_output=True,
                    timeout=60,
                )
                raw_tmp.unlink(missing_ok=True)
                if proc.returncode != 0 or not final_mp3.exists() or final_mp3.stat().st_size > MAX_MP3_BYTES:
                    final_mp3.unlink(missing_ok=True)
                    continue

                dur_str = None
                p_dur = subprocess.run(
                    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(final_mp3)],
                    capture_output=True,
                    text=True,
                    timeout=8,
                )
                if p_dur.returncode == 0 and p_dur.stdout.strip():
                    sec = float(p_dur.stdout.strip())
                    dur_str = f"{int(sec)//60}:{int(sec)%60:02d}"

                clean_title = t.replace("File:", "").rsplit(".", 1)[0]
                track = {
                    "performer": "Wikimedia Commons Archive",
                    "slug": "wikimedia-commons",
                    "path": f"./media/audio/{folder.name}/{final_mp3.name}",
                    "sizeBytes": final_mp3.stat().st_size,
                    "title": clean_title,
                    "duration": dur_str,
                }
                attach_local_audio(work, track)
                added += 1
                print(f"[commons-audio] Saved {folder.name}/{final_mp3.name} ({final_mp3.stat().st_size // 1024} KB)")
            except Exception:
                continue

    save_catalog(data_dir, works)
    print(f"[commons-audio] Added {added} public-domain tracks.")
    return added


def fetch_curated_audio(public_dir: Path, performer_filter: str | None = None) -> int:
    """Download the curated local MP3 collection in parallel and attach to bwv_catalog.json."""
    data_dir = public_dir / "data"
    works = load_catalog(data_dir)

    audio_root = public_dir / "media" / "audio"
    existing_bytes = sum(p.stat().st_size for p in audio_root.rglob("*.mp3")) if audio_root.exists() else 0

    items = [
        item
        for item in AUDIO_FETCH_PLAN
        if not (performer_filter and performer_filter.lower() not in item["performer"].lower())
    ]

    total_bytes = existing_bytes
    count = 0
    with ThreadPoolExecutor(max_workers=3) as pool:
        futures = {
            pool.submit(
                download_single_audio, item["bwv"], item["performer"], item["query"], public_dir
            ): item
            for item in items
        }
        for fut in as_completed(futures):
            item = futures[fut]
            res = fut.result()
            if not res:
                continue
            if total_bytes > MAX_AUDIO_REPO_BYTES:
                continue
            total_bytes += res["sizeBytes"]
            count += 1
            w = resolve_work_by_bwv(works, item["bwv"])
            if w:
                attach_local_audio(w, res)

    sync_local_audio(public_dir)
    print(f"[audio] Total curated MP3s processed: {count}")
    return count


def fetch_ambience(public_dir: Path) -> int:
    """Fetch 6 real stereo nature/ambience field recordings and process seamless 60s loops."""
    amb_dir = public_dir / "media" / "ambience"
    amb_dir.mkdir(parents=True, exist_ok=True)
    saved = 0

    with httpx.Client(timeout=45.0, headers={"User-Agent": USER_AGENT}, follow_redirects=True) as client:
        for item in AMBIENCE_SOURCES:
            dest = amb_dir / item["filename"]
            if dest.exists() and dest.stat().st_size > 100_000:
                saved += 1
                continue

            raw_tmp = amb_dir / f"_raw_{item['id']}.mp3"
            got_raw = False

            # 1) Try Wikimedia Commons real field recording first when specified
            if item["commonsQuery"]:
                try:
                    sr = client.get(
                        COMMONS_API,
                        params={
                            "action": "query",
                            "list": "search",
                            "srsearch": item["commonsQuery"],
                            "srnamespace": "6",
                            "srlimit": "8",
                            "format": "json",
                        },
                    )
                    sr.raise_for_status()
                    hits = sr.json().get("query", {}).get("search", [])
                    if hits:
                        titles = "|".join(h["title"] for h in hits)
                        ir = client.get(
                            COMMONS_API,
                            params={
                                "action": "query",
                                "titles": titles,
                                "prop": "imageinfo",
                                "iiprop": "url|size",
                                "format": "json",
                            },
                        )
                        ir.raise_for_status()
                        for p in ir.json().get("query", {}).get("pages", {}).values():
                            t = p.get("title", "").lower()
                            if not (t.endswith(".mp3") or t.endswith(".ogg") or t.endswith(".oga") or t.endswith(".wav")):
                                continue
                            ii = (p.get("imageinfo") or [{}])[0]
                            sz = ii.get("size", 0)
                            if 300_000 <= sz <= 25_000_000 and ii.get("url"):
                                time.sleep(0.35)
                                resp = client.get(ii["url"])
                                resp.raise_for_status()
                                ext = "." + t.rsplit(".", 1)[-1]
                                dl_tmp = amb_dir / f"_dl_{item['id']}{ext}"
                                dl_tmp.write_bytes(resp.content)
                                # Convert to standard stereo wav/mp3 for slicing
                                conv = subprocess.run(
                                    ["ffmpeg", "-y", "-i", str(dl_tmp), "-t", "90", "-ar", "44100", "-ac", "2", "-b:a", "160k", str(raw_tmp)],
                                    capture_output=True,
                                    timeout=60,
                                )
                                dl_tmp.unlink(missing_ok=True)
                                if conv.returncode == 0 and raw_tmp.exists():
                                    got_raw = True
                                    break
                except Exception:
                    pass

            # 2) Fallback: fetch 70s nature sound slice via yt-dlp --download-sections
            if not got_raw:
                ff_dir = find_ffmpeg_dir()
                out_tmpl = str(amb_dir / f"_raw_{item['id']}.%(ext)s")
                amb_reject = (
                    "birds",
                    "birdsong",
                    "piano",
                    "music",
                    "rag",
                    "entertainer",
                    "song",
                    "guitar",
                    "bach",
                    "mozart",
                    "guided",
                    "talk",
                    "sleep story",
                    "thunder",
                )
                cands = _search_yt_candidates(
                    item["ytQuery"],
                    limit=6,
                    max_dur=600,
                    reject_words=amb_reject if item["id"] in ("rain", "fireplace", "wind") else NON_MUSIC_WORDS,
                )
                for cand in cands:
                    cmd = [
                        *_ytdlp_prefix(),
                        cand["url"],
                        "-x",
                        "--audio-format",
                        "mp3",
                        "--audio-quality",
                        "160K",
                        "--match-filter",
                        "duration < 600",
                        "--no-playlist",
                        "--no-warnings",
                        "-o",
                        out_tmpl,
                    ]
                    if ff_dir:
                        cmd.extend(["--ffmpeg-location", ff_dir])
                    try:
                        proc = subprocess.run(cmd, capture_output=True, timeout=100)
                        if proc.returncode == 0 and raw_tmp.exists() and raw_tmp.stat().st_size > 100_000:
                            print(f"[ambience] Matched '{item['id']}' -> {cand['title']}")
                            got_raw = True
                            break
                    except Exception:
                        pass

            if not got_raw or not raw_tmp.exists():
                print(f"[ambience] Could not fetch {item['id']}")
                continue

            # Create a seamless 60s crossfaded loop using ffmpeg
            try:
                # Probe duration
                p_dur = subprocess.run(
                    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(raw_tmp)],
                    capture_output=True,
                    text=True,
                    timeout=10,
                )
                dur = float(p_dur.stdout.strip()) if p_dur.returncode == 0 and p_dur.stdout.strip() else 60.0
                start_s = 12.0 if dur > 80 else 2.0
                seg_len = min(64.0, max(20.0, dur - start_s - 2.0))
                if seg_len >= 24.0:
                    half = seg_len - 4.0
                    # Split into [start..start+half] and [start+half..start+seg_len] and crossfade tail->head
                    filter_complex = (
                        f"[0:a]atrim={start_s}:{start_s + 4.0},asetpts=PTS-STARTPTS[head];"
                        f"[0:a]atrim={start_s + 4.0}:{start_s + half + 4.0},asetpts=PTS-STARTPTS[body];"
                        f"[body][head]acrossfade=d=4:c1=tri:c2=tri,loudnorm=I=-20:TP=-2:LRA=7[out]"
                    )
                    proc = subprocess.run(
                        ["ffmpeg", "-y", "-i", str(raw_tmp), "-filter_complex", filter_complex, "-map", "[out]", "-b:a", "128k", str(dest)],
                        capture_output=True,
                        timeout=60,
                    )
                else:
                    proc = subprocess.run(
                        ["ffmpeg", "-y", "-i", str(raw_tmp), "-af", "loudnorm=I=-20:TP=-2:LRA=7", "-b:a", "128k", str(dest)],
                        capture_output=True,
                        timeout=60,
                    )
                raw_tmp.unlink(missing_ok=True)
                if proc.returncode == 0 and dest.exists() and dest.stat().st_size > 100_000:
                    saved += 1
                    print(f"[ambience] Saved {dest.name} ({dest.stat().st_size // 1024} KB)")
                else:
                    dest.unlink(missing_ok=True)
            except Exception as exc:
                raw_tmp.unlink(missing_ok=True)
                print(f"[ambience] Processing failed for {item['id']}: {exc}")

    print(f"[ambience] Ready with {saved}/6 real ambient field recordings.")
    return saved


def sync_local_audio(public_dir: Path) -> int:
    """Scan web/public/media/audio/ and link every valid MP3 to bwv_catalog.json."""
    data_dir = public_dir / "data"
    audio_root = public_dir / "media" / "audio"
    works = load_catalog(data_dir)
    for w in works:
        w["localAudio"] = []

    plan_map: dict[tuple[int, str], dict[str, str]] = {}
    for item in AUDIO_FETCH_PLAN:
        m = re.search(r"(\d+)", item["bwv"])
        if m:
            plan_map[(int(m.group(1)), slugify(item["performer"]))] = item

    # Also build slug -> canonical display name from catalog performers
    slug_to_name: dict[str, str] = {}
    for w in works:
        for p in w.get("performers", []):
            slug_to_name[p["slug"]] = p["name"]

    linked = 0
    if audio_root.exists():
        for mp3 in sorted(audio_root.rglob("*.mp3")):
            if mp3.stat().st_size < 10_000:
                mp3.unlink(missing_ok=True)
                continue
            folder_name = mp3.parent.name
            m = re.match(r"BWV-0*(\d+[a-zA-Z]?)", folder_name)
            if not m:
                continue
            bwv_num_str = m.group(1)
            w = resolve_work_by_bwv(works, f"BWV {bwv_num_str}")
            if not w:
                continue
            slug = mp3.stem
            num_m = re.match(r"\d+", bwv_num_str)
            info = plan_map.get((int(num_m.group(0)), slug)) if num_m else None
            perf_name = (
                info["performer"]
                if info
                else slug_to_name.get(slug, slug.replace("-", " ").title())
            )
            dur_str = None
            try:
                p = subprocess.run(
                    [
                        "ffprobe",
                        "-v",
                        "error",
                        "-show_entries",
                        "format=duration",
                        "-of",
                        "default=noprint_wrappers=1:nokey=1",
                        str(mp3),
                    ],
                    capture_output=True,
                    text=True,
                    timeout=6,
                )
                if p.returncode == 0 and p.stdout.strip():
                    sec = float(p.stdout.strip())
                    dur_str = f"{int(sec)//60}:{int(sec)%60:02d}"
            except Exception:
                pass
            track = {
                "performer": perf_name,
                "slug": slug,
                "path": f"./media/audio/{folder_name}/{mp3.name}",
                "sizeBytes": mp3.stat().st_size,
                "title": info["query"] if info else f"{w['bwv']} — {perf_name}",
                "duration": dur_str,
            }
            attach_local_audio(w, track)
            linked += 1

    save_catalog(data_dir, works)
    print(f"[sync-audio] Linked {linked} local MP3 tracks into bwv_catalog.json")
    return linked
