# Fire Chess (Android 13 • Stockfish 19 NNUE)

Offline Android 13 (`targetSdk 33`, `minSdk 26`, `arm64-v8a`) šahovska aplikacija sa službenim ugrađenim **Stockfish 19 NNUE** engineom (`sf_19`), originalnim **Fire Chess UI-jem** i svim proširenim bazama i značajkama iz **Chess-M2**.

## Značajke (`v1.2.0`)
- **Stockfish 19 NNUE (nativni ARM64 UCI bridge)** — 100% offline; `Skill Level 0–20` (`Max 3500+`), opcionalni `UCI_LimitStrength` + `UCI_Elo` (`1320–3190`), `Threads` (`1–4`), `Hash` (`16–128 MB`), `MultiPV` (Top 3 linije), `UCI_ShowWDL` (W/D/L %), `UCI_Chess960` i živa analiza u Game Reviewu.
- **1,000 Lichess zagonetki (`lichess_puzzles.json`)** — višepotezne zagonetke s automatskim potezom protivnika, temama (`Forks`, `Pins`, `Endgames`, `Mates in 1/2`, `Back-Rank`, `Sacrifices`, `Kingside`), Puzzle Rush (3:00) i praćenjem neuspjelih zagonetki.
- **717 slavnih partija (`famous_games.json`)** — kolekcije (Fischer, Euwe, Tal, Carlsen, Nakamura, Caruana, Firouzja, Gukesh, Nepomniachtchi, Immortal Classics) s pretragom i direktnim otvaranjem u Game Reviewu.
- **3,865 ECO otvaranja (`eco_openings.tsv`)** — A–Z pretraga i prikaz linija u *Learn & Opening Explorer*.
- **Board Vision (30s / 60s)** — trener brzine prepoznavanja koordinata s preciznošću i spremljenim rekordima.
- **Pravi Scharnagl Chess960 (#0–#959)** + `Custom Time Control` + *Face-to-Face* rotacija crnih figura u *Pass & Play*.
- **In-App PGN/FEN Buffer & Android Share Sheet** — trajno spremljene pozicije/partije (`All`/`FEN`/`PGN`), brzo učitavanje, igranje iz FEN-a i dijeljenje putem sustava.
- **Game Review nadogradnje:** `Inaccuracy (?!)`, *Auto-Play* reprodukcija, taktičke oznake motiva i SVG strelice poteza/savjeta na ploči.
- **Audio, haptics, TTS i pristupačnost:** različiti SFX zvukovi, vibracija, Android `TextToSpeech` najava poteza, toggle za koordinate, Accessibility Mode, **6 tema ploče**, **4 SVG seta figura** i **12 jezika** (`en`, `hr`, `sr`, `de`, `fr`, `it`, `es`, `ru`, `cs`, `pl`, `hi`, `zh`).

## Preuzimanje
- **Release APK (`v1.2.0`):** `releases/Fire-Chess-v1.2.0-Stockfish19.apk` (**76,50 MiB**, `versionCode 4`, potpisano release ključem `v2`/`v3`).
- Nadograđuje `v1.0.0` i `v1.1.0` izravno bez brisanja spremljenih podataka.

## Izgradnja Release APK-a
```bash
./build_release_apk.sh
```

## Licence
- **Stockfish 19:** GPL-3.0 (`app/src/main/assets/STOCKFISH_LICENSE.txt`)
- **Baze zagonetki, slavnih partija i ECO otvaranja:** preneseno iz [voyagersquare/Chess-M2](https://github.com/voyagersquare/Chess-M2).