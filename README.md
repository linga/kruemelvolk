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

Echtzeit-Strategie mit einem Ameisenvolk, für Kinder ab Klasse 3 und für Erwachsene. Version 0.14.0 mit allen 8 Missionen, dem Freien Spiel und der Ameisenstadt.

## Starten
`index.html` doppelt anklicken oder über den Spiel-Server öffnen. Es braucht kein Internet.

## Missionen im Überblick
- Mission 1: Durch die Erde wischen markiert Felder zum Graben, Antippen hebt eine Markierung auf. Hungrige Larven antippen.
- Mission 3: Kammer als Rechteck aufziehen (Reihen × Felder), „Bauen“ tippen, Ameisen mit + und - auf Graben, Pflegen und Futter verteilen. Fertige Kammer antippen: Größe ansehen oder zuschütten.
- Die Einführung startet beim ersten Mal von selbst und lässt sich später im Startfenster wiederholen.
- Mission 5: Kammer antippen und dann die Zielkammer (oder hinüberziehen), dann die Zahl der Trägerinnen wählen.
- Missionen 7 und 8: Auf den Schatten eines Vogels tippen, dann laufen die Ameisen weg.

## Steuerung
Erst auswählen, dann Ziel antippen. Im Spiel steht alles unter Menü, „Steuerung“.

| Finger | Maus und Tastatur | Wirkung |
|---|---|---|
| Tippen | Linksklick | auswählen (doppelt: alle gleichen im Bild) |
| Ziel antippen | Rechtsklick | gehen, sammeln, angreifen, beim Bau helfen |
| Kurz halten und ziehen, oder tippen und gleich nochmal aufsetzen und ziehen | Links ziehen | Rahmen |
| 1 Finger ziehen | Rechts ziehen, Bildrand, WASD | Karte schieben |
| 2 Finger auf und zu, drehen, hoch oder runter | Rad, Mitte ziehen, Q E, R F | zoomen, drehen, neigen |
| „Danach“ | Umschalt + Rechtsklick | Aufgabe anhängen |
| | Strg + 1 bis 9, dann 1 bis 9 | Auswahl merken und zurückholen |

Ist nichts ausgewählt, öffnet ein Tipp auf Futter oder Feinde weiter das Rechenfenster mit Vierteln und Hälften.

## Gebäude und Einheiten
Zweignest, Kinderstube, Vorratskammer, Läusestall, Soldatenkammer und Säureturm, dazu Kampfameisen und Säureschützinnen. Kosten, Wirkung und die erlaubten Gebäude je Mission stehen oben in `bauten.js`.

Zum Bauen muss niemand ausgewählt sein. Freie Arbeiterinnen in der Nähe übernehmen. Ist niemand frei, zieht das Spiel eine ab, die am wenigsten fehlt: nicht aus Kämpfen, nicht vom Tragen und möglichst nicht von knappem Futter.

## Im Nest
Doppelt auf das Nest tippen (oder K): Das Nest von innen öffnet sich, das Spiel pausiert. Jede Kammer lässt sich in drei Stufen verbessern, immer eine zurzeit. Weitere Stufen, der Nestausbau und Gebäude lassen sich einreihen. Bezahlt wird beim Einreihen, beim Zurücknehmen kommt alles zurück. Stufe 2 und 3 brauchen die passende Neststufe. Werte und Preise stehen oben in `nest.js`. Im Freien Spiel verbessern sich auch die Computervölker (Normal zweimal, Meister dreimal, Entdecker nie).

## Freies Spiel
Zufallskarte gegen 1 bis 3 Computervölker. Wer alle anderen Nester zerstört, gewinnt. Die Computervölker sammeln echtes Futter, legen Eier und bekämpfen sich auch gegenseitig. Sammeltrupps sind friedlich, bis man sie angreift. Die Roten greifen früh an, die Gelben sammeln lange, die Blauen suchen sich gern das schwächste Volk. Damit Partien nicht ewig dauern, legen die fremden Königinnen ab Minute 10 weniger Eier (nicht auf Meister). Gleiche Karten-Nummer und gleiche Einstellungen ergeben dieselbe Karte.

## Leistung
Gezeichnet wird nur, was im Bild ist. Aus der Ferne und für Schatten nutzt das Spiel eine einfache Ameise (rund 240 statt 870 Dreiecke). Bildschirme mit 120 Hz bekommen 60 Bilder pro Sekunde, das Menü 30, Pause und Fenster nur 2. Ruckelt es, schaltet das Spiel in bis zu drei Stufen auf sparsamere Grafik und merkt sich das.

## Ameisenstadt
Endlos bauen ohne andere Völker, vom Lager bis zum Ameisenreich (350 Ameisen). Man kann nicht verlieren. Ein Tag dauert 80 Sekunden, ein Jahr 12 Tage. Freie Ameisen sammeln und die Königin legt auf Wunsch von allein. Gefahren (Regen, Hitze, Winter, Ameisenbär, Grünspecht, Schuh, Laufkäfer, Springspinne, Marienkäfer) lassen sich einzeln an- und ausschalten oder unter „Stadt“ selbst auslösen. Die Stadt speichert sich alle 20 Sekunden und beim Verlassen im Browser. Es gibt einen Speicherplatz, „Speichern“ steht auch im Menü. Das Freie Spiel speichert genauso.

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
| `stadt.js` | Ameisenstadt: Wetter, Gefahren, Stimmung, Speichern |
| `nest.js` | Nest von innen: Kammern verbessern |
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
