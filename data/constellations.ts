export type SkyRegion = 'north' | 'winter' | 'spring' | 'summer' | 'autumn' | 'south'

export interface Constellation {
  /** Official three-letter code, e.g. "Ori" */
  id: string
  name: string
  meaning: string
  region: SkyRegion
  /** Brightest star. Checked against the star catalogue by scripts/build-sky-data.mjs */
  star: string
  fact: string
}

const c = (id: string, name: string, meaning: string, star: string, fact: string) => ({ id, name, meaning, star, fact })

// Within each region, the easiest constellations to spot come first.
const byRegion: Record<SkyRegion, ReturnType<typeof c>[]> = {
  north: [
    c('UMa', 'Ursa Major', 'The Great Bear', 'Alioth', 'Its seven brightest stars make the Big Dipper, also called the Plough. Two of them point the way to the North Star.'),
    c('UMi', 'Ursa Minor', 'The Little Bear', 'Polaris', 'The tip of its tail is Polaris, the North Star. The whole northern sky seems to spin around it.'),
    c('Cas', 'Cassiopeia', 'The Queen', 'Gamma Cassiopeiae', 'Look for a big letter W, or an M when it is upside down. In the story, Cassiopeia was a queen who bragged too much.'),
    c('Cep', 'Cepheus', 'The King', 'Alderamin', 'It looks like a house drawn by a child, with a pointy roof. Cepheus was the husband of Queen Cassiopeia.'),
    c('Dra', 'Draco', 'The Dragon', 'Eltanin', 'This dragon curls around the Little Bear. About 5,000 years ago, its star Thuban was the North Star.'),
    c('Cam', 'Camelopardalis', 'The Giraffe', 'Beta Camelopardalis', 'Its name comes from an old word for giraffe that means "camel-leopard": a long neck like a camel and spots like a leopard.'),
  ],
  winter: [
    c('Ori', 'Orion', 'The Hunter', 'Rigel', 'Three bright stars in a row make Orion’s Belt. Near the belt is a glowing cloud, the Orion Nebula, where new stars are being born.'),
    c('CMa', 'Canis Major', 'The Great Dog', 'Sirius', 'Home of Sirius, the brightest star in the night sky. In the story, this is one of Orion’s hunting dogs.'),
    c('Tau', 'Taurus', 'The Bull', 'Aldebaran', 'The orange star Aldebaran is the bull’s eye. Taurus also holds the Pleiades, a tiny cluster nicknamed the Seven Sisters.'),
    c('Gem', 'Gemini', 'The Twins', 'Pollux', 'The two brightest stars, Castor and Pollux, are the heads of twin brothers standing side by side.'),
    c('Aur', 'Auriga', 'The Charioteer', 'Capella', 'Capella means "little goat". The charioteer is often drawn carrying a mother goat and her kids.'),
    c('CMi', 'Canis Minor', 'The Little Dog', 'Procyon', 'It is drawn with just two stars! Procyon means "before the dog", because in northern lands it rises before Sirius, the Dog Star.'),
    c('Lep', 'Lepus', 'The Hare', 'Arneb', 'The hare hides right under Orion’s feet, with the Great Dog close behind it.'),
    c('Eri', 'Eridanus', 'The River', 'Achernar', 'A long, winding river of stars that starts near Orion’s foot. Its brightest star, Achernar, means "end of the river".'),
    c('Mon', 'Monoceros', 'The Unicorn', 'Beta Monocerotis', 'A faint unicorn between Orion’s two dogs. It holds the Rosette Nebula, a cloud shaped like a rose.'),
    c('Col', 'Columba', 'The Dove', 'Phact', 'It was named about 400 years ago after the dove that Noah sent out from the Ark.'),
    c('Lyn', 'Lynx', 'The Lynx', 'Alpha Lyncis', 'Its stars are so faint that its inventor, Johannes Hevelius, said you need the eyes of a lynx to see it.'),
    c('Cae', 'Caelum', 'The Chisel', 'Alpha Caeli', 'One of the smallest and faintest constellations. It is a sculptor’s tool for carving.'),
  ],
  spring: [
    c('Leo', 'Leo', 'The Lion', 'Regulus', 'A backwards question mark makes the lion’s head and mane. The bright star at the bottom, Regulus, means "little king".'),
    c('Vir', 'Virgo', 'The Maiden', 'Spica', 'The second-largest constellation of all. Spica means "ear of wheat", which the maiden holds in her hand.'),
    c('Boo', 'Boötes', 'The Herdsman', 'Arcturus', 'It looks like a giant kite or an ice cream cone. Follow the curve of the Big Dipper’s handle to find its bright star Arcturus.'),
    c('Cnc', 'Cancer', 'The Crab', 'Tarf', 'The faintest zodiac constellation. In the middle is the Beehive, a cluster with hundreds of stars.'),
    c('Crv', 'Corvus', 'The Crow', 'Gienah', 'Four stars make a small, lopsided box. In a Greek story, the god Apollo put this crow in the sky.'),
    c('Hya', 'Hydra', 'The Water Snake', 'Alphard', 'The largest constellation of all 88. Alphard means "the solitary one", because there are no other bright stars near it.'),
    c('Com', 'Coma Berenices', 'Berenice’s Hair', 'Beta Comae Berenices', 'Named after a real person: Queen Berenice of Egypt, who cut off her long hair as a gift to the gods.'),
    c('CVn', 'Canes Venatici', 'The Hunting Dogs', 'Cor Caroli', 'Two dogs helping the Herdsman. The name Cor Caroli means "Charles’s heart", after a king of England.'),
    c('Crt', 'Crater', 'The Cup', 'Delta Crateris', 'Shaped like a goblet, it sits on the back of Hydra, the Water Snake. Crater is the Latin word for a mixing bowl.'),
    c('LMi', 'Leo Minor', 'The Little Lion', 'Praecipua', 'A small, faint lion cub between Leo and the Great Bear. Its star Praecipua means "the chief one".'),
    c('Sex', 'Sextans', 'The Sextant', 'Alpha Sextantis', 'A sextant is a tool for measuring where stars are in the sky. Astronomers used one before telescopes became common.'),
    c('Ant', 'Antlia', 'The Air Pump', 'Alpha Antliae', 'Named after a science machine from the 1600s that could pump the air out of a container.'),
    c('Pyx', 'Pyxis', 'The Compass', 'Alpha Pyxidis', 'A ship’s compass. It sits next to the stars that once made up a giant ship called Argo Navis.'),
  ],
  summer: [
    c('Sco', 'Scorpius', 'The Scorpion', 'Antares', 'It really looks like a scorpion, with a curved tail. Its red heart, Antares, is hundreds of times wider than our Sun.'),
    c('Cyg', 'Cygnus', 'The Swan', 'Deneb', 'A swan flying along the Milky Way. Its brightest stars also make a big cross, called the Northern Cross.'),
    c('Lyr', 'Lyra', 'The Lyre', 'Vega', 'A lyre is a small harp. Its brilliant star Vega is one corner of the Summer Triangle.'),
    c('Aql', 'Aquila', 'The Eagle', 'Altair', 'In the stories, this eagle carried thunderbolts for Zeus. Altair is a corner of the Summer Triangle.'),
    c('Sgr', 'Sagittarius', 'The Archer', 'Kaus Australis', 'Its brightest stars look like a teapot! The center of our galaxy, the Milky Way, is in this direction.'),
    c('Her', 'Hercules', 'The Hero', 'Kornephoros', 'Four stars called the Keystone make his body. Along one side is a ball of hundreds of thousands of stars, called M13.'),
    c('CrB', 'Corona Borealis', 'The Northern Crown', 'Alphecca', 'A neat half-circle of stars, like a sparkling crown. In the story it belonged to Princess Ariadne.'),
    c('Oph', 'Ophiuchus', 'The Serpent Bearer', 'Rasalhague', 'A man holding a giant snake. The Sun passes in front of Ophiuchus each December, but it is not one of the 12 zodiac signs.'),
    c('Lib', 'Libra', 'The Scales', 'Zubeneschamali', 'The only zodiac constellation that is not a person or an animal. Its stars used to be the claws of the Scorpion.'),
    c('Del', 'Delphinus', 'The Dolphin', 'Rotanev', 'A tiny diamond with a tail that looks like a leaping dolphin. Read Rotanev backwards: it is part of an astronomer’s name, Venator!'),
    c('Ser', 'Serpens', 'The Snake', 'Unukalhai', 'The only constellation cut into two pieces. Ophiuchus stands in the middle, holding the head on one side and the tail on the other.'),
    c('Sge', 'Sagitta', 'The Arrow', 'Gamma Sagittae', 'The third-smallest constellation. It really does look like a little arrow flying between the Eagle and the Swan.'),
    c('CrA', 'Corona Australis', 'The Southern Crown', 'Beta Coronae Australis', 'A small, faint curve of stars at the Archer’s feet, matching the Northern Crown.'),
    c('Sct', 'Scutum', 'The Shield', 'Alpha Scuti', 'Named for a Polish king, John III Sobieski, after he won a famous battle in 1683.'),
    c('Vul', 'Vulpecula', 'The Fox', 'Anser', 'It was first called "the fox and the goose". The goose is gone, but its star is still called Anser, which means goose.'),
  ],
  autumn: [
    c('Peg', 'Pegasus', 'The Winged Horse', 'Enif', 'Look for the Great Square, which makes the horse’s body. Enif, its brightest star, is the horse’s nose.'),
    c('And', 'Andromeda', 'The Princess', 'Alpheratz', 'Here you can find the Andromeda Galaxy. It is about 2.5 million light-years away, and you can see it without a telescope on a dark night.'),
    c('Per', 'Perseus', 'The Hero', 'Mirfak', 'He saved Princess Andromeda from a sea monster. Every August, the Perseid shooting stars seem to come from here.'),
    c('Ari', 'Aries', 'The Ram', 'Hamal', 'In the story, this ram had a golden fleece. Hamal comes from an Arabic word for lamb or ram.'),
    c('Psc', 'Pisces', 'The Fishes', 'Alpherg', 'Two fish tied together by a long ribbon of faint stars. It makes a giant letter V.'),
    c('Aqr', 'Aquarius', 'The Water Bearer', 'Sadalsuud', 'A person pouring water from a jar. The name Sadalsuud means something like "luckiest of the lucky".'),
    c('Cap', 'Capricornus', 'The Sea Goat', 'Deneb Algedi', 'A funny mix: the front of a goat and the tail of a fish! It is one of the oldest constellations.'),
    c('Cet', 'Cetus', 'The Sea Monster', 'Diphda', 'Its star Mira slowly fades until you cannot see it, then brightens again. This takes about 11 months. Cetus is also called the Whale.'),
    c('PsA', 'Piscis Austrinus', 'The Southern Fish', 'Fomalhaut', 'Fomalhaut means "mouth of the fish". The fish is drinking the water that Aquarius pours.'),
    c('Tri', 'Triangulum', 'The Triangle', 'Beta Trianguli', 'A small, thin triangle of three stars. It holds the Triangulum Galaxy, one of the closest big galaxies to ours.'),
    c('Lac', 'Lacerta', 'The Lizard', 'Alpha Lacertae', 'A little zigzag lizard between the Swan and the Princess.'),
    c('Equ', 'Equuleus', 'The Little Horse', 'Kitalpha', 'The second-smallest constellation. This small horse sits right beside the nose of Pegasus.'),
    c('Scl', 'Sculptor', 'The Sculptor', 'Alpha Sculptoris', 'It was first called "the Sculptor’s Workshop". It holds a bright spiral galaxy nicknamed the Silver Coin.'),
    c('For', 'Fornax', 'The Furnace', 'Dalim', 'The Hubble Space Telescope stared at a tiny dark spot here and found thousands of faraway galaxies.'),
    c('Mic', 'Microscopium', 'The Microscope', 'Gamma Microscopii', 'Named after the tool scientists use to look at tiny things.'),
  ],
  south: [
    c('Cru', 'Crux', 'The Southern Cross', 'Acrux', 'The smallest of all 88 constellations, but one of the most famous. It is on the flags of Australia, New Zealand and Brazil!'),
    c('Cen', 'Centaurus', 'The Centaur', 'Rigil Kentaurus', 'Half man, half horse. The closest stars to our Sun are here, a little over 4 light-years away.'),
    c('Car', 'Carina', 'The Keel', 'Canopus', 'The bottom of the giant ship Argo Navis. Canopus is the second-brightest star in the night sky.'),
    c('Vel', 'Vela', 'The Sails', 'Gamma Velorum', 'The sails of the ship Argo Navis. Astronomers split the huge ship into three constellations: Carina, Puppis and Vela.'),
    c('Pup', 'Puppis', 'The Stern', 'Naos', 'The stern is the back of a ship. Naos is a very hot, blue star.'),
    c('Gru', 'Grus', 'The Crane', 'Alnair', 'A long-necked bird. It is one of four bird constellations close together, along with the Phoenix, the Toucan and the Peacock.'),
    c('Phe', 'Phoenix', 'The Phoenix', 'Ankaa', 'The magical bird that burns up and is born again from its own ashes.'),
    c('Pav', 'Pavo', 'The Peacock', 'Peacock', 'Its brightest star is simply called Peacock! It got the name in the 1930s so that pilots could use it to find their way.'),
    c('TrA', 'Triangulum Australe', 'The Southern Triangle', 'Atria', 'Its three stars are brighter than those of the northern Triangle. The name Atria is short for Alpha Trianguli Australis.'),
    c('Lup', 'Lupus', 'The Wolf', 'Alpha Lupi', 'In the year 1006, a star exploded here. It was one of the brightest star explosions people have ever recorded.'),
    c('Ara', 'Ara', 'The Altar', 'Beta Arae', 'In Greek stories, the gods made a promise at this altar before they fought the Titans.'),
    c('Tuc', 'Tucana', 'The Toucan', 'Alpha Tucanae', 'Next to the toucan is the Small Magellanic Cloud, a little galaxy near our own that looks like a scrap of cloud.'),
    c('Hyi', 'Hydrus', 'The Little Water Snake', 'Beta Hydri', 'Do not mix it up with Hydra! This small snake lives far in the south, between two little galaxies.'),
    c('Mus', 'Musca', 'The Fly', 'Alpha Muscae', 'The only insect among the 88 constellations. You can find it just south of the Southern Cross.'),
    c('Dor', 'Dorado', 'The Dolphinfish', 'Alpha Doradus', 'It holds most of the Large Magellanic Cloud, a small galaxy you can see without a telescope from southern lands.'),
    c('Pic', 'Pictor', 'The Easel', 'Alpha Pictoris', 'Named after a painter’s easel. Its star Beta Pictoris has a disk of dust and young planets around it.'),
    c('Ret', 'Reticulum', 'The Reticle', 'Alpha Reticuli', 'A reticle is a set of fine lines inside a telescope that helps astronomers measure where stars are.'),
    c('Hor', 'Horologium', 'The Clock', 'Alpha Horologii', 'Named after a pendulum clock, which astronomers used to time the stars.'),
    c('Vol', 'Volans', 'The Flying Fish', 'Beta Volantis', 'Flying fish leap out of the sea and glide on their fins. Sailors saw them in warm oceans.'),
    c('Ind', 'Indus', 'The Indian', 'Alpha Indi', 'Created by Dutch sailors and mapmakers in the 1590s, to show a person they met on their travels.'),
    c('Cir', 'Circinus', 'The Drawing Compass', 'Alpha Circini', 'The tool you use to draw circles in math class. It is the fourth-smallest constellation.'),
    c('Nor', 'Norma', 'The Set Square', 'Gamma Normae', 'A carpenter’s tool for making perfect corners. It sits next to the drawing compass.'),
    c('Tel', 'Telescopium', 'The Telescope', 'Alpha Telescopii', 'Named after the tool astronomers use to look deep into space.'),
    c('Cha', 'Chamaeleon', 'The Chameleon', 'Alpha Chamaeleontis', 'Like a real chameleon, it is hard to spot, because its stars are faint.'),
    c('Aps', 'Apus', 'The Bird of Paradise', 'Alpha Apodis', 'Its name means "without feet", because people in Europe once wrongly thought birds of paradise had no feet!'),
    c('Men', 'Mensa', 'The Table Mountain', 'Alpha Mensae', 'The faintest constellation of all. It is named after Table Mountain in Cape Town, South Africa.'),
    c('Oct', 'Octans', 'The Octant', 'Nu Octantis', 'It contains the south pole of the sky. There is no bright "South Star" like Polaris in the north.'),
  ],
}

export const constellations: Constellation[] = (Object.keys(byRegion) as SkyRegion[]).flatMap(region =>
  byRegion[region].map(item => ({ ...item, region })),
)

export const constellationById = new Map(constellations.map(x => [x.id, x]))

/** Meaning for use inside a sentence: "the Great Bear". */
export const meaningInSentence = (x: Constellation) => x.meaning.replace(/^The /, 'the ')

/** True when the star has its own name, not just a Greek letter plus the constellation name. */
export const hasProperStarName = (x: Constellation) => !/^(Alpha|Beta|Gamma|Delta|Nu) /.test(x.star)
