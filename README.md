# Krümelvolk 3D

Zwanzig Missionen durch ein Ameisenjahr, erzählt in fünf Kapiteln. Siebzehn davon spielen oben in einer 3D-Welt, „Die Königin“, „Der Bau wächst“ und „Sommerregen“ zeigen den Bau im Schnitt.

| Mission | Worum es geht | Was man übt |
|---|---|---|
| 1 Die Königin | Nest gründen, Töchter großziehen | Kraft einteilen, Malnehmen |
| 2 Erste Arbeiterinnen | Futter holen, Gruppen lenken | Brüche, Teilen |
| 3 Der Bau wächst | Kammern planen, Arbeit verteilen | Fläche, Einmaleins |
| 4 Die Läuseherde | Honigtau holen, Herden schützen | Mengen pro Minute, Symbiose |
| 5 Sommerregen | Brut vor dem Wasser retten | Plätze zählen, Rest, Zeit |
| 6 Das Nachbarvolk | Trupps abwehren, Nest vertreiben | Schätzen, Vergleichen |
| 7 Hochzeitsflug | Jungköniginnen starten lassen | Diagramme lesen |
| 8 Vor dem Winter | Vorräte berechnen, Grünspecht | Malnehmen mit großen Zahlen |

Echtzeit-Strategie mit einem Ameisenvolk, für Kinder ab Klasse 3 und für Erwachsene. Version 3.13.1 mit 20 Missionen, dem Freien Spiel und der Ameisenstadt.

## Starten
`index.html` doppelt anklicken oder über den Spiel-Server öffnen. Es braucht kein Internet.

## Sprachen
Deutsch (`index.html`) und Englisch (`en.html`). Beim ersten Start entscheidet das Gerät, danach der Knopf DE/EN im Titelbild oder unter „Mehr“. Beide Fassungen teilen sich den Spielstand.
Geschrieben wird nur die deutsche Fassung. `en.html` und `en/` baut `tools/englisch.mjs` daraus mit den Übersetzungen in `tools/englisch.json`. Nach jeder Textänderung: `npm i --no-save acorn@8`, `node tools/englisch.mjs liste` zeigt fehlende Texte in `tools/neu.txt`, dann `node tools/englisch.mjs bauen`. Der Test in GitHub meldet, wenn etwas fehlt.

## Sehen und Lesen
Unter „Mehr“ und im Spielmenü: gut unterscheidbare Farben (Blau und Orange statt Grün und Rot) und große Schrift. Unabhängig davon zeigen Zeichen und Muster immer dasselbe wie die Farbe: Dreieck, Quadrat und Raute für die Völker, gestrichelte Straßen für Eiweiß, Haken und Kreuz beim Bauen und Graben.

## Missionen im Überblick
- Mission 1: Durch die Erde wischen markiert Felder zum Graben, Antippen hebt eine Markierung auf. Hungrige Larven antippen.
- Mission 3: Kammer als Rechteck aufziehen (Reihen × Felder), „Bauen“ tippen, Ameisen mit + und - auf Graben, Pflegen und Futter verteilen. Fertige Kammer antippen: Größe ansehen oder zuschütten.
- Die Einführung startet beim ersten Mal von selbst und lässt sich später im Startfenster wiederholen.
- Mission 5: Kammer antippen und dann die Zielkammer (oder hinüberziehen), dann die Zahl der Trägerinnen wählen.
- Missionen 7 und 8: Auf den Schatten eines Vogels tippen, dann laufen die Ameisen weg.

## Knobeln
Zwölf kurze Aufgaben zum Einteilen, Teilen und Rechnen mit Bronze, Silber und Gold. Vorher darf man schätzen. Die Karte des Tages ist auf jedem Gerät dieselbe (42 Karten im Wechsel), die Familie spielt sie nacheinander. Die Rangliste bleibt auf dem Gerät.

## Forscherbuch und Hinweise
Jedes Tier, das im Spiel im Bild war, bekommt eine Seite (26 Tiere), dazu gibt es 17 Abzeichen. Im Freien Spiel nennt die Hinweiszeile neuen Spielern immer nur den nächsten Schritt.

## Steuerung
Erst auswählen, dann Ziel antippen. Im Spiel steht alles unter Menü, „Steuerung“.

| Finger | Maus und Tastatur | Wirkung |
|---|---|---|
| Tippen | Linksklick | auswählen (doppelt: alle gleichen im Umkreis, dreifach: alle gleichen im Bild) |
| Ziel antippen | Rechtsklick | gehen, sammeln, angreifen, beim Bau helfen |
| Kurz halten und ziehen, oder tippen und gleich nochmal aufsetzen und ziehen | Links ziehen | Rahmen |
| 1 Finger ziehen | Rechts ziehen, Bildrand, WASD | Karte schieben |
| 2 Finger auf und zu, drehen, hoch oder runter | Rad, Mitte ziehen, Q E, R V | zoomen, drehen, neigen |
| „Danach“ | Umschalt + Rechtsklick | Aufgabe anhängen |
| „Trupp“, dann Schild antippen | Umschalt + 1 bis 9 (oder Strg), dann 1 bis 9 | Trupp bilden und zurückholen |
| | Strg + Klick oder Rahmen | zur Auswahl dazu |

Ist nichts ausgewählt, öffnet ein Tipp auf Futter oder Feinde weiter das Rechenfenster mit Vierteln und Hälften.

## Gebäude und Einheiten
Zweignest, Kinderstube, Vorratskammer, Läusegarten, Soldatenkammer und Säurehügel, dazu Kampfameisen und Säureschützinnen. Kosten, Wirkung und die erlaubten Gebäude je Mission stehen oben in `bauten.js`.

Zum Bauen muss niemand ausgewählt sein. Freie Arbeiterinnen in der Nähe übernehmen. Ist niemand frei, zieht das Spiel eine ab, die am wenigsten fehlt: nicht aus Kämpfen, nicht vom Tragen und möglichst nicht von knappem Futter.

## Zeitalter und stärkere Einheiten
Im Freien Spiel und in der Ameisenstadt hat das Nest fünf Stufen: Erdzeit, Hügelzeit, Kuppelzeit, Pilzzeit und Bergzeit. Jede sieht anders aus und bringt Neues. In den Missionen bleibt es bei drei Stufen. Kampfschule und Säureschule (im Nest) entwickeln alle Kämpferinnen weiter, bis zur Supersoldatin und Säurekanone. Jedes Zeitalter macht außerdem das ganze Volk 8 % stärker, etwas zäher und schneller, und die Arbeiterinnen sehen anders aus. Säurehügel und Säureberg lassen sich nach dem Bauen antippen und zweimal ausbauen. Namen, Preise und Wirkung stehen oben in `zeit.js`.

Verletzte heilen beim Nest, bei jedem Zweignest und am schnellsten bei der Heilkammer, solange Zucker da ist. Schwer Verletzte laufen von allein heim. Ausgewählte Ameisen lassen sich mit „Auflösen“ oder Entf aus dem Volk nehmen (zweimal drücken, mindestens drei Arbeiterinnen bleiben).

## Kampfmodus
Knopf „Kampf“ oder F: Alle Kämpferinnen sind ausgewählt. Tipp auf einen Feind greift an, Tipp auf den Boden schickt das Heer dorthin, Tipp aufs Nest holt es heim. „Angriff“ sucht den gefährlichsten Feind selbst. „Patrouille“: Punkte antippen, sie laufen reihum und greifen unterwegs alles an, auch Beutetiere. „Heilen“ schickt Verletzte zum nächsten Nest. „Trupp“ merkt sich eine Auswahl unter einer Nummer. Steht in `kampf.js`.

## Jagd
Larven, Asseln, Blattkäfer, Grillen, Regenwürmer, Schnecken und Ohrwürmer krabbeln rund um die Nester. Hundertfüßer und Wolfsspinnen sind Räuber: Sie jagen wie die Springspinne auch andere Tiere. Antippen und Ameisen schicken. Ist ein Tier, eine Spinne oder ein Käfer besiegt, tragen die Ameisen die Beute gleich heim (`jagd.js`).

## Auswahl, Trupps und Sammelpunkt
Wie in großen Strategiespielen: Doppelklick auf eine Ameise wählt alle gleichen im Umkreis, ein dritter Klick alle im Bild, ein Rahmen wählt alles darin. Unten steht für jede ausgewählte Art eine Karte mit Bild, Zahl und Leben; ein Klick darauf behält nur diese Art, mit Umschalt lässt er sie weg. Strg + 1 bis 9 merkt sich einen Trupp, Umschalt + Zahl nimmt die Auswahl dazu, die Zahl allein holt ihn (zweimal: hinspringen). Kämpferinnen entstehen in der Soldatenkammer. Mit Rechtsklick (oder „Sammeln“) bekommt sie einen Sammelpunkt.

## Tasten
Feste Tasten und die Reihenfolge für die Kacheln stehen als `TASTE` und `GITTER` in `steuer.js`. Jede Kachel zeigt ihre Taste. W, A, S, D schieben immer die Karte. F1 zeigt alle Tasten im Spiel.

## Tote Ameisen
Gefallene bleiben liegen. Eine einzelne Ameise trägt eine Tote heim, das bringt 1 Eiweiß. In der Ameisenstadt geschieht das beim automatischen Sammeln von allein. Nach drei Minuten räumt die Natur auf (`leiche` in `mission2.js`).

## Tauschpartner
Symbiosen, die es wirklich gibt, im Freien Spiel und in der Ameisenstadt (`tausch.js`). Zeichen: zwei Pfeile. Bezahlt wird mit Arbeit. Eine **Bläulings-Raupe** gibt süßen Saft (jeder vierte Tropfen ist Eiweiß), wenn vier Ameisen sie bewachen. Die Freundschaft wächst, bis nach gut drei Minuten ein blauer Falter schlüpft. Eine Schlupfwespe braucht drei Wächterinnen als Gegenwehr, sonst ist die Raupe weg. **Veilchen** geben je Samen 1 Eiweiß. Aus acht heimgetragenen Samen wächst ein neues Veilchen, höchstens fünf. Am Veilchen warten höchstens drei Trägerinnen, an der Raupe fünf, der Rest geht heim. Computervölker tauschen nicht.

## Kräfteverhältnisse
Richtwerte gegen einen Trupp aus 20 fremden Ameisen: 15 bis 20 Arbeiterinnen, 6 Kampfameisen oder 8 Säureschützinnen gewinnen. Wer aus der Ferne getroffen wird, stürmt auf die Schützinnen zu (`stuermt` in `mission2.js`), darum sind gemischte Heere am besten. Werte stehen in `KASTE` (`bauten.js`), `VOLK` (`volk.js`) und `werte` (`zeit.js`). Der Test `kraefte` prüft sie bei jeder Änderung.

## Feinde als einzelne Ameisen
Ein Trupp (`einzeln.js`) hat Weg und Ziel, gekämpft wird einzeln: `f.leute` sind Arbeiterinnen, Kampfameisen und Säureschützinnen mit eigenem Leben, `f.hp` ist ihre Summe. Drei gegen eine heißt umzingelt und geht 60 % schneller. Computervölker (`frei.js`) ziehen ein Heer auf (`aufziehen`), überfallen Straßen und Läuse (`ueberfall`) und stürmen bei Belagerung aus dem Nest (`ausfall`). Die Roten rauben oft, die Gelben wachsen stark, die Blauen setzen auf Säure. Auf Entdecker gibt es weder Heer noch Überfälle. Arbeiterinnen schaden bewachten Nestern nur zu 45 %. Der Alarmduft (Kampfleiste) ruft Helferinnen und stärkt alle im Umkreis 12 Sekunden lang.

Im Freien Spiel ist die Wiese anfangs dunkel (`sicht.js`, nicht auf Entdecker): Futter und Nester bleiben nach dem Entdecken sichtbar, fremde Ameisen nur in Sicht. Computervölker gründen ab etwa 5½ Minuten ein Zweignest (`k.zw`). Fällt eine Ameise im Kampf, ist sie oft nur verletzt (`G.wunde`) und wird heimgetragen, sobald kein Feind mehr in der Nähe ist. Alte Speicherstände ohne Sichtdaten laden mit ganz erforschter Karte.

Zu jedem Zeitalter ab der Hügelzeit gehört eine Wahl aus zwei Wegen (`G.wege`, `Wege.hat`). Im Freien Spiel gibt es vier Siege: alle Nester erobern, drei von fünf Revieren vier Minuten halten (zählt ab der Kuppelzeit), den Hochzeitsflug zwei Minuten schützen (ab der Pilzzeit) oder drei Winter mit genug Zucker im Lager überstehen (`winter.js`, `G.winter`). `karte.sieg` steht im Speicherstand, ältere Stände spielen mit „Nur Nester“ weiter. Der Stoppduft wirkt nur auf die Wegsuche des eigenen Volks (`Duefte.mit`).

## Leben der Tiere
Beutetiere schlüpfen klein, wachsen knapp drei Minuten lang und sterben nach fünf bis neun Minuten. Je größer, desto mehr Leben, Futter und Trägerinnen (`jagdZug` und `beuteD` in `jagd.js`). Wer flieht, läuft bis über den Rand der Karte (`raus` in `mission2.js`).

## Bewegung der Tiere
Beine, Flügel, Kopf und Schwanz bewegt die Grafikkarte (`GANG` in `welt3d.js`). Der Takt folgt dem wirklich gelaufenen Weg, darum rutschen die Füße nicht (`SCHRITT`).

## Duftspuren und Ernten
Jede Ameise legt Duft ab, mit Futter mehr. Er verfliegt ständig, bei Hitze und Regen schneller. Belebte Straßen werden dadurch kräftig, verlassene verblassen (`duften` in `mission2.js`). Ernten dauert: Läuse melken 1,8 s, Apfel abbeißen 1,6 s, Eis lecken 1,1 s, gemeinsam anpacken 1 s.

## Im Nest
Der runde Knopf über dem Nest, doppelt auf das Nest tippen oder K: Das Nest von innen öffnet sich, das Spiel pausiert. Jede Kammer lässt sich in drei Stufen verbessern, immer eine zurzeit. Weitere Stufen, der Nestausbau und Gebäude lassen sich einreihen. Bezahlt wird beim Einreihen, beim Zurücknehmen kommt alles zurück. Stufe 2 und 3 brauchen die passende Neststufe. Werte und Preise stehen oben in `nest.js`. Im Freien Spiel verbessern sich auch die Computervölker (Normal zweimal, Meister dreimal, Entdecker nie).

## Freies Spiel
Zufallskarte gegen 1 bis 3 Computervölker. Wer alle anderen Nester zerstört, gewinnt. Die Computervölker sammeln echtes Futter, legen Eier und bekämpfen sich auch gegenseitig. Sammeltrupps sind friedlich, bis man sie angreift. Die Roten greifen früh an, die Gelben sammeln lange, die Blauen suchen sich gern das schwächste Volk. Damit Partien nicht ewig dauern, legen die fremden Königinnen ab Minute 10 weniger Eier (nicht auf Meister). Gleiche Karten-Nummer und gleiche Einstellungen ergeben dieselbe Karte. Karten: klein 2700 × 1950, mittel 4000 × 2900, groß 5800 × 4200.

## Grafik
Unter Menü, „Grafik“: Automatisch, Ultra, Schön, Mittel, Sparsam, dazu einzelne Effekte zum Abschalten. „Automatisch“ richtet sich nach Grafikchip (falls der Browser ihn verrät), Prozessorkernen, Speicher und Bildpunkten und geht bei Rucklern Stufe für Stufe herunter.

## Leistung
Gezeichnet wird nur, was im Bild ist. Aus der Ferne und für Schatten nutzt das Spiel eine einfache Ameise (rund 240 statt 870 Dreiecke). Bildschirme mit 120 Hz bekommen 60 Bilder pro Sekunde, das Menü 30, Pause und Fenster nur 2. Ruckelt es, schaltet das Spiel in bis zu drei Stufen auf sparsamere Grafik und merkt sich das.

## Ameisenstadt
Endlos bauen ohne andere Völker, vom Lager bis zum Weltreich (600 Ameisen). Man kann nicht verlieren. Ein Tag dauert 160 Sekunden. Freie Ameisen sammeln und die Königin legt auf Wunsch von allein. Gefahren (Regen, Hitze, Winter, Ameisenbär, Grünspecht, Schuh, Laufkäfer, Springspinne, Marienkäfer) lassen sich einzeln an- und ausschalten oder unter „Stadt“ selbst auslösen. Die Stadt speichert sich alle 20 Sekunden und beim Verlassen im Browser. Es gibt einen Speicherplatz, „Speichern“ steht auch im Menü. Das Freie Spiel speichert genauso.

Karten: klein 4600 × 3340, mittel 6900 × 5000, groß 10000 × 7250. Ältere Städte behalten alles und rücken in die Mitte der größeren Karte.

Die Gefahren richten sich nach Jahreszeit, belebten Straßen und schlecht geschützten Nestern und werden stärker, wenn die Stadt gut damit fertig wird. Kleine Völker werden geschont. Unter „Nachrichten“ im Menü steht, was in der Stadt passiert ist, im Bild erscheinen nur die wichtigen Meldungen.

## Dateien
| Datei | Inhalt |
|---|---|
| `texte.js` | Alle Lesekarten, Missionen und die Schwierigkeitsstufen (zum Anpassen reicht ein Texteditor) |
| `spiel.js` | Rahmen, Menü, Mission 1, Eingabe |
| `felder.js` | Karten, Ziele und Gegner der Missionen 2, 4, 6, 7 und 8 (zum Anpassen der Schwierigkeit) |
| `steuer.js` | Auswahl, Befehle, Gesten, Maus, Tasten und die Leiste unten |
| `bauten.js` | Gebäude und Einheiten |
| `zeit.js` | Zeitalter, Einheiten-Stufen, Heilkammer, Säureberg |
| `volk.js` | Fünf Völker mit Vorteilen und besonderen Einheiten |
| `boden.js` | Was auf welchem Untergrund vorkommt, Läusepflanzen und Klettern |
| `kampf.js` | Kampfmodus |
| `alarm.js` | Gefahren anzeigen, Klänge aus der Nähe |
| `abwehr.js` | Roter Knopf bei Gefahr: Arbeit liegen lassen, angreifen, danach weiterarbeiten |
| `jagd.js` | Tiere zum Jagen, Beute heimtragen |
| `tausch.js` | Tauschpartner: Bläulings-Raupe und Veilchen |
| `einzeln.js` | Feindtrupps aus einzelnen Ameisen, Alarmduft |
| `sicht.js` | Unerforschte Wiese (Raster 64 × 64), Verwundete heimtragen, Festhalten |
| `wege.js` | Wege je Zeitalter, Eigenheiten der Völker, Siegwege Reviere und Hochzeitsflug |
| `duefte.js` | Stoppduft, Lockduft und gemalter Alarmduft |
| `gras.js` | Hohes Gras zum Verstecken, lebende Brücken der Weberameisen |
| `natuerlich.js` | Straßen reifen, Gegenverkehr, Baumaterial, Wärme, schwere Beute, Nestwälle |
| `winter.js` | Jahreszeiten im Freien Spiel, Siegweg Überwintern |
| `gelaende.js` | Hügel, Täler, Bach mit Regen, Zweigbrücke: einmal beim Start berechnet, danach nur Nachschlagen |
| `kampagne.js` | Hauptmenü: fünf Kapitel, Reihenfolge der Missionen, verbundene Schalter |
| `geschichte.js` | Figuren, Gespräche (`Rede`), Baukasten `mission()` und die Missionen 10 bis 14, `Erbe` (Kämpferinnen ziehen mit) |
| `geschichte2.js` | Missionen 15 bis 18: Igel, Picknick, Flut, Läusekarawane |
| `geschichte3.js` | Kapitel „Ein neues Jahr“: Ida wächst, fliegt und gründet ihr Volk |
| `nestplan.js` | Kammern im Nest selbst platzieren (freiwillig) |
| `szenen.js` | Szenen aus dem Tierleben: Räuber packen und fressen Beute, Gefallene kippen um |
| `altern.js` | Altern der Arbeiterinnen in der Ameisenstadt (Schalter, am Anfang aus) |
| `knobel.js`, `knobelmass.js` | Knobelaufgaben und Karte des Tages; die Medaillengrenzen misst `tests/knobelmass.py` |
| `ratgeber.js` | Schritt-für-Schritt-Hinweise und aufgeräumte Bauliste im Freien Spiel |
| `sammelbuch.js` | Forscherbuch: Tierseiten (`TIERE`), Abzeichen, Reiter |
| `schnitt3d.js` | Missionen 1, 3 und 5 räumlich: Schnitt durch die Erde. Nur Zeichnen, ohne WebGL greift die flache Fassung (`flach()`) |
| `stil.css` | Schlanker Stil für alle Menüs, liegt über `style.css` und `ui.css` |
| `rundgang.js` | Einführung in der Ameisenstadt |
| `app.js` | Offline-Speicher, Spielstand als Datei, Vollbild, Fehler abfangen |
| `ui.css` | Aussehen der Oberfläche (Farben, Knöpfe, Titelbild), liegt über `style.css` |
| `vorspann.js` | Lebendes Titelbild und Vorspann, beides aus dem echten Spiel |
| `titel.js` | Titelbildschirm |
| `version.js` | Versionsnummer, einzige Stelle zum Hochzählen |
| `sw.js`, `manifest.webmanifest` | Installierbare App, offline |
| `privacy.html` | Datenschutz (Deutsch und Englisch) |
| `tools/bilder.py` | Erzeugt Icons und Store-Bilder |
| `stadt.js` | Ameisenstadt: Wetter, Gefahren, Stimmung, Speichern |
| `nest.js` | Nest von innen: Kammern verbessern |
| `nestleben.js` | Das lebende Nest: Ameisen, Brut, Vorräte, Graben und Eindringlinge im Querschnitt |
| `frei.js` | Freies Spiel: Zufallskarten und das Denken der Computervölker |
| `mission2.js` | Spielkern für alle Missionen oben: Gruppen, Aufgaben, Wegsuche, Ausbau, Einführung |
| `bild.js` | Alle Grafiken, per Code gezeichnet; hier stehen auch die Futterwerte |
| `grabhilfe.js` | Hilfe beim Graben: Hand macht es vor, passende Erde leuchtet, Inhalt im Kasten |
| `mission3.js` | Mission 3: Aufträge, Kammern planen, Berufe |
| `mission5.js` | Mission 5: Wasser, Kammern, Brut umziehen |
| `selbsttest.js` | Selbsttest für jedes Gerät |
| `tests/browsertest.py` | Automatische Browsertests |
| `tests/release.py`, `tests/gruendlich.py` | Weitere automatische Tests |
| `welt3d.js` | 3D-Modelle, Landschaft, Kamera (Mission 2) |
| `three.js` | Three.js, gebündelt, MIT-Lizenz (`LIZENZ-three.txt`) |
| `ton.js` | Tonausgabe, Geräusche an einem Ort der Karte |
| `musik.js` | Ruhige Musik: Klangflächen, leise Melodien, sanfter Puls bei Gefahr, Zeichentöne |
| `angriff.js` | Angriffspläne der Computervölker: Sturm, Zange, Ablenkung, Raubzug |
| `fonts/` | Andika und Lilita One, beide SIL Open Font License (Lizenztexte liegen dabei) |

## Testen
- **Auf jedem Gerät:** `index.html#test` öffnen oder im Menü auf das Buch und dann auf „Gerät testen“ tippen. Dauert etwa 20 Sekunden, misst die Bildrate und lässt den Spielstand unverändert.
- **Automatisch am PC:** `pip install playwright`, `playwright install`, dann `python tests/browsertest.py`. Spielt alle Missionen in Chromium, Firefox und WebKit auf fünf Bildschirmgrößen.

- **Release-Tests:** `python tests/release.py`. Offline-Betrieb, alte und kaputte Speicherstände, Grafikausfall (auch wenn Windows den Grafiktreiber neu startet), Jagd, Musik, Kampfmodus, Zeitraffer aller Spielarten und wildes Tippen.
- **Gründliche Tests:** `python tests/gruendlich.py`. Misst alle Klänge (Lautstärke, Übersteuern, Knacken), prüft jedes Fenster auf sechs Bildschirmgrößen, alle Gefahren, Gebäude und Kammern, Spielstände aller veröffentlichten Versionen, Update, Sieg und Niederlage. Ein Bot spielt die Missionen. Mit `--wav=ordner` entstehen Hörproben, mit `BROWSER=firefox` oder `BROWSER=webkit` läuft es in anderen Browsern.
- **Bei jedem Upload** laufen die Tests von allein auf GitHub (`.github/workflows/tests.yml`).

## Neue Version veröffentlichen
1. Ändern und testen. 2. Nummer in `version.js` und oben in dieser Datei hochzählen (der Test prüft beides). 3. Neue Dateien in `sw.js` eintragen (auch das prüft der Test). 4. Nach `main` hochladen. Installierte Apps holen sich die neue Fassung beim nächsten Start und zeigen sie beim übernächsten.

Alles zum Microsoft Store steht in `docs/VEROEFFENTLICHEN.md`, die Texte dazu in `STORE-TEXTE.md`.

## Speicherstand
Sterne, Schwierigkeit und gelesene Karten liegen im Browser des Geräts (`kruemelvolk3d.v1`). Eine laufende Mission wird nicht gespeichert, Freies Spiel und Ameisenstadt schon. Alle fünf Minuten bleibt eine zweite Fassung liegen, falls die erste kaputtgeht. Unter „Mehr“ lässt sich der Spielstand als Datei sichern, laden und löschen.

## Vor einer Veröffentlichung
- Name „Krümelvolk“ im Markenregister prüfen (DPMA, EUIPO). Eine Websuche am 27.12.2026 fand kein Spiel mit diesem Namen, das ersetzt die Prüfung nicht.
- Biologie-Texte von einer Fachperson gegenlesen lassen.

## Rechte

© 2026-2027 Humpert Games. Alle Rechte vorbehalten, Einzelheiten in `LICENSE`. Ausgenommen sind Three.js und die beiden Schriften, für sie gelten ihre eigenen Lizenzen.
