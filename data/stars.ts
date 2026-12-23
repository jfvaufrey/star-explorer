export interface BrightStar {
  name: string
  /** Constellation code */
  con: string
  /** Rounded distance in light-years. Far stars are hard to measure, so treat these as "about". */
  lightYears: number
  fact: string
}

const s = (name: string, con: string, lightYears: number, fact: string): BrightStar => ({ name, con, lightYears, fact })

export const brightStars: BrightStar[] = [
  s('Sirius', 'CMa', 9, 'The brightest star in the night sky, nicknamed the Dog Star. A tiny, dim star circles around it.'),
  s('Polaris', 'UMi', 430, 'The North Star. If you face it, you are facing north. It is not the brightest star, just the most useful one!'),
  s('Betelgeuse', 'Ori', 550, 'A red supergiant so big that, in place of our Sun, it would swallow up Mars. One day it will explode.'),
  s('Rigel', 'Ori', 860, 'Orion’s bright blue-white foot. It shines tens of thousands of times more brightly than our Sun.'),
  s('Vega', 'Lyr', 25, 'In about 12,000 years, Vega will be close to the north pole of the sky and will be the bright "north star".'),
  s('Arcturus', 'Boo', 37, 'The brightest star in the northern half of the sky. Follow the Big Dipper’s handle: "arc to Arcturus"!'),
  s('Aldebaran', 'Tau', 65, 'The bull’s orange eye. The name means "the follower", because it follows the Pleiades across the sky.'),
  s('Antares', 'Sco', 550, 'The red heart of the Scorpion. Its name means "rival of Mars", because both look reddish.'),
  s('Capella', 'Aur', 43, 'It looks like one star, but it is really two yellow giants circling each other, with two small stars far away.'),
  s('Procyon', 'CMi', 11, 'One of our closest bright neighbors. With Sirius and Betelgeuse, it makes the Winter Triangle.'),
  s('Pollux', 'Gem', 34, 'An orange giant star. Astronomers have found signs of a planet going around it.'),
  s('Castor', 'Gem', 51, 'Pollux’s twin holds a surprise: it is really six stars all moving together!'),
  s('Deneb', 'Cyg', 2000, 'The swan’s tail. It is one of the farthest stars you can easily see, but it still looks bright because it is a supergiant.'),
  s('Altair', 'Aql', 17, 'It spins so fast, about once every 9 hours, that it is squashed like a ball being sat on.'),
  s('Regulus', 'Leo', 79, 'The lion’s heart. It spins so fast that it is shaped like an egg.'),
  s('Spica', 'Vir', 250, 'From Arcturus, keep following the curve and "speed on to Spica". It is really two hot stars very close together.'),
  s('Fomalhaut', 'PsA', 25, 'Sometimes called the loneliest star, because no other bright stars are near it. It has a huge ring of dust.'),
  s('Mizar', 'UMa', 83, 'In the middle of the Big Dipper’s handle. Look closely: can you see its little neighbor, Alcor?'),
  s('Algol', 'Per', 90, 'The "Demon Star". Every three days or so it dims for a few hours, because another star passes in front of it.'),
  s('Canopus', 'Car', 310, 'The second-brightest star in the night sky. Spacecraft have used it to work out which way they are pointing.'),
  s('Rigil Kentaurus', 'Cen', 4, 'Also called Alpha Centauri, it is part of the closest star system to our Sun. It is a lot like our Sun.'),
  s('Hadar', 'Cen', 390, 'With Rigil Kentaurus, it makes "the Pointers", two stars that point to the Southern Cross.'),
  s('Acrux', 'Cru', 320, 'The bottom star of the Southern Cross. It is really several stars that look like one.'),
  s('Achernar', 'Eri', 140, 'It spins so fast that it is much wider around the middle than from top to bottom. The name means "end of the river".'),
]
export const starByName = new Map(brightStars.map(x => [x.name, x]))
