# TORNEI — Multi-Sport App (PWA + Android & iOS via Capacitor)

App mobile-first **100% offline** per gestire tornei di **Mini Tennis**, **Ping Pong** e **Beach Tennis**, disponibile come:
- **App Nativa Android** (`.apk` installabile direttamente sul telefono, senza Play Store)
- **App Nativa iOS** (progetto Xcode installabile localmente su iPhone/iPad, senza App Store)
- **Web App / PWA** installabile da browser in un singolo file `index.html` autonomo con icone SVG inline.

---

## Funzionalità Principali (v4)

### Sport & Regole Personalizzabili
- **Mini Tennis**: tie-break personalizzabile a **7, 10 o 15 punti** (vantaggi da 2), gestione falli con annullamento, input rapido o manuale.
- **Ping Pong**: **11 o 21 punti**, rotazione automatica della battuta (ogni 2 o 5 punti, e a ogni punto ai vantaggi), **sorteggio battuta iniziale** (testa/croce), correzione/riapertura anche a partita conclusa.
- **Beach Tennis**: set a **4 game (corto)** o **6 game (standard)**, **1 Set**, **Best of 3** o **Best of 3 con Super Tie-Break a 10**, opzione **No-Ad (punto secco al 40-40)**, indicatore servizio, **avviso Cambio Campo** ai game dispari e **Undo completo** passo-passo attraverso game, tie-break, set e fine partita.

### Modalità di Gioco & Formati Torneo
- **Singolo (1v1)**, **Doppio Coppie Fisse (2v2)** e **Doppio Americano (2v2 a rotazione compagni con classifica individuale)**.
- **Girone all'Italiana** (con Andata & Ritorno e badge esplicito **Riposo / BYE** per ogni giornata).
- **Tabellone Eliminazione Diretta (KO)** (3–8 partecipanti con BYE automatici al 1° turno e avanzamento automatico dei vincitori fino alla Finale).
- **Girone + Fase Finale (Playoff)** (al termine del girone genera Semifinali e Finale direttamente nel torneo).
- **Nome torneo** personalizzabile, **gestione Forfait / Ritiro (WO)** e blocco automatico della rosa a torneo avviato.

### UX da Bordo Campo & Funzioni Native (Capacitor)
- **Segnapunti a Schermo Intero** (pulsanti giganti `+1` per lato, Undo rapido, indicatore battuta/cambio campo).
- **Schermo sempre acceso** (`@capacitor-community/keep-awake` nativo + Web Wake Lock API).
- **Vibrazione / Haptics nativa** (`@capacitor/haptics` anche su iOS + `navigator.vibrate` sul web).
- **Annuncio vocale punteggio** offline in italiano (`speechSynthesis`).
- **Modalità "Sole Fortissimo" (Alto Contrasto)** con Status Bar sincronizzata e logo adattivo.
- **Toast non bloccanti** (zero `alert()` nativi), safe-area per notch/Dynamic Island e schermata **Podio celebrativa** a fine torneo.

### Statistiche, ELO, Storico & Condivisione
- **Ranking ELO storico** (`K=32`) con top rating, miglior Win%, striscia record e rivalità più giocata.
- **Grafici SVG responsive** filtrabili per sport (Singola Partita, Per Giocatore, Aggregato Torneo, Globale Singolo, Scontro Diretto).
- **Storico tornei espandibile** con tabellini completi, condivisione e **eliminazione singolo torneo**.
- **Condivisione Card Immagine PNG** generata offline via `<canvas>` + condivisione testo nativa (`@capacitor/share` / Web Share API).
- **Export / Import JSON** (con scelta **Sovrascrivi** oppure **Unisci allo storico / Merge**) e **Codice Rapido (`TORNEI1:...`)** per trasferire i tornei via chat senza file.
- Salvataggio persistente su `localStorage` + `@capacitor/preferences` (schema v4 con migrazione automatica da v2/v3).

---

## Comandi di Sviluppo & Test

```bash
# Installa dipendenze Capacitor
npm install

# Esegui la suite di test automatici (7 batterie complete)
npm test

# Sincronizza i file web in dist/ e nei progetti nativi android/ e ios/
npm run cap:sync

# Rigenera icone e splash screen nativi Android & iOS da assets/
npm run cap:assets
```

---

## Come Installare su Android (senza Play Store)

### Opzione A — Con Android Studio sul PC
1. Installa [Android Studio](https://developer.android.com/studio) (include Android SDK e JDK 21).
2. Esegui `npm run cap:android` (apre la cartella `android/` in Android Studio).
3. Collega il telefono via USB (con *Debug USB* attivo) e premi **Run**, oppure vai su **Build → Build Bundle(s) / APK(s) → Build APK(s)** e copia il file `app-debug.apk` sul telefono.

### Opzione B — Build Cloud gratuita su GitHub Actions (senza installare Android Studio)
1. Carica il repository su GitHub (anche privato).
2. Vai nella tab **Actions → Build Mobile (Android APK & iOS Archive) → Run workflow**.
3. Scarica l'artifact **`TORNEI-android-debug-apk`** (`app-debug.apk`) e installalo direttamente sul telefono Android.

---

## Come Installare su iPhone / iPad (senza App Store)

1. Su un **Mac** con Xcode installato (gratuito dall'App Store):
   ```bash
   npm install
   npm run cap:sync
   cd ios/App && pod install
   npx cap open ios
   ```
2. In Xcode seleziona il target `App` → **Signing & Capabilities** → scegli il tuo **Apple ID personale gratuito** (non serve l'abbonamento da \$99/anno).
3. Collega l'iPhone via cavo e premi **Run (▶)** per installarla direttamente sul dispositivo (su iPhone poi autorizza il profilo in *Impostazioni → Generali → VPN e gestione dispositivi*).
4. In alternativa, puoi usare l'app su iOS anche subito via **Safari → Condividi → Aggiungi a schermata Home** (PWA 100% offline).
