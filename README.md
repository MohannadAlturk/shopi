# Shopify AI Editor

Mac Desktop-App (Electron + React) für Lang Consulting GmbH. Bearbeitet Shopify Theme-Dateien per Claude Code, zeigt Live-Output wie ein Terminal, und pusht Änderungen nach Bestätigung automatisch nach Git.

## Voraussetzungen

- **Node.js** (für Entwicklung/Build)
- **Claude Code CLI** installiert (`claude` im PATH, z. B. `/usr/local/bin/claude` — prüfen mit `which claude`)
- Einmalig **`claude login`** im Terminal ausführen und mit dem Claude-Abo (Pro/Max) anmelden. Alternativ kann ein Anthropic API Key im Setup-Screen der App eingegeben werden — dann ist `claude login` nicht nötig, es fällt aber die Abo-Nutzung weg und es wird über die API abgerechnet.
- Der zu bearbeitende Shop-Ordner muss bereits ein **Git-Repository** sein (mit Remote), sonst schlägt der Push-Schritt fehl.

## App starten (fertig installiert)

1. Passende `.dmg` aus `release/` öffnen (`Shopify AI Editor-1.0.0.dmg` für Intel, `-arm64.dmg` für Apple Silicon)
2. App in den `Applications`-Ordner ziehen
3. Aus `Applications` starten. Da die App **nicht signiert** ist, blockiert macOS Gatekeeper beim ersten Start — dann **Rechtsklick auf die App → Öffnen → nochmal Öffnen bestätigen**. Danach lässt sie sich normal per Doppelklick starten.

## Entwicklung

```bash
npm install
npm run dev:electron
```

Startet Vite-Devserver + Electron mit offenen DevTools und Hot Reload. Änderungen an `src/` werden live übernommen, Änderungen an `electron/*.ts` bauen automatisch neu und starten die App neu.

## Neu bauen (.dmg)

```bash
npm run package:mac
```

Baut React + Electron-Main-Prozess und packt beide Architekturen (Intel x64 + Apple Silicon arm64) als `.dmg` nach `release/`.

**Bekannter Flake:** Wenn `electron-builder` beim gleichzeitigen Bauen beider Architekturen mit `hdiutil detach ... Exit code: 1` abbricht (macOS-eigener DMG-Mount-Bug, kein Code-Problem), Architekturen einzeln bauen:

```bash
# in electron-builder.config.js kurz auf eine Architektur reduzieren, z.B.:
#   { target: 'dmg', arch: ['arm64'] },
npx electron-builder -c electron-builder.config.js --mac
# danach in der config wieder auf ['x64', 'arm64'] zurückstellen
```

## Architektur

```
electron/
├── main.ts          # Fenster, PATH-Fix für Finder-gestartete Apps
├── preload.ts        # IPC-Bridge (contextBridge) zwischen Main- und Renderer-Prozess
└── handlers/
    ├── claude.ts      # spawnt `claude --print --output-format stream-json`, parst Events
    ├── git.ts         # add/commit/push via simple-git
    ├── files.ts       # Datei lesen + Datei-Anhang-Dialog
    └── shop.ts         # Shop-Ordner + API-Key (electron-store, Klartext)
src/
├── pages/            # Setup, Editor, History
└── components/       # PromptInput, LiveOutput, ConfirmBar, DiffViewer, ...
```

`electron-builder.config.js`: Output-Verzeichnis ist bewusst `release/` (nicht `dist/`), weil `dist/` bereits der Vite-Build-Output ist — electron-builder schließt sein eigenes Output-Verzeichnis automatisch von der Paketierung aus, eine Kollision hätte einen leeren App-Bundle zur Folge. Die npm-Scripts rufen `electron-builder` deshalb immer mit `-c electron-builder.config.js` auf, sonst wird die Config gar nicht geladen.

## Bekannte Stolpersteine

- **`spawn claude ENOENT`** in der installierten App, obwohl es im Dev-Modus funktioniert: Apps, die per Doppelklick aus dem Finder gestartet werden, bekommen von macOS nicht das PATH der Login-Shell (kein `/usr/local/bin`, wo `claude` meist liegt). `main.ts` liest das Shell-PATH deshalb beim Start einmal selbst aus.
- **Claude öffnet vim/hängt sich auf:** Falls Claudes Bash-Tool z. B. `git commit` ohne `-m` ausführt, würde das normalerweise den `$EDITOR` öffnen — im headless-Subprozess ohne Terminal führt das zum Hängenbleiben. `claude.ts` setzt deshalb `GIT_EDITOR=true`, `EDITOR=true`, `PAGER=cat` etc. für den Claude-Subprozess.
- **`--dangerously-skip-permissions`:** Claude fragt nicht einzeln nach Bestätigung für jede Aktion (Datei schreiben, Bash-Befehl etc.) — das ist bei `--print`/headless-Betrieb notwendig, da es keine interaktive Rückfrage geben kann. Transparenz kommt stattdessen über die Live-Anzeige (`LiveOutput.tsx`), die jeden Schritt (gelesene/geschriebene Dateien, exakte Bash-Befehle, Ergebnisse) live zeigt.
- **API Key wird im Klartext gespeichert** (`electron-store`, keine Verschlüsselung/Keychain) — bewusste Entscheidung wegen ESM-Problemen mit `keytar`. Für Kunden-Auslieferung ggf. nochmal bewerten.
