'use strict';
/* Alle Texte des Spiels an einem Ort. Zum Ändern reicht ein Texteditor. */

/* Forscherbuch: t = Titel, x = Lesetext (kurz), regel = was das im Spiel heißt, mehr = für Große */
const KARTEN = {
  koenigin: {
    t: 'Die junge Königin',
    x: 'Im Sommer fliegen junge Königinnen aus ihrem alten Nest. Nach der Paarung landen sie und werfen ihre Flügel ab. Fliegen müssen sie nie wieder. Jede Königin sucht sich einen Platz und gräbt sich ganz allein ein.',
    regel: 'Deine Königin frisst wochenlang nichts. Jede Arbeit kostet Kraft. Teile sie gut ein!',
    mehr: 'Die Königin der Schwarzen Wegameise baut ihre Flugmuskeln ab. Daraus gewinnt sie Nahrung für sich und die ersten Larven. In einem Labornest wurde eine Königin dieser Art fast 29 Jahre alt.'
  },
  erde: {
    t: 'Der richtige Ort für die Brut',
    x: 'Ameiseneier haben eine dünne Haut. In trockener Erde vertrocknen sie. In nasser Erde wächst Schimmel. Am besten ist Erde, die nur ein wenig feucht ist. Man erkennt sie an der dunkelbraunen Farbe.',
    regel: 'Ganz oben ist die Erde hell und trocken. Ganz unten glitzern Wassertropfen. Die Kammer gehört dazwischen.',
    mehr: 'Ameisen tragen ihre Brut oft um: an warmen Tagen nach oben, bei Trockenheit oder Kälte tiefer. So liegt sie immer dort, wo Wärme und Feuchtigkeit passen.'
  },
  eingang: {
    t: 'Tür zu!',
    x: 'Viele Tiere fressen gern eine Ameisenkönigin. Darum macht sie den Eingang mit Erde zu. Jetzt ist es dunkel und sicher. Erst ihre Töchter öffnen das Nest wieder.',
    regel: 'Verschließe den Eingang, bevor der Laufkäfer kommt.',
    mehr: 'Fachleute nennen das „claustrale Gründung“. Das Wort kommt vom lateinischen „claustrum“, das bedeutet Verschluss oder Riegel.'
  },
  verwandlung: {
    t: 'Vom Ei zur Ameise',
    x: 'Aus dem Ei schlüpft eine Larve. Sie sieht aus wie ein kleiner weißer Wurm und hat immer Hunger. Danach ruht sie als Puppe in einer Hülle. Zum Schluss schlüpft eine fertige Ameise. Sie wächst nicht mehr.',
    regel: 'Ein Ei kostet 3 Kraft. Eine Larve füttern kostet 5 Kraft. Rechne vorher aus, für wie viele Kinder deine Kraft reicht!',
    mehr: 'Bei der Schwarzen Wegameise dauert das mehrere Wochen. Die Hülle der Puppe heißt Kokon. Viele Leute halten Kokons für „Ameiseneier“, doch echte Eier sind winzig.'
  },
  duft: {
    t: 'Straßen aus Duft',
    x: 'Ameisen sehen schlecht, aber sie riechen sehr gut. Findet eine Ameise Futter, legt sie auf dem Heimweg eine Duftspur. Andere folgen ihr und legen neuen Duft dazu. Laufen viele Ameisen, wird die Straße kräftig. Läuft niemand mehr, verfliegt sie.',
    regel: 'Tippe auf Futter und schicke Ameisen los. Sie legen die Spur selbst.',
    mehr: 'Auf dem kürzeren Weg laufen in der gleichen Zeit mehr Ameisen hin und her. Dadurch riecht er stärker und lockt noch mehr an. Der Duft verfliegt langsam, bei der Schwarzen Wegameise in ungefähr einer Stunde. Im Spiel geht das viel schneller. Hitze und Regen lassen ihn noch eher verschwinden. Informatiker haben daraus ein Verfahren gemacht, das gute Wege findet: den Ameisenalgorithmus.'
  },
  futter: {
    t: 'Zucker und Eiweiß',
    x: 'Erwachsene Ameisen brauchen vor allem Zucker. Er gibt ihnen Kraft zum Laufen. Larven brauchen Eiweiß, damit sie wachsen. Eiweiß steckt zum Beispiel in toten Insekten.',
    regel: 'Ohne Zucker werden Ameisen langsam und verlieren bald Leben. Mit Eiweiß legt die Königin Eier: 2 Eiweiß für 1 Ei.',
    mehr: 'Ameisen haben zwei Mägen. Im „Sozialmagen“ tragen sie flüssiges Futter nach Hause und geben es dort von Mund zu Mund weiter.'
  },
  tragen: {
    t: 'Zusammen sind wir stark',
    x: 'Eine Ameise kann viel mehr tragen, als sie selbst wiegt. Ist die Beute zu groß, packen mehrere zusammen an. Sind es zu wenige, bewegt sich nichts.',
    regel: 'Tippe auf Futter. Dann siehst du, wie viele Trägerinnen ein Stück braucht.',
    mehr: 'Bei manchen Arten ziehen am Anfang einige hierhin und andere dorthin, wie beim Tauziehen. Erst wenn sich alle einig sind, geht es voran. Manche Beute zerlegen Ameisen auch und tragen sie in kleinen Stücken heim.'
  },
  spinne: {
    t: 'Die Springspinne',
    x: 'Manche Springspinnen jagen Ameisen. Sie haben acht Augen und sehen sehr gut. Einzelne Ameisen haben kaum eine Chance. Eine große Gruppe wehrt sich aber mit Bissen und Ameisensäure.',
    regel: 'Ab 8 Ameisen wirkt die Säure viel stärker. Schicke nie nur zwei oder drei! Verletzte erholen sich im Nest.',
    mehr: 'Springspinnen bauen kein Fangnetz. Sie schleichen sich an und springen. Dabei sichern sie sich mit einem Faden.'
  },
  kaefer: {
    t: 'Der Laufkäfer',
    x: 'Laufkäfer sind schnelle Jäger. Sie fressen andere Insekten und ihre Larven. Viele sind nachts unterwegs. Ihr Panzer ist hart. Im Garten sind sie trotzdem nützlich, denn sie fressen auch Schnecken.',
    regel: 'Lass immer ein paar Ameisen frei am Nest. Sie verteidigen den Eingang von allein.',
    mehr: 'In Deutschland leben über 500 Arten von Laufkäfern. Viele können nicht mehr fliegen und verlassen sich ganz auf ihre Beine.'
  }
};

KARTEN.zweignest = {
  t: 'Zweignester',
  x: 'Manche Ameisenvölker wohnen in mehreren Nestern zugleich. Zwischen den Nestern laufen Straßen aus Duft. So ist der Weg zum Futter kürzer. Auch Eier und Larven werden manchmal umgezogen.',
  regel: 'Ab Stufe 2 kannst du bis zu 3 Zweignester bauen. Setze sie neben weit entferntes Futter.',
  mehr: 'Fachleute sagen dazu „Polydomie“. Das kommt aus dem Griechischen: „poly“ heißt viele und „domos“ heißt Haus. Bei einigen Waldameisen gehören sehr viele Hügel zu einem einzigen Volk.'
};

Object.assign(KARTEN, {
  laeuse: {
    t: 'Die Kühe der Ameisen',
    x: 'Blattläuse saugen Saft aus Pflanzen. Sie trinken mehr Zucker, als sie brauchen. Den Rest geben sie als süße Tropfen ab. Das ist Honigtau. Ameisen streicheln die Läuse mit den Fühlern und bekommen einen Tropfen.',
    regel: 'Honigtau wächst nach. Je mehr Läuse leben, desto mehr Tropfen gibt es. Schicke Wachen neben die Herden!',
    mehr: 'Wenn beide Seiten einen Vorteil haben, heißt das Symbiose. Die Läuse werden bewacht, die Ameisen bekommen Zucker. Manche Ameisen tragen Läuse sogar auf bessere Pflanzen.'
  },
  boden: {
    t: 'Jeder Ort hat seine Schätze',
    x: 'Wo Menschen gehen, liegen Eis, Kuchenkrümel und Bonbons. In der Wiese gibt es Kirschen, Beeren und Raupen. Blattläuse brauchen Pflanzen. Darum wohnen sie oben am Stängel, und die Ameisen klettern hinauf.',
    regel: 'Schau auf den Boden: Süßes von Menschen findest du auf dem Gehweg, Läuse und Beeren in der Wiese.',
    mehr: 'Selbst in den Fugen zwischen Gehwegplatten wachsen Pflanzen, zum Beispiel Löwenzahn. Dort nisten auch gern Schwarze Wegameisen. Daher haben sie ihren Namen.'
  },
  marienkaefer: {
    t: 'Ein hübscher Räuber',
    x: 'Marienkäfer fressen Blattläuse. Gärtner freuen sich darüber. Ameisen nicht, denn es sind ihre Läuse! Sie beißen und spritzen Säure, bis der Käfer wegfliegt.',
    regel: 'Vertriebene Marienkäfer fliegen davon. Eine Wache greift sie von allein an.',
    mehr: 'Der Siebenpunkt-Marienkäfer frisst oft 50 Läuse am Tag oder mehr. Auch seine Larven jagen Läuse. Die Zahl der Punkte verrät übrigens die Art, nicht das Alter.'
  },
  regen: {
    t: 'Wenn das Wasser kommt',
    x: 'Starker Regen kann ein Ameisennest überfluten. Die Ameisen merken es schnell. Sie packen Eier, Larven und Puppen und tragen sie nach oben. Jede Ameise trägt dabei nur ein Stück.',
    regel: 'Tippe eine Kammer an, dann die Kammer, in die die Brut soll. Zähle vorher die freien Plätze!',
    mehr: 'Feuerameisen aus Südamerika können sogar schwimmen: Bei Hochwasser halten sie sich aneinander fest und werden zu einem lebenden Floß. Die Königin und die Brut sitzen in der Mitte.'
  },
  nachbarn: {
    t: 'Freund oder Feind?',
    x: 'Jedes Ameisenvolk hat seinen eigenen Geruch. Treffen sich zwei Ameisen, betasten sie sich mit den Fühlern. Riecht die andere fremd, gibt es Streit. Oft geht es um Futter und um Platz.',
    regel: 'Greife einen Trupp mit mehr Ameisen an, als er selbst hat. Schätze zuerst: Zähle 5 und überlege, wie oft sie hineinpassen.',
    mehr: 'Die Rote Gartenameise hat einen Stachel und kann stechen. Die Schwarze Wegameise hat keinen. Sie spritzt Ameisensäure. Beide leben oft im selben Garten.'
  },
  flug: {
    t: 'Der Hochzeitsflug',
    x: 'Im Hochsommer wachsen im Nest Ameisen mit Flügeln heran. Es sind junge Königinnen und Männchen. An einem warmen Tag fliegen sie alle los und paaren sich. Danach sterben die Männchen. Jede Königin sucht sich ein neues Zuhause.',
    regel: 'Schicke Jungköniginnen zu den Startplätzen. Warte auf gutes Wetter und tippe dann auf „Abflug!“.',
    mehr: 'Oft fliegen alle Nester einer Gegend am selben Nachmittag. So finden sich Partner aus verschiedenen Völkern. Und es sind so viele auf einmal, dass Vögel nicht alle fressen können.'
  },
  wetter: {
    t: 'Eine Wetterkarte lesen',
    x: 'Die rote Linie zeigt die Temperatur, die blaue den Wind. Links ist jetzt, rechts ist gleich. Die gestrichelten Linien zeigen die Grenzen. Rot muss darüber liegen, Blau darunter.',
    regel: 'Der Abflug klappt ab 22 Grad und höchstens Windstärke 2. Dann ist der Streifen grün.',
    mehr: 'Schwarze Wegameisen fliegen meist im Juli und August, gern an schwülen, windstillen Nachmittagen. Woran sie den richtigen Tag erkennen, wird noch erforscht.'
  },
  winter: {
    t: 'Die Winterruhe',
    x: 'Im Herbst fressen sich Ameisen satt. Das Fett speichern sie in ihrem Hinterleib. Dann ziehen sie tief in die Erde, wo es nicht friert. Dort sitzen sie dicht beieinander und bewegen sich kaum.',
    regel: 'Jede Ameise braucht 3 Zucker und 1 Eiweiß. Rechne für dein ganzes Volk!',
    mehr: 'Wegameisen ruhen in Deutschland etwa von Oktober bis März. Ihr Körper arbeitet dann ganz langsam. Auch die Königin legt in dieser Zeit keine Eier.'
  },
  specht: {
    t: 'Der Grünspecht',
    x: 'Der Grünspecht frisst am liebsten Ameisen. Er sucht sie am Boden und bohrt Löcher in ihre Nester. Seine Zunge ist lang und klebrig. Damit holt er die Ameisen aus den Gängen.',
    regel: 'Siehst du einen dunklen Schatten, tippe schnell darauf. Dann laufen deine Ameisen weg.',
    mehr: 'Seine Zunge ragt etwa 10 Zentimeter aus dem Schnabel. Im Schnee gräbt er sogar Tunnel zu Ameisenhügeln. Sein Ruf klingt wie lautes Lachen.'
  },
  kammern: {
    t: 'Ein Haus mit vielen Zimmern',
    x: 'Ein Ameisennest besteht aus Gängen und Kammern. Jede Kammer hat ihren Zweck. In manchen liegt die Brut, in anderen Futter. Die Ameisen graben ohne Bauplan. Jede trägt Krümel für Krümel nach draußen.',
    regel: 'Halte den Finger auf die leuchtende Erde und ziehe einen Kasten. Reihen mal Felder pro Reihe ergibt die Größe. Vorräte liegen trocken, Brut etwas feucht. Mehr Gräberinnen sind schneller, aber an jedem Feld haben nur drei Ameisen Platz.',
    mehr: 'Forscher haben Nester mit Gips oder flüssigem Metall ausgegossen, um ihre Form zu sehen. Die größten Nester von Blattschneiderameisen reichen mehrere Meter tief.'
  },
  arbeit: {
    t: 'Wer macht was?',
    x: 'Ameisen teilen sich die Arbeit. Junge Ameisen bleiben meist im Nest und pflegen die Brut. Ältere Ameisen graben oder gehen nach draußen. Dort ist es am gefährlichsten. Fehlt irgendwo Hilfe, wechseln sie die Arbeit.',
    regel: '1 Ameise kann 4 Larven pflegen. Rechne aus, wie viele du brauchst!',
    mehr: 'Niemand gibt im Ameisennest Befehle, auch die Königin nicht. Jede Ameise merkt an Gerüchen und Begegnungen, was gerade zu tun ist. Im Spiel gibt die Königin Aufträge, damit du planen kannst.'
  },
  abfall: {
    t: 'Die Müllabfuhr',
    x: 'Auch Ameisen haben Müll: leere Hüllen, Essensreste und tote Tiere. Darin wachsen Pilze und Bakterien. Darum tragen sie den Abfall weg von der Brut. So bleibt das Volk gesund.',
    regel: 'Zwischen Abfallkammer und Brutkammer müssen mindestens 3 Felder Erde liegen.',
    mehr: 'Viele Arten legen ihren Müll in eigene Kammern oder auf einen Haufen vor dem Nest. Ameisen putzen sich auch gegenseitig und entfernen dabei Pilzsporen.'
  },
  bestattung: {
    t: 'Aufräumen nach dem Kampf',
    x: 'Ameisen lassen ihre Toten nicht liegen. Sie merken am Geruch, dass eine Ameise gestorben ist. Dann packt eine sie mit den Kiefern und trägt sie weg. So breiten sich keine Krankheiten aus.',
    regel: 'Tippe auf eine tote Ameise und schicke jemanden hin. Eine Ameise trägt eine Tote. Das gibt 1 Eiweiß.',
    mehr: 'Viele Arten legen ihre Toten auf einen Abfallhaufen. Rote Waldameisen tragen nach großen Kämpfen aber auch gefallene Ameisen als Futter ins Nest. Im Frühling, wenn es wenig andere Beute gibt, hilft das dem Volk.'
  },
  fischchen: {
    t: 'Der heimliche Mitbewohner',
    x: 'Das Ameisenfischchen ist ein kleines Insekt ohne Flügel. Es lebt mitten im Ameisennest. Wenn Ameisen einander füttern, schnappt es sich schnell einen Tropfen. Dann flitzt es davon.',
    regel: 'Siehst du ein Fischchen in den Vorräten, tippe es schnell an!',
    mehr: 'Es ist mit dem Silberfischchen aus dem Badezimmer verwandt. Tiere, die bei Ameisen wohnen, nennt man „Ameisengäste“. Davon gibt es sehr viele Arten.'
  }
});

KARTEN.kampfameisen = {
  t: 'Kampfameisen',
  x: 'Bei manchen Arten sehen nicht alle Arbeiterinnen gleich aus. Einige sind viel größer und haben einen dicken Kopf mit starken Kiefern. Sie knacken Samen und verteidigen das Nest. Ob eine Larve so groß wird, hängt auch vom Futter ab.',
  regel: 'Baue eine Soldatenkammer und tippe sie an. Eine Kampfameise kostet 6 Zucker und 3 Eiweiß. Sie beißt so stark wie 3 Arbeiterinnen.',
  mehr: 'Ein Beispiel sind die Dickkopfameisen. Kampfameisen sind Schwestern der Arbeiterinnen, also auch Weibchen. Nicht jede Ameisenart hat sie: Das Volk im Spiel ist aus mehreren Arten gemischt.'
};
KARTEN.saeure = {
  t: 'Säure als Waffe',
  x: 'Waldameisen haben keinen Stachel. Sie spritzen Ameisensäure aus dem Hinterleib. Das brennt Feinden in Augen und Wunden. Greift ein großes Tier das Nest an, spritzen viele Ameisen gleichzeitig.',
  regel: 'Säureschützinnen treffen aus der Entfernung. Gegen große Tiere und Nester sind sie am stärksten. Ein Säurehügel schützt eine Stelle auch ohne Truppe.',
  mehr: 'Manche Vögel setzen sich absichtlich in einen Ameisenhaufen. Forscher vermuten, dass die Säure Milben und andere Plagegeister im Gefieder vertreibt. Man nennt das „Einemsen“.'
};
KARTEN.bauten = {
  t: 'Bauten für jeden Zweck',
  x: 'Ameisen bauen mehr als nur ein Nest. Wegameisen errichten kleine Ställe aus Erde über ihren Blattläusen. So sind die Läuse vor Regen und Räubern geschützt. Im Nest gibt es Kammern für Brut und Vorräte.',
  regel: 'Tippe auf „Bauen“. Mit mehr Arbeiterinnen geht es schneller: Doppelt so viele brauchen nur die halbe Zeit.',
  mehr: 'Soldatenkammern und Säurehügel gibt es in echten Nestern nicht, die haben wir für das Spiel erfunden. Dass Ameisen Brut dorthin tragen, wo es gerade warm genug ist, stimmt aber wirklich.'
};

const MISSIONEN = [
  { t: 'Die Königin', x: 'Du bist ganz allein. Grabe dich ein und ziehe deine ersten Töchter groß.', karten: ['koenigin', 'erde', 'eingang', 'verwandlung'], neu: 'koenigin' },
  { t: 'Erste Arbeiterinnen', x: 'Ein paar Wochen später sind es acht Ameisen. Jetzt öffnet ihr das Nest und sucht Futter.', karten: ['duft', 'futter', 'tragen', 'spinne', 'kaefer', 'bauten', 'zweignest'], neu: 'duft' },
  { t: 'Der Bau wächst', x: 'Im Nest wird es eng. Plane Kammern für Vorräte, Brut und Abfall und verteile die Arbeit.', karten: ['kammern', 'arbeit', 'abfall', 'fischchen'], neu: 'kammern' }, { t: 'Die Läuseherde', x: 'Auf der Wiese sitzen Blattläuse. Sie geben süßen Honigtau. Hol ihn heim und beschütze die Herde.', karten: ['laeuse', 'marienkaefer', 'futter', 'zweignest'], neu: 'laeuse' },
  { t: 'Sommerregen', x: 'Dunkle Wolken! Das Wasser steigt im Bau. Bring die Brut rechtzeitig in höhere Kammern.', karten: ['regen', 'verwandlung', 'kammern'], neu: 'regen' },
  { t: 'Das Nachbarvolk', x: 'Rote Ameisen wollen eure Wiese. Zieht ein großes Volk auf, wehrt ihre Trupps ab und vertreibt sie.', karten: ['nachbarn', 'bestattung', 'kampfameisen', 'saeure', 'bauten', 'futter'], neu: 'nachbarn' },
  { t: 'Hochzeitsflug', x: 'Ein heißer Sommertag. Junge Königinnen mit Flügeln wollen los. Bring sie sicher zu den Startplätzen.', karten: ['flug', 'wetter', 'spinne', 'koenigin'], neu: 'flug' },
  { t: 'Vor dem Winter', x: 'Die Blätter fallen. Sammelt Futter für die Winterruhe. Und passt auf: Ein Vogel hat großen Hunger auf Ameisen.', karten: ['winter', 'specht', 'saeure', 'futter'], neu: 'winter' }
];

/* Schwierigkeit: hier lässt sich das Spiel feinjustieren */
const STUFEN = {
  entdecker: { t: 'Entdecker', x: 'Viel Zeit, sanfte Gegner', verbrauch: 0.03, hunger: 45, kaefer1: 110, biss: 6, zucker: 0.006, raub1: 200, raubAlle: 140, gegnerHp: 0.7, gegnerTakt: 1.7, zeit: 600, hungertod: 0, k: 0.7, zf: 1.5, volk: 30, volk3: 45, zeit3: 720, raub3: 80, vorrat: 40 },
  normal: { t: 'Normal', x: 'So ist es gedacht', verbrauch: 0.07, hunger: 28, kaefer1: 65, biss: 12, zucker: 0.01, raub1: 110, raubAlle: 85, gegnerHp: 1, gegnerTakt: 1, zeit: 420, hungertod: 1, k: 1, zf: 1, volk: 45, volk3: 60, zeit3: 480, raub3: 45, vorrat: 80 },
  meister: { t: 'Meister', x: 'Für Große und Profis', verbrauch: 0.11, hunger: 18, kaefer1: 42, biss: 18, zucker: 0.016, raub1: 70, raubAlle: 55, gegnerHp: 1.5, gegnerTakt: 0.7, zeit: 390, hungertod: 1.6, k: 1.4, zf: 0.85, volk: 60, volk3: 80, zeit3: 480, raub3: 28, vorrat: 120 }
};
