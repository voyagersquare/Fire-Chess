# Fire Chess (Android 7–16 • Stockfish 19 NNUE • Online Servers)

Android 7.0–16 (`minSdk 24`, `targetSdk 36`, `arm64-v8a`) šahovska aplikacija s nativnim ugrađenim **Stockfish 19 NNUE** engineom (`sf_19`), originalnim **Fire Chess UI-jem**, stvarnim **online igranjem na besplatnim serverima**, **povećanim Study prikazom s treniranjem od 1. poteza**, **svih 3.865 ECO lekcija** i **pravim live Lichess TV-om**.

## Značajke (`v1.4.0`)
- **Online igranje na besplatnim serverima:**
  - **Lichess.org** — službeni Board API (osobni token: *Seek Match*, *Challenge Friend*, *Lichess Server AI*, nastavak aktivnih partija) + **besplatni Instant Open Challenge bez računa** + *Quick Play Anon* portal.
  - **FICS (`freechess.org:5000`)** — nativni TCP klijent s **1-tap Guest prijavom bez registracije**, popisom otvorenih igara (`sought`), `Post Seek` i igranjem uživo izravno na Fire Chess ploči (Style 12).
  - **PlayStrategy.org** — besplatni open-source Lichess fork (Board API + Web portal).
  - **More Servers Portal:** ugrađeni brzi pristup za **Lichess.org**, **FreeChess.club**, **PlayStrategy.org**, **PyChess.org** i **Chess.com**.
  - Automatska *Fair Play* zaštita (isključuje lokalni Stockfish eval/strelice tijekom live online partija protiv ljudi).
- **Opening Explorer & Study (povećana ploča + treniranje od 1. poteza):**
  - Puna interaktivna 8×8 ploča koja uvijek kreće od **1. poteza (početna pozicija)** s dodirom, okretanjem ploče, strelicom savjeta (`💡 Hint`), korak nazad/naprijed i prebacivanjem na partiju protiv **Stockfish 19**.
  - Live **Lichess Masters Explorer** (3M+ majstorskih partija) s trenutnim offline **3,865 ECO** stablom.
  - **Guided Lessons za SVA dostupna otvaranja:** **141 obitelj otvaranja** (`A00–E99`) + **svih 3.865 ECO linija**, filtriranje po ECO volumenu (`A/B/C/D/E`), pretraga, strateška objašnjenja za svaki potez, interaktivno treniranje od 1. poteza kao Bijeli ili Crni i praćenje napretka od `0%`.
- **Live Lichess TV (uživo bez bugova):**
  - Stvarni NDJSON stream (`api/tv/{channel}/feed`) za **svih 16 kanala** (uključujući `Top Rated`, `Rapid`, `Blitz`, `Bullet`, `Classical`, `Chess960` i varijante) s živim satovima, zadnjim potezom, okretanjem ploče i čistom **Stockfish 19** analizom.
- **Stockfish 19 NNUE + Chess-M2 offline baze:** `Skill Level 0–20` (`Max 3500+`), `UCI_Elo` (1320–3190), `Threads`, `Hash`, `MultiPV` Top 3, `WDL %`, **1.000 Lichess zagonetki**, **717 slavnih partija**, **Board Vision (30s/60s)**, **Scharnagl Chess960 #0–#959**, **Saved PGN/FEN Buffer**, **haptics**, **TTS**, **12 jezika** i čisti profil koji kreće od **`0`**.

## Preuzimanje
- **Release APK (`v1.4.0`):** `releases/Fire-Chess-v1.4.0-Stockfish19.apk` (`versionCode 6`, `minSdk 24`, `targetSdk 36`, potpisano release ključem `v2`/`v3`).
- Nadograđuje `v1.0.0–v1.3.0` izravno bez brisanja podataka.

## Izgradnja
```bash
./build_release_apk.sh
```