# MARIC TAGESZEITUNG

*Unabhängig. Informiert. Hintergründig.*

Private digitale Qualitätszeitung – Entwicklungsphase 1 (visuelle Website mit **Beispieldaten**).

> Alle Inhalte sind frei erfundene Beispieldaten. Es werden keine echten Nachrichten angezeigt.

## Lokal starten

Voraussetzung: Node.js 20 oder neuer.

```bash
npm install        # Abhängigkeiten installieren (einmalig)
npm run dev        # Entwicklungsserver → http://localhost:3000
```

Produktionsversion testen:

```bash
npm run build
npm start          # → http://localhost:3000
```

## Seiten

| Route | Inhalt |
|---|---|
| `/` | Startseite mit Hauptgeschichte, Neuesten Nachrichten, Rubriken, Analysen, Archiv |
| `/schweiz`, `/basel`, `/international`, `/politik`, `/wirtschaft`, `/finanzen`, `/technologie`, `/wissen`, `/gesellschaft`, `/hintergrund` | Ressortseiten |
| `/artikel/[slug]` | Artikelseite |
| `/archiv` | Persönliches Nachrichtenarchiv |

## Struktur

```
src/
├── app/                      Seiten (Next.js App Router)
│   ├── layout.tsx            Grundlayout, Schriften
│   ├── globals.css           Design-Tokens (Farben, Schriften)
│   ├── page.tsx              Startseite
│   ├── [ressort]/page.tsx    Ressortseiten
│   ├── artikel/[slug]/       Artikelseiten
│   ├── archiv/               Persönliches Archiv
│   └── not-found.tsx         404-Seite
├── components/
│   ├── layout/               Kopf, Logo, Navigation, Uhr, Eilmeldungen, Fusszeile, Demo-Hinweis
│   ├── home/                 Hauptgeschichte, Neueste Nachrichten, Rubriken, Analysen, Archiv
│   ├── article/              Teaser, Bild, Meta-Zeile, Merken-Knopf, Beispiel-Kennzeichnung
│   └── ui/                   Container, Rubrikenkopf
└── lib/
    ├── types.ts              Datentypen
    ├── ressorts.ts           Ressort-Definitionen
    ├── articles.ts           Datenzugriff (später Supabase)
    ├── archive.ts            Archiv (Phase 1: Browser-Speicher)
    ├── format.ts             Datum, Uhrzeit, Lesezeit
    ├── data/demo-articles.ts BEISPIELDATEN
    ├── supabase/             Konfiguration + Schema-Entwurf
    └── ai/claude.ts          Vorbereitung Claude API (server-only)
```

## Nächste Phasen

- **Supabase:** `@supabase/supabase-js` installieren, `.env.local` nach `.env.example` anlegen, `src/lib/supabase/schema.sql` ausführen, Funktionen in `src/lib/articles.ts` umstellen.
- **Claude API:** `@anthropic-ai/sdk` installieren, `ANTHROPIC_API_KEY` setzen, `src/lib/ai/claude.ts` implementieren.

## Online-Veröffentlichung (GitHub Pages)

Der Workflow `.github/workflows/deploy-pages.yml` baut bei jedem Push auf `main` eine statische Version und veröffentlicht sie.
Einmalig nötig: Repository → **Settings → Pages → Source: „GitHub Actions“**.
Bei einem kostenlosen GitHub-Konto funktioniert Pages nur mit öffentlichen Repositories.

## Nachrichtenquellen (RSS)

Vor jedem Bau lädt `npm run feeds` (Script `scripts/fetch-feeds.mjs`) die Feeds aus `scripts/feed-sources.mjs`
und schreibt `src/lib/data/live-feed.json`. Übernommen werden nur Schlagzeile, kurzer Anriss, Zeit, Quelle, Link und das
Vorschaubild, das der Verlag im Feed mitliefert. Bilder werden nicht kopiert, sondern direkt vom Verlag geladen
(mit Vermerk „Bild: …“). Der Volltext bleibt beim Verlag. Auf GitHub läuft das stündlich automatisch.

Lokal: `npm run feeds` und danach `npm run dev`. Ohne Feed-Daten zeigt die Website die Beispieldaten.
Neue Quelle hinzufügen: Eintrag in `scripts/feed-sources.mjs` ergänzen.

## KI-Zusammenfassungen (Claude)

`npm run summaries` (Script `scripts/summarize.mjs`) lässt Claude aus den Schlagzeilen und Anrissen der letzten
18 Stunden die bis zu 8 wichtigsten Themen bündeln und zusammenfassen («Das Wichtigste in Kürze», Seite `/kurz`).
Grundlage sind nur die öffentlichen Feed-Daten, keine Volltexte. Jede Zusammenfassung ist als KI-Text gekennzeichnet
und verlinkt alle Originalquellen.

Einrichtung auf GitHub (Repository → Settings → Secrets and variables → Actions):

| Name | Art | Bedeutung |
|---|---|---|
| `ANTHROPIC_API_KEY` | Secret | API-Schlüssel von console.anthropic.com (Pflicht) |
| `CLAUDE_MODEL` | Variable | Modell, Standard `claude-haiku-5-5` (günstig); `claude-opus-5-5` für die beste Qualität |
| `SUMMARY_INTERVAL_HOURS` | Variable | Höchstens alle X Stunden neu zusammenfassen, Standard `1` |
| `MONTHLY_BUDGET_USD` | Variable | Kostenlimit pro Monat, Standard `15` |

Ohne Schlüssel bleibt die Website unverändert; die Bereiche für Zusammenfassungen werden dann ausgeblendet.
