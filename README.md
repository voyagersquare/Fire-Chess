# Fire Chess (Android 13)

Offline Android 13 (`targetSdk 33`, `minSdk 26`) šahovska aplikacija izrađena iz priloženog koda.

## Što je uključeno
- **Šahovska ploča** s povlačenjem (drag & drop) i dodirom, legalnim potezima, premove redom, promocijom pješaka, evaluacijskom trakom, satovima i pregledom poteza (`|<`, `<`, `>`, `>|`, *Play from Here*).
- **Lokalni AI (minimax + alfa-beta)** koji radi 100% offline s bundled `chess.min.js` (0.10.3), plus *Pass & Play* način.
- **Zagonetke (Puzzles)** s uputom i praćenjem bodova.
- **Uređivač ploče (Board Editor)** s paletom figura, brisanjem i pokretanjem proizvoljne pozicije.
- **PGN / FEN** izvoz i uvoz te spremanje stanja i rejtinga u `localStorage`.
- **Android 13 integracija**: `targetSdk 33`, tamne status/navigation trake, `enableOnBackInvokedCallback` (predictive back) i adaptive + monochrome ikona.

## Što je popravljeno u izvornom kodu
- Vraćeni nedostajući JS template literali (`` `...` ``), regexi (`-?\d+`), Python sintaksa i `<!DOCTYPE html>` u [`web/build.py`](web/build.py).
- Zamijenjen neispravni vanjski CDN link (`cloudflare.com`) lokalnim offline [`app/src/main/assets/chess.min.js`](app/src/main/assets/chess.min.js).
- Uklonjen neispravan `importScripts('jsdelivr.net')` worker poziv kako bi lokalni AI radio odmah bez grešaka i bez potrebe za `INTERNET` dozvolom.
- Dodan `window.handleAndroidBack()` za prirodnu navigaciju Android tipkom *Back*.

## Izgradnja APK datoteke

### Brzi offline build (Android SDK CLI alati)
```bash
./build_apk.sh
```
Izlaz: `build/Fire-Chess-debug.apk` (potpisano v2/v3 debug ključem, spremno za instalaciju na Android 8.0–13+).

### Android Studio / Gradle
Projekt također sadrži standardne Gradle datoteke (`settings.gradle`, `build.gradle`, `app/build.gradle`) pa ga možete izravno otvoriti u Android Studiju.