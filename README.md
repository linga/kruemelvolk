# Krümelvolk 3D

Acht Missionen durch ein Ameisenjahr. Die Missionen 2, 4, 6, 7 und 8 spielen oben in einer 3D-Welt, die Missionen 1, 3 und 5 zeigen den Bau im Schnitt.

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

Echtzeit-Strategie mit einem Ameisenvolk, für Kinder ab Klasse 3 und für Erwachsene. Version 0.9.1 mit allen 8 Missionen und dem Freien Spiel.

## Starten
`index.html` doppelt anklicken oder über den Spiel-Server öffnen. Es braucht kein Internet.

## Steuerung
- Mission 1: Durch die Erde wischen markiert Felder zum Graben, Antippen hebt eine Markierung auf. Hungrige Larven antippen.
- Mission 2: Ziel antippen (Futter, Feind), dann ¼, ½, ¾ oder alle freien Ameisen wählen. Der Weg wird automatisch gefunden.
- Mission 3: Kammer als Rechteck aufziehen (Reihen × Felder), „Bauen“ tippen, Ameisen mit + und - auf Graben, Pflegen und Futter verteilen. Fertige Kammer antippen: Größe ansehen oder zuschütten.
- Gruppen: unten antippen. „Danach“ hängt bis zu 5 weitere Aufgaben an, die der Reihe nach erledigt werden. Dazu: verstärken, zurückrufen, neue Ameisen automatisch zuteilen.
- Kacheln: Eier legen, Nest ausbauen (Stufe 1 bis 3), Wache aufstellen, Zweignest bauen (ab Stufe 2, kurze Wege zum Futter)
- Die Einführung startet beim ersten Mal von selbst und lässt sich später im Startfenster wiederholen.
- Mission 5: Kammer antippen und dann die Zielkammer (oder hinüberziehen), dann die Zahl der Trägerinnen wählen.
- Missionen 7 und 8: Auf den Schatten eines Vogels tippen, dann laufen die Ameisen weg.
- Karte schieben: ziehen, WASD oder Pfeiltasten. Zoom: Knöpfe rechts, zwei Finger, Mausrad oder + und -. Taste 0 setzt die Ansicht zurück.
- Maus: Linksklick wählt und befiehlt, Rechtsklick befiehlt ebenfalls oder bricht ab, rechts ziehen dreht die Karte (in Mission 1: schiebt sie).
- 3D: drehen mit zwei Fingern, rechter Maustaste oder Q und E; Augen-Knopf = einer Ameise folgen
- 1 bis 9 = Gruppe öffnen, Esc = abbrechen
- Leertaste = Pause, B = Forscherbuch, 1 bis 4 = Anteil wählen

## Freies Spiel
Zufallskarte gegen 1 bis 3 Computervölker. Wer alle anderen Nester zerstört, gewinnt. Die Computervölker sammeln echtes Futter, legen Eier und bekämpfen sich auch gegenseitig. Sammeltrupps sind friedlich, bis man sie angreift. Die Roten greifen früh an, die Gelben sammeln lange, die Blauen suchen sich gern das schwächste Volk. Damit Partien nicht ewig dauern, legen die fremden Königinnen ab Minute 10 weniger Eier (nicht auf Meister). Gleiche Karten-Nummer und gleiche Einstellungen ergeben dieselbe Karte.

## Leistung
Gezeichnet wird nur, was im Bild ist. Aus der Ferne und für Schatten nutzt das Spiel eine einfache Ameise (rund 240 statt 870 Dreiecke). Bildschirme mit 120 Hz bekommen 60 Bilder pro Sekunde, das Menü 30, Pause und Fenster nur 2. Ruckelt es, schaltet das Spiel in bis zu drei Stufen auf sparsamere Grafik und merkt sich das.

## Dateien
| Datei | Inhalt |
|---|---|
| `texte.js` | Alle Lesekarten, Missionen und die Schwierigkeitsstufen (zum Anpassen reicht ein Texteditor) |
| `spiel.js` | Rahmen, Menü, Mission 1, Eingabe |
| `felder.js` | Karten, Ziele und Gegner der Missionen 2, 4, 6, 7 und 8 (zum Anpassen der Schwierigkeit) |
| `frei.js` | Freies Spiel: Zufallskarten und das Denken der Computervölker |
| `mission2.js` | Spielkern für alle Missionen oben: Gruppen, Aufgaben, Wegsuche, Ausbau, Einführung |
| `bild.js` | Alle Grafiken, per Code gezeichnet; hier stehen auch die Futterwerte |
| `mission3.js` | Mission 3: Aufträge, Kammern planen, Berufe |
| `mission5.js` | Mission 5: Wasser, Kammern, Brut umziehen |
| `selbsttest.js` | Selbsttest für jedes Gerät |
| `tests/browsertest.py` | Automatische Browsertests |
| `welt3d.js` | 3D-Modelle, Landschaft, Kamera (Mission 2) |
| `three.js` | Three.js, gebündelt, MIT-Lizenz (`LIZENZ-three.txt`) |
| `ton.js` | Musik und Geräusche, per Code erzeugt |
| `fonts/` | Andika und Lilita One, beide SIL Open Font License (Lizenztexte liegen dabei) |

## Testen
- **Auf jedem Gerät:** `index.html#test` öffnen oder im Menü auf das Buch und dann auf „Gerät testen“ tippen. Dauert etwa 20 Sekunden, misst die Bildrate und lässt den Spielstand unverändert.
- **Automatisch am PC:** `pip install playwright`, `playwright install`, dann `python tests/browsertest.py`. Spielt alle Missionen in Chromium, Firefox und WebKit auf fünf Bildschirmgrößen.

## Speicherstand
Sterne, Schwierigkeit und gelesene Karten liegen im Browser des Geräts (`kruemelvolk3d.v1`). Eine laufende Mission wird nicht gespeichert.

## Vor einer Veröffentlichung
- Name „Krümelvolk“ in Stores und Markenregistern prüfen (noch nicht geschehen)
- Biologie-Texte von einer Fachperson gegenlesen lassen
- Lizenztexte der Schriften mitliefern
