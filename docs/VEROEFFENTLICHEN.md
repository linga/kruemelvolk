# Krümelvolk im Microsoft Store veröffentlichen

Stand: 31.12.2026 · Diese Datei im Repo ist die maßgebliche Fassung. Aufbau wie bei Keyfever.

## Überblick

| Was | Stand |
| --- | --- |
| Spiel 3.12.0 mit zwanzig Missionen, Freiem Spiel und Ameisenstadt | fertig |
| Läuft offline, installierbar als App (Manifest, Service Worker, Icons) | fertig |
| Datenschutzseite (Deutsch, Englisch) | fertig, bitte lesen |
| Je zehn Bilder (1920 × 1080) und Store-Texte auf Deutsch und Englisch | fertig, englische Texte bitte gegenlesen lassen |
| Automatische Tests, laufen bei jedem Upload | fertig |
| Öffentlich im Netz | https://linga.github.io/kruemelvolk/ |
| Selbst auf Windows ausprobieren | **Schritt 1** |
| Name im Partner Center reservieren | **Schritt 2** |
| App-Paket erzeugen und einreichen | **Schritte 3 und 4** |

Diese Schritte brauchen dein Konto oder deine Entscheidung. Nichts davon ist schon passiert.

## Schritt 1: Als App ausprobieren
- [ ] https://linga.github.io/kruemelvolk/ in Edge auf dem Windows-PC öffnen. Rechts in der Adressleiste **App installieren** anklicken.
- [ ] Eine Mission, das Freie Spiel und die Ameisenstadt kurz spielen. Ton an, Fenster klein und groß ziehen, Vollbild testen.
- [ ] Internet ausschalten, App schließen und neu starten. Sie muss trotzdem laufen.
- [ ] `privacy.html` lesen. Dort stehen dein Name und humpertgames@proton.me, übernommen von der Keyfever-Seite. Das ist ein sorgfältiger Entwurf, keine Rechtsberatung.
- [ ] Namen „Krümelvolk“ im Register prüfen: https://register.dpma.de und https://www.tmdn.org/tmview

## Schritt 2: Namen reservieren
Das Entwicklerkonto ist dasselbe wie für Keyfever.
- [ ] Im [Partner Center](https://partner.microsoft.com/dashboard/apps-and-games/overview): **Apps and games → + New product → Game**, Name **Krümelvolk**.
- [ ] Unter **Product management → Product Identity** drei Werte kopieren: **Package ID**, **Publisher ID**, **Publisher display name**. Die Package ID ist eine andere als bei Keyfever.

## Schritt 3: App-Paket mit PWABuilder
- [ ] [pwabuilder.com](https://www.pwabuilder.com) öffnen, `https://linga.github.io/kruemelvolk/` eintragen, **Start**. Manifest, Service Worker und Icons sollten grün sein.
- [ ] **Package For Stores → Windows → Generate Package**, die drei Werte aus Schritt 2 eintragen, Version `1.0.0`.
- [ ] ZIP herunterladen und entpacken. In den Store kommt nur das `.msixbundle`. Das `.sideload`-Paket ist zum Testen auf dem eigenen PC.

## Schritt 4: Einreichen

| Bereich | Eintrag |
| --- | --- |
| Pricing and availability | **Free**, öffentlich. Märkte: Deutschland, Österreich, Schweiz, Liechtenstein, Luxemburg. Oder alle Märkte, denn Spiel und Eintrag gibt es auch auf Englisch |
| Properties | Kategorie **Games**, Unterkategorie Strategy oder Educational. Personenbezogene Daten: **Nein**. Datenschutz-URL: https://linga.github.io/kruemelvolk/privacy.html · Website: https://linga.github.io/kruemelvolk/ · Support: humpertgames@proton.me |
| System requirements | Mindestens 4 GB Arbeitsspeicher. Empfohlen 8 GB und eine Grafikkarte mit WebGL 2. Maus oder Touch, Tastatur optional |
| Age ratings (IARC) | Ehrlich ausfüllen, siehe unten |
| Packages | `.msixbundle` hochladen. Grund für *runFullTrust*: `Needed for PWA Hosted App model, created by pwabuilder.com` |
| Store listings | Texte aus `STORE-TEXTE.md`, Bilder `screenshots/1-…` bis `10-…` (Englisch: `screenshots/en/`), Logo `store/kachel-300.png` |
| Notes for certification | siehe unten |

**Fragebogen zur Altersfreigabe.** Anders als bei Keyfever gibt es hier Kämpfe:
- Gewalt: **ja, milde**. Ameisen kämpfen gegen Käfer, Spinnen und andere Ameisen, Ameisenbär, Specht, Spinnen und andere Räuber packen und fressen sichtbar Ameisen. Es sind Tiere, keine Menschen. Kein Blut, keine Verletzungen im Bild, Verluste zeigt ein kleines Kreuz.
- Angst, Sprache, Sex, Drogen, Glücksspiel: **nein**.
- Online-Spiel, Chat, Teilen von Standort oder Daten, Käufe, Werbung: **nein**.

Welche Stufe daraus wird, entscheidet der Fragebogen.

**Notes for certification** (zum Kopieren):
```text
Real-time strategy game about an ant colony for children and families. The game starts in English on English devices (switch: "DE/EN" button on the title screen). No account, no ads, no purchases, no data collection. Works offline after the first start. To test quickly: on the title screen press "Ant City", then "Let's Go". Tap food to send ants, "Build" to build, the menu button (top right) for settings.
```

- [ ] Alle Bereiche ausgefüllt, **Submit to the Store** gedrückt
- [ ] Prüfung abwarten. Bei einer Ablehnung den Text aus dem Partner Center hier einfügen und fragen.

## Updates später
Änderungen am Spiel brauchen keine neue Einreichung, die Store-App lädt das Spiel von GitHub Pages.
1. Ändern, `python tests/release.py`, `python tests/gruendlich.py` und `python tests/browsertest.py` laufen lassen.
2. Nummer in `version.js` und `README.md` hochzählen.
3. Nach `main` hochladen. Die App holt sich die neue Fassung im Hintergrund und zeigt sie beim übernächsten Start.

Nur wenn sich Name, Icon oder Store-Texte ändern, ist eine neue Einreichung nötig.

## Bekannte Grenzen
- Automatisch getestet in Chromium (Edge und Chrome), in Teilen auch in Firefox und WebKit (Safari). Auf einem echten iPhone ist es ungeprüft.
- Der Spielstand liegt nur auf dem Gerät. Zum Umziehen: „Mehr“ → „Spielstand als Datei sichern“.
- Die Biologie-Texte hat noch keine Fachperson gegengelesen.
