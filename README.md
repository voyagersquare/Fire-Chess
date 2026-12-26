# Fire Chess (Android 13 • Stockfish 19 NNUE)

Offline Android 13 (`targetSdk 33`, `minSdk 26`, `arm64-v8a`) šahovska aplikacija sa službenim ugrađenim **Stockfish 19 NNUE** engineom (`sf_19`).

## Glavne značajke
- **Stockfish 19 NNUE (nativni ARM64 UCI bridge)** — 100% offline, bez sporog WebAssemblyja; podržava 5 razina jačine (`Lvl 1` do `Max 3500+ Elo`), živu evaluacijsku traku (`cp` / `M#`), automatski broj threadova i stvarnu analizu u **Game Review** ekranu. *(Automatski fallback na lokalni JS minimax ako uređaj nije ARM64.)*
- **10 ekrana izrađenih po referentnim dizajnima:** Home (donut grafikon), Play Lobby, Active Board, Game Review (eval traka, čipovi poteza, coach savjet, Advantage Graph), Puzzles Hub + Puzzle Rush (3:00), Opening Explorer & Najdorf lekcija, Tournaments & Live, Profile (12-mjesečni Elo graf), Settings (4 teme ploče + 4 SVG seta figura) i Board Editor.
- **Vektorski SVG setovi figura:** `Neo`, `Merida`, `Alpha`, `Classic`.
- **Android 13 podrška:** `targetSdk 33`, `extractNativeLibs="true"`, predictive back (`enableOnBackInvokedCallback="true"`), tamne trake sustava i adaptive + monochrome ikona.

## Preuzimanje
- **Release APK s ugrađenim Stockfish 19 (`v1.1.0`):** `releases/Fire-Chess-v1.1.0-Stockfish19.apk` (`~76.2 MiB`, potpisano release ključem `v2`/`v3`).
- Nadogradnja iz `Fire-Chess-v1.0.0.apk` radi izravno (isti paket i isti potpis, `versionCode 3`).

## Izgradnja Release APK-a
```bash
./build_release_apk.sh
```
Skripta automatski preuzima službeni `stockfish-android-arm64-universal.tar.gz` (`sf_19`) ako nedostaje u `build/jniLibs/arm64-v8a/libstockfish.so`, pakira ga, poravnava i potpisuje APK vašim privatnim keystoreom (`KS_PATH`, `KS_PASS`, `KEY_ALIAS`).

## Licenca za engine
Stockfish 19 uključen je pod licencom **GPL-3.0** (`app/src/main/assets/STOCKFISH_LICENSE.txt`). Izvor: https://github.com/official-stockfish/Stockfish/releases/tag/sf_19