/* Erzeugt aus texte.js mit tools/englisch.mjs. Nicht von Hand ändern. */
'use strict';
/* Alle Texte des Spiels an einem Ort. Zum Ändern reicht ein Texteditor. */

/* Forscherbuch: t = Titel, x = Lesetext (kurz), regel = was das im Spiel heißt, mehr = für Große */
const KARTEN = {
  koenigin: {
    t: 'The Young Queen',
    x: 'In summer, young queens fly out of their old nest. After mating they land and shed their wings. They never have to fly again. Each queen looks for a spot and digs herself in, all alone.',
    regel: 'Your queen eats nothing for weeks. Every job costs strength. Use it wisely!',
    mehr: 'The queen of the black garden ant breaks down her flight muscles. They feed her and her first larvae. In a lab nest, one queen of this species lived to almost 29 years.'
  },
  erde: {
    t: 'The Right Place for the Brood',
    x: 'Ant eggs have a thin skin. In dry soil they dry out. In wet soil, mould grows. Soil that is just a little damp is best. You can tell it by its dark brown colour.',
    regel: 'At the very top the soil is light and dry. At the very bottom, water drops glisten. The chamber belongs in between.',
    mehr: 'Ants often move their brood: up on warm days, deeper when it is dry or cold. That way it always lies where warmth and moisture are just right.'
  },
  eingang: {
    t: 'Close the Door!',
    x: 'Many animals like to eat an ant queen. So she seals the entrance with soil. Now it is dark and safe. Only her daughters will open the nest again.',
    regel: 'Seal the entrance before the ground beetle comes.',
    mehr: 'Experts call this “claustral founding”. The word comes from the Latin “claustrum”, which means a lock or bolt.'
  },
  verwandlung: {
    t: 'From Egg to Ant',
    x: 'A larva hatches from the egg. It looks like a small white worm and is always hungry. Then it rests as a pupa inside a case. In the end a finished ant comes out. It does not grow any more.',
    regel: 'An egg costs 3 strength. Feeding a larva costs 5 strength. Work out first how many children your strength is enough for!',
    mehr: 'For the black garden ant this takes several weeks. The pupa’s case is called a cocoon. Many people think cocoons are “ant eggs”, but real eggs are tiny.'
  },
  duft: {
    t: 'Roads of Scent',
    x: 'Ants see badly, but they smell very well. When an ant finds food, it lays a scent trail on the way home. Others follow it and add new scent. If many ants walk, the road gets strong. If nobody walks any more, it fades.',
    regel: 'Tap on food and send ants. They lay the trail themselves.',
    mehr: 'On the shorter path, more ants go back and forth in the same time. So it smells stronger and attracts even more ants. The scent fades slowly, for the black garden ant in about an hour. In the game it is much faster. Heat and rain make it vanish even sooner. Computer scientists turned this into a method that finds good routes: the ant algorithm.'
  },
  futter: {
    t: 'Sugar and Protein',
    x: 'Adult ants mainly need sugar. It gives them strength to walk. Larvae need protein to grow. Dead insects, for example, are full of protein.',
    regel: 'Without sugar, ants get slow and soon lose health. With protein the queen lays eggs: 2 protein for 1 egg.',
    mehr: 'Ants have two stomachs. In the “social stomach” they carry liquid food home and pass it from mouth to mouth.'
  },
  tragen: {
    t: 'Together We Are Strong',
    x: 'An ant can carry much more than its own weight. If the prey is too big, several ants lift it together. If there are too few, nothing moves.',
    regel: 'Tap on food. Then you see how many carriers one piece needs.',
    mehr: 'In some kinds of ants, a few pull one way at first and others pull another way, like a tug of war. Only when they all agree do they get moving. Ants also cut up some prey and carry it home in small pieces.'
  },
  spinne: {
    t: 'The Jumping Spider',
    x: 'Some jumping spiders hunt ants. They have eight eyes and see very well. A single ant hardly stands a chance. But a big group fights back with bites and formic acid.',
    regel: 'From 8 ants on, the acid is much stronger. Never send just two or three! Injured ants recover in the nest.',
    mehr: 'Jumping spiders do not build a web to catch prey. They creep up and leap. A silk thread keeps them safe.'
  },
  kaefer: {
    t: 'The Ground Beetle',
    x: 'Ground beetles are fast hunters. They eat other insects and their larvae. Many are out at night. Their shell is hard. They are still useful in the garden, because they also eat slugs and snails.',
    regel: 'Always keep a few ants free at the nest. They defend the entrance on their own.',
    mehr: 'More than 500 species of ground beetle live in Germany. Many can no longer fly and rely entirely on their legs.'
  }
};

KARTEN.zweignest = {
  t: 'Branch Nests',
  x: 'Some ant colonies live in several nests at once. Scent roads run between the nests. That makes the way to food shorter. Eggs and larvae are sometimes moved too.',
  regel: 'From level 2 on you can build up to 3 branch nests. Place them next to food that is far away.',
  mehr: 'Experts call this “polydomy”. It comes from Greek: “poly” means many and “domos” means house. Some wood ants have a great many mounds that all belong to one single colony.'
};

Object.assign(KARTEN, {
  laeuse: {
    t: 'The Ants’ Cows',
    x: 'Aphids suck sap from plants. They drink more sugar than they need. They give off the rest as sweet drops. That is honeydew. Ants stroke the aphids with their antennae and get a drop.',
    regel: 'Honeydew grows back. The more aphids live, the more drops there are. Send guards to stand by the herds!',
    mehr: 'When both sides benefit, it is called symbiosis. The aphids are guarded, the ants get sugar. Some ants even carry aphids to better plants.'
  },
  boden: {
    t: 'Every Place Has Its Treasures',
    x: 'Where people walk, there are ice cream, cake crumbs and sweets. In the meadow there are cherries, berries and caterpillars. Aphids need plants. So they live high on the stem, and the ants climb up.',
    regel: 'Look at the ground: people’s sweets are on the pavement, aphids and berries are in the meadow.',
    mehr: 'Plants grow even in the gaps between paving stones, dandelions for example. Black garden ants like to nest there too.'
  },
  marienkaefer: {
    t: 'A Pretty Robber',
    x: 'Ladybirds eat aphids. Gardeners are happy about that. Ants are not, because they are their aphids! They bite and spray acid until the beetle flies off.',
    regel: 'Ladybirds that are driven off fly away. A guard attacks them on its own.',
    mehr: 'The seven-spot ladybird often eats 50 aphids a day or more. Its larvae hunt aphids too. By the way, the number of spots tells you the species, not the age.'
  },
  regen: {
    t: 'When the Water Comes',
    x: 'Heavy rain can flood an ant nest. The ants notice quickly. They grab eggs, larvae and pupae and carry them up. Each ant carries just one piece.',
    regel: 'Tap a chamber, then the chamber where the brood should go. Count the free places first!',
    mehr: 'Fire ants from South America can even swim: in a flood they hold on to each other and become a living raft. The queen and the brood sit in the middle.'
  },
  nachbarn: {
    t: 'Friend or Foe?',
    x: 'Every ant colony has its own smell. When two ants meet, they touch each other with their antennae. If the other one smells strange, there is a fight. It is often about food and space.',
    regel: 'Attack a troop with more ants than it has. Estimate first: count 5 and think how many times they fit in.',
    mehr: 'The red garden ant has a sting and can use it. The black garden ant has none. It sprays formic acid. Both often live in the same garden.'
  },
  flug: {
    t: 'The Wedding Flight',
    x: 'In midsummer, ants with wings grow up in the nest. They are young queens and males. On a warm day they all fly off and mate. After that the males die. Each queen looks for a new home.',
    regel: 'Send young queens to the launch sites. Wait for good weather and then tap “Take off!”.',
    mehr: 'Often all the nests in an area fly on the same afternoon. That way partners from different colonies meet. And there are so many at once that birds cannot eat them all.'
  },
  wetter: {
    t: 'Reading a Weather Chart',
    x: 'The red line shows the temperature, the blue one the wind. Left is now, right is soon. The dashed lines show the limits. Red must be above, blue below.',
    regel: 'Take-off works from 22 degrees and at wind force 2 or less. Then the strip is green.',
    mehr: 'Black garden ants mostly fly in July and August, usually on muggy, windless afternoons. How they know the right day is still being studied.'
  },
  winter: {
    t: 'Winter Rest',
    x: 'In autumn ants eat their fill. They store the fat in their abdomen. Then they move deep into the ground, where it does not freeze. There they sit close together and hardly move.',
    regel: 'Each ant needs 3 sugar and 1 protein. Work it out for your whole colony!',
    mehr: 'In Germany, garden ants rest from about October to March. Their bodies work very slowly then. The queen lays no eggs during this time either.'
  },
  specht: {
    t: 'The Green Woodpecker',
    x: 'The green woodpecker likes ants best of all. It looks for them on the ground and drills holes into their nests. Its tongue is long and sticky. It uses it to pull the ants out of their tunnels.',
    regel: 'If you see a dark shadow, tap it quickly. Then your ants run away.',
    mehr: 'Its tongue reaches about 10 centimetres out of its beak. In snow it even digs tunnels to ant mounds. Its call sounds like loud laughter.'
  },
  kammern: {
    t: 'A House with Many Rooms',
    x: 'An ant nest is made of tunnels and chambers. Every chamber has a purpose. Some hold the brood, others hold food. The ants dig without a plan. Each one carries crumb after crumb outside.',
    regel: 'Keep your finger on the glowing soil and drag a box. Rows times squares per row gives the size. Food stores stay dry, brood likes it a little damp. More diggers are faster, but only three ants fit at each square.',
    mehr: 'Researchers have poured plaster or liquid metal into nests to see their shape. The biggest nests of leafcutter ants go several metres deep.'
  },
  arbeit: {
    t: 'Who Does What?',
    x: 'Ants share the work. Young ants mostly stay in the nest and look after the brood. Older ants dig or go outside. That is where it is most dangerous. If help is missing somewhere, they switch jobs.',
    regel: '1 ant can look after 4 larvae. Work out how many you need!',
    mehr: 'Nobody gives orders in an ant nest, not even the queen. Every ant can tell from smells and meetings what needs doing. In the game the queen gives you tasks so that you can plan.'
  },
  abfall: {
    t: 'Rubbish Collection',
    x: 'Ants have rubbish too: empty cases, food scraps and dead animals. Fungi and bacteria grow in it. So they carry the waste away from the brood. That keeps the colony healthy.',
    regel: 'There must be at least 3 squares of soil between the waste chamber and the brood chamber.',
    mehr: 'Many species put their rubbish into special chambers or onto a heap outside the nest. Ants also clean each other and remove fungus spores that way.'
  },
  bestattung: {
    t: 'Tidying Up After the Fight',
    x: 'Ants do not leave their dead lying around. They can tell by the smell that an ant has died. Then one of them grabs it with its jaws and carries it away. That way diseases do not spread.',
    regel: 'Tap a dead ant and send someone. One ant carries one dead ant. That gives 1 protein.',
    mehr: 'Many species put their dead on a rubbish heap. But after big battles, red wood ants also carry fallen ants into the nest as food. In spring, when there is little other prey, that helps the colony.'
  },
  fischchen: {
    t: 'The Secret Lodger',
    x: 'The ant silverfish is a small insect without wings. It lives right inside the ant nest. When ants feed each other, it quickly snatches a drop. Then it darts away.',
    regel: 'If you see a silverfish in the stores, tap it quickly!',
    mehr: 'It is related to the silverfish in your bathroom. Animals that live with ants are called “ant guests”. There are a great many species of them.'
  }
});

KARTEN.kampfameisen = {
  t: 'Fighter Ants',
  x: 'In some species not all workers look the same. Some are much bigger and have a thick head with strong jaws. They crack seeds and defend the nest. Whether a larva gets that big also depends on its food.',
  regel: 'Build a soldier chamber and tap it. A fighter ant costs 6 sugar and 3 protein. It bites as hard as 3 workers.',
  mehr: 'Big-headed ants are one example. Fighter ants are sisters of the workers, so they are females too. Not every ant species has them: the colony in this game is a mix of several species.'
};
KARTEN.saeure = {
  t: 'Acid as a Weapon',
  x: 'Wood ants have no sting. They spray formic acid from their abdomen. It burns in their enemies’ eyes and wounds. When a big animal attacks the nest, many ants spray at the same time.',
  regel: 'Acid shooters hit from a distance. They are strongest against big animals and nests. An acid mound protects a spot even without a troop.',
  mehr: 'Some birds sit in an ant heap on purpose. Researchers think that the acid drives mites and other pests out of their feathers. This is called “anting”.'
};
KARTEN.bauten = {
  t: 'A Building for Every Purpose',
  x: 'Ants build more than just a nest. Garden ants put up little stables of soil over their aphids. That protects the aphids from rain and robbers. Inside the nest there are chambers for brood and stores.',
  regel: 'Tap “Build”. More workers are faster: twice as many need only half the time.',
  mehr: 'Real nests have no soldier chambers or acid mounds, we made those up for the game. But ants really do carry their brood to wherever it is warm enough.'
};

const MISSIONEN = [
  { t: 'The Queen', x: 'You are all alone. Dig yourself in and raise your first daughters.', karten: ['koenigin', 'erde', 'eingang', 'verwandlung'], neu: 'koenigin' },
  { t: 'First Workers', x: 'A few weeks later there are eight ants. Now you open the nest and look for food.', karten: ['duft', 'futter', 'tragen', 'spinne', 'kaefer', 'bauten', 'zweignest'], neu: 'duft' },
  { t: 'The Nest Grows', x: 'It is getting crowded in the nest. Plan chambers for stores, brood and waste, and share out the work.', karten: ['kammern', 'arbeit', 'abfall', 'fischchen'], neu: 'kammern' }, { t: 'The Aphid Herd', x: 'Aphids live in the meadow. They give sweet honeydew. Bring it home and protect the herd.', karten: ['laeuse', 'marienkaefer', 'futter', 'zweignest'], neu: 'laeuse' },
  { t: 'Summer Rain', x: 'Dark clouds! The water is rising in the nest. Bring the brood to higher chambers in time.', karten: ['regen', 'verwandlung', 'kammern'], neu: 'regen' },
  { t: 'The Neighbours', x: 'Red ants want your meadow. Raise a big colony, fight off their troops and drive them away.', karten: ['nachbarn', 'bestattung', 'kampfameisen', 'saeure', 'bauten', 'futter'], neu: 'nachbarn' },
  { t: 'Wedding Flight', x: 'A hot summer day. Young queens with wings want to set off. Bring them safely to the launch sites.', karten: ['flug', 'wetter', 'spinne', 'koenigin'], neu: 'flug' },
  { t: 'Before the Winter', x: 'The leaves are falling. Gather food for the winter rest. And watch out: a bird is very hungry for ants.', karten: ['winter', 'specht', 'saeure', 'futter'], neu: 'winter' }
];

/* Schwierigkeit: hier lässt sich das Spiel feinjustieren */
const STUFEN = {
  entdecker: { t: 'Explorer', x: 'Plenty of time, gentle enemies', verbrauch: 0.03, hunger: 45, kaefer1: 110, biss: 6, zucker: 0.006, raub1: 200, raubAlle: 140, gegnerHp: 0.7, gegnerTakt: 1.7, zeit: 600, hungertod: 0, k: 0.7, zf: 1.5, volk: 30, volk3: 45, zeit3: 720, raub3: 80, vorrat: 40 },
  normal: { t: 'Normal', x: 'The way it is meant to be', verbrauch: 0.07, hunger: 28, kaefer1: 65, biss: 12, zucker: 0.01, raub1: 110, raubAlle: 85, gegnerHp: 1, gegnerTakt: 1, zeit: 420, hungertod: 1, k: 1, zf: 1, volk: 45, volk3: 60, zeit3: 480, raub3: 45, vorrat: 80 },
  meister: { t: 'Master', x: 'For grown-ups and experts', verbrauch: 0.11, hunger: 18, kaefer1: 42, biss: 18, zucker: 0.016, raub1: 70, raubAlle: 55, gegnerHp: 1.5, gegnerTakt: 0.7, zeit: 390, hungertod: 1.6, k: 1.4, zf: 0.85, volk: 60, volk3: 80, zeit3: 480, raub3: 28, vorrat: 120 }
};
