// animals.js - Procedural animal generation for survival exploration game
// Generates 1000+ unique animal species from templates at module load time

// ── Deterministic seeded RNG ────────────────────────────────────────────────
function createRng(seed) {
  let s = seed | 0;
  return {
    next() {
      s = (s * 1664525 + 1013904223) & 0x7fffffff;
      return s / 0x7fffffff;
    },
    nextInt(min, max) {
      return Math.floor(this.next() * (max - min + 1)) + min;
    },
    pick(arr) {
      return arr[Math.floor(this.next() * arr.length)];
    },
    pickN(arr, n) {
      const shuffled = [...arr];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(this.next() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled.slice(0, n);
    },
    chance(p) {
      return this.next() < p;
    },
  };
}

// ── Constants ───────────────────────────────────────────────────────────────
export const ANIMAL_CATEGORIES = [
  'mammal', 'bird', 'reptile', 'fish', 'insect',
  'amphibian', 'arachnid', 'crustacean', 'mollusk', 'worm',
];

export const ANIMAL_SUBCATEGORIES = {
  mammal: ['canine', 'feline', 'ursine', 'mustelid', 'rodent', 'ungulate', 'primate', 'chiroptera', 'marine_mammal', 'lagomorph', 'insectivore', 'proboscid'],
  bird: ['raptor', 'waterfowl', 'songbird', 'corvid', 'flightless', 'tropical', 'scavenger', 'shorebird', 'gamebird'],
  reptile: ['snake_venomous', 'snake_constrictor', 'snake_small', 'lizard_small', 'lizard_large', 'turtle', 'crocodilian'],
  fish: ['freshwater', 'saltwater', 'predatory_fish', 'small_fish', 'exotic_fish', 'flatfish', 'eel'],
  insect: ['flying_insect', 'crawling_insect', 'beneficial_insect', 'parasitic_insect', 'social_insect'],
  amphibian: ['frog', 'toad', 'salamander', 'newt', 'caecilian'],
  arachnid: ['spider', 'scorpion', 'tick', 'mite'],
  crustacean: ['crab', 'lobster', 'shrimp', 'crayfish', 'barnacle'],
  mollusk: ['snail', 'slug', 'bivalve', 'cephalopod'],
  worm: ['earthworm', 'leech', 'flatworm'],
};

// ── Biome IDs ───────────────────────────────────────────────────────────────
const BIOMES = {
  FOREST_TEMPERATE: 'forest_temperate',
  FOREST_BOREAL: 'forest_boreal',
  FOREST_TROPICAL: 'forest_tropical',
  GRASSLAND: 'grassland',
  SAVANNA: 'savanna',
  DESERT: 'desert',
  TUNDRA: 'tundra',
  MOUNTAIN: 'mountain',
  SWAMP: 'swamp',
  RIVER: 'river',
  LAKE: 'lake',
  OCEAN_SHALLOW: 'ocean_shallow',
  OCEAN_DEEP: 'ocean_deep',
  CORAL_REEF: 'coral_reef',
  CAVE: 'cave',
  JUNGLE: 'jungle',
  TAIGA: 'taiga',
  STEPPE: 'steppe',
  MANGROVE: 'mangrove',
  WETLAND: 'wetland',
  COAST: 'coast',
  VOLCANIC: 'volcanic',
  ARCTIC: 'arctic',
};

const B = BIOMES;

// ── Prefix / suffix pools for name variation ────────────────────────────────
const COLOR_PREFIXES = [
  'Gray', 'Silver', 'Golden', 'Crimson', 'Scarlet', 'Azure', 'Russet', 'Tawny',
  'Ivory', 'Ebony', 'Amber', 'Copper', 'Jade', 'Obsidian', 'Pale', 'Dusky',
  'Ashen', 'Spotted', 'Striped', 'Banded', 'Mottled', 'White', 'Dark', 'Red',
  'Brown', 'Black', 'Blue', 'Green',
];

const ENVIRONMENT_PREFIXES = [
  'Mountain', 'Forest', 'Desert', 'Swamp', 'River', 'Cave', 'Coastal', 'Arctic',
  'Tundra', 'Highland', 'Lowland', 'Marsh', 'Prairie', 'Savanna', 'Jungle',
  'Reef', 'Deep', 'Steppe', 'Canyon', 'Valley', 'Ridge', 'Dune', 'Frost',
  'Storm', 'Shadow', 'Dawn', 'Dusk', 'Night', 'Iron', 'Stone',
];

const SIZE_PREFIXES = [
  'Greater', 'Lesser', 'Giant', 'Dwarf', 'Common', 'Grand', 'Pygmy', 'Long',
  'Short', 'Broad', 'Slender', 'Thick', 'Narrow',
];

const ALL_PREFIXES = [...COLOR_PREFIXES, ...ENVIRONMENT_PREFIXES, ...SIZE_PREFIXES];

// ── Default properties factory ──────────────────────────────────────────────
function defaultProps() {
  return {
    meat: 0, skin: false, bones: false, feathers: false, venom: false,
    venomLevel: 0, wool: false, milk: false, eggs: false, shell: false,
    fat: 0, teeth: false, claws: false, ink: false, silk: false,
    honey: false, wax: false, pearl: false,
  };
}

// ── Template definition ─────────────────────────────────────────────────────
// Each template has base stats and name lists; the generator creates variations.

const TEMPLATES = [];

// Helper to push a template
function T(t) { TEMPLATES.push(t); }

// ─── MAMMALS ────────────────────────────────────────────────────────────────

// Large predators - Canines
T({
  category: 'mammal', subcategory: 'canine',
  baseNames: ['Wolf', 'Coyote', 'Wild Dog', 'Jackal', 'Dingo', 'Dire Wolf', 'Fenrir Hound'],
  biomePool: [B.FOREST_TEMPERATE, B.FOREST_BOREAL, B.GRASSLAND, B.TUNDRA, B.TAIGA, B.STEPPE, B.MOUNTAIN],
  biomePick: [2, 4],
  rarity: [2, 6], moveSpeed: [2, 3], attackLevel: [5, 8], behavior: ['aggressive', 'territorial'],
  size: ['medium', 'large'], aquatic: false, flying: false, nocturnal: [true, false], canSwim: true,
  heightRange: [0, 6],
  props: { meat: [2, 4], skin: true, bones: true, teeth: true, claws: true, fat: [0, 2] },
  attackTrigger: ['proximity', 'proximity', 'always'], defenseValue: [4, 7],
  desc: ['A pack hunter with keen senses.', 'Lean and cunning predator of the wilds.', 'Howls echo across the terrain at dusk.', 'A relentless hunter that tracks prey for miles.'],
});

// Large predators - Felines
T({
  category: 'mammal', subcategory: 'feline',
  baseNames: ['Lion', 'Tiger', 'Panther', 'Leopard', 'Cougar', 'Lynx', 'Jaguar', 'Sabertooth'],
  biomePool: [B.FOREST_TEMPERATE, B.FOREST_TROPICAL, B.GRASSLAND, B.SAVANNA, B.JUNGLE, B.MOUNTAIN, B.STEPPE],
  biomePick: [2, 4],
  rarity: [3, 8], moveSpeed: [3, 4], attackLevel: [6, 9], behavior: ['aggressive', 'territorial'],
  size: ['medium', 'large'], aquatic: false, flying: false, nocturnal: [true, false], canSwim: false,
  heightRange: [0, 7],
  props: { meat: [3, 5], skin: true, bones: true, teeth: true, claws: true, fat: [1, 2] },
  attackTrigger: ['proximity', 'always'], defenseValue: [5, 8],
  desc: ['A silent apex predator.', 'Muscular and lethal, a terror in the tall grass.', 'Its gaze alone freezes prey in place.', 'Paws silent as shadow across the ground.'],
});

// Bears
T({
  category: 'mammal', subcategory: 'ursine',
  baseNames: ['Bear', 'Grizzly', 'Polar Bear', 'Black Bear', 'Cave Bear', 'Sun Bear', 'Kodiak'],
  biomePool: [B.FOREST_TEMPERATE, B.FOREST_BOREAL, B.TUNDRA, B.MOUNTAIN, B.TAIGA, B.ARCTIC, B.CAVE],
  biomePick: [2, 3],
  rarity: [3, 7], moveSpeed: [2, 3], attackLevel: [7, 10], behavior: ['territorial', 'aggressive'],
  size: ['large', 'huge'], aquatic: false, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 5],
  props: { meat: [4, 5], skin: true, bones: true, teeth: true, claws: true, fat: [2, 3] },
  attackTrigger: ['proximity', 'disturbed'], defenseValue: [6, 9],
  desc: ['An enormous beast that dominates its territory.', 'Deceptively fast despite its bulk.', 'Hibernates through winter, ferocious when awake.', 'A formidable creature best avoided.'],
});

// Mustelids (weasels, badgers, wolverines, otters)
T({
  category: 'mammal', subcategory: 'mustelid',
  baseNames: ['Weasel', 'Badger', 'Wolverine', 'Otter', 'Mink', 'Ferret', 'Marten', 'Fisher', 'Stoat', 'Ermine'],
  biomePool: [B.FOREST_TEMPERATE, B.FOREST_BOREAL, B.GRASSLAND, B.RIVER, B.WETLAND, B.TAIGA, B.SWAMP],
  biomePick: [2, 3],
  rarity: [2, 5], moveSpeed: [1, 2], attackLevel: [2, 6], behavior: ['territorial', 'neutral'],
  size: ['tiny', 'small', 'medium'], aquatic: false, flying: false, nocturnal: [true, false], canSwim: true,
  heightRange: [0, 3],
  props: { meat: [1, 2], skin: true, bones: true, teeth: true, claws: true, fat: [0, 1] },
  attackTrigger: ['disturbed', 'proximity'], defenseValue: [2, 5],
  desc: ['Quick and ferocious for its size.', 'A tenacious creature that fights far above its weight.', 'Slinks through underbrush with practiced stealth.'],
});

// Foxes
T({
  category: 'mammal', subcategory: 'canine',
  baseNames: ['Fox', 'Arctic Fox', 'Fennec', 'Kit Fox', 'Red Fox', 'Swift Fox'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.DESERT, B.TUNDRA, B.ARCTIC, B.STEPPE, B.TAIGA],
  biomePick: [2, 3],
  rarity: [2, 4], moveSpeed: [2, 3], attackLevel: [2, 4], behavior: ['neutral', 'territorial'],
  size: ['small', 'medium'], aquatic: false, flying: false, nocturnal: true, canSwim: false,
  heightRange: [0, 4],
  props: { meat: [1, 2], skin: true, bones: true, teeth: true, fat: [0, 1] },
  attackTrigger: ['disturbed', 'none'], defenseValue: [2, 3],
  desc: ['Clever and elusive.', 'A wily predator of small game.', 'Its bushy tail trails behind like a flame.'],
});

// Hyenas
T({
  category: 'mammal', subcategory: 'canine',
  baseNames: ['Hyena', 'Spotted Hyena', 'Striped Hyena', 'Laughing Hyena'],
  biomePool: [B.SAVANNA, B.GRASSLAND, B.DESERT, B.STEPPE],
  biomePick: [2, 3],
  rarity: [3, 5], moveSpeed: [2, 3], attackLevel: [5, 7], behavior: ['aggressive', 'territorial'],
  size: ['medium', 'large'], aquatic: false, flying: false, nocturnal: true, canSwim: false,
  heightRange: [0, 3],
  props: { meat: [2, 3], skin: true, bones: true, teeth: true, fat: [1, 2] },
  attackTrigger: ['proximity', 'always'], defenseValue: [4, 6],
  desc: ['A cackling scavenger that hunts in packs.', 'Its jaws can crush bone with ease.', 'Eerie laughter echoes across the plains.'],
});

// Small mammals - mice, rats, squirrels
T({
  category: 'mammal', subcategory: 'rodent',
  baseNames: ['Mouse', 'Rat', 'Shrew', 'Vole', 'Lemming', 'Hamster', 'Gerbil', 'Dormouse'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.SWAMP, B.CAVE, B.WETLAND, B.STEPPE, B.DESERT],
  biomePick: [2, 4],
  rarity: [1, 2], moveSpeed: [0, 1], attackLevel: [0, 0], behavior: ['passive'],
  size: ['tiny'], aquatic: false, flying: false, nocturnal: [true, false], canSwim: false,
  heightRange: [0, 2],
  props: { meat: [0, 1], skin: false, bones: false },
  attackTrigger: ['none'], defenseValue: [0, 1],
  desc: ['A tiny creature scurrying in the undergrowth.', 'Barely noticeable underfoot.', 'Nibbles nervously on seeds and scraps.'],
});

// Squirrels, chipmunks
T({
  category: 'mammal', subcategory: 'rodent',
  baseNames: ['Squirrel', 'Chipmunk', 'Flying Squirrel', 'Ground Squirrel', 'Marmot'],
  biomePool: [B.FOREST_TEMPERATE, B.FOREST_BOREAL, B.GRASSLAND, B.MOUNTAIN, B.TAIGA],
  biomePick: [2, 3],
  rarity: [1, 3], moveSpeed: [1, 2], attackLevel: [0, 1], behavior: ['passive', 'neutral'],
  size: ['tiny', 'small'], aquatic: false, flying: false, nocturnal: false, canSwim: false,
  heightRange: [0, 5],
  props: { meat: [0, 1], skin: false, bones: false, fat: [0, 1] },
  attackTrigger: ['none'], defenseValue: [0, 1],
  desc: ['Chatters indignantly from the treetops.', 'Stuffs its cheeks with foraged nuts.', 'Quick and nimble among the branches.'],
});

// Rabbits, hares
T({
  category: 'mammal', subcategory: 'lagomorph',
  baseNames: ['Rabbit', 'Hare', 'Jackrabbit', 'Cottontail', 'Snowshoe Hare', 'Pika'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.STEPPE, B.TUNDRA, B.MOUNTAIN, B.DESERT],
  biomePick: [2, 3],
  rarity: [1, 3], moveSpeed: [1, 2], attackLevel: [0, 0], behavior: ['passive'],
  size: ['tiny', 'small'], aquatic: false, flying: false, nocturnal: [true, false], canSwim: false,
  heightRange: [0, 4],
  props: { meat: [1, 2], skin: true, bones: true, fat: [0, 1] },
  attackTrigger: ['none'], defenseValue: [0, 1],
  desc: ['A quick and timid creature.', 'Ears twitch at the slightest sound.', 'Freezes before bolting at incredible speed.'],
});

// Hedgehogs, porcupines
T({
  category: 'mammal', subcategory: 'insectivore',
  baseNames: ['Hedgehog', 'Porcupine', 'Echidna', 'Tenrec'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.FOREST_TROPICAL, B.JUNGLE],
  biomePick: [2, 3],
  rarity: [2, 4], moveSpeed: [0, 1], attackLevel: [1, 3], behavior: ['passive', 'neutral'],
  size: ['tiny', 'small'], aquatic: false, flying: false, nocturnal: true, canSwim: false,
  heightRange: [0, 2],
  props: { meat: [1, 1], skin: false, bones: true },
  attackTrigger: ['disturbed'], defenseValue: [3, 5],
  desc: ['Curls into a spiny ball when threatened.', 'Its quills deter all but the most determined predators.'],
});

// Ungulates - deer, elk
T({
  category: 'mammal', subcategory: 'ungulate',
  baseNames: ['Deer', 'Elk', 'Moose', 'Caribou', 'Reindeer', 'Stag', 'Doe', 'Fawn Hart'],
  biomePool: [B.FOREST_TEMPERATE, B.FOREST_BOREAL, B.GRASSLAND, B.TUNDRA, B.TAIGA, B.MOUNTAIN, B.WETLAND],
  biomePick: [2, 4],
  rarity: [2, 5], moveSpeed: [2, 3], attackLevel: [1, 4], behavior: ['neutral', 'passive'],
  size: ['medium', 'large'], aquatic: false, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 6],
  props: { meat: [3, 5], skin: true, bones: true, fat: [1, 2] },
  attackTrigger: ['disturbed', 'none'], defenseValue: [2, 5],
  desc: ['Graceful and alert, ever watchful.', 'Its antlers crown it like a forest monarch.', 'A majestic creature of the woodlands.'],
});

// Boar, pigs
T({
  category: 'mammal', subcategory: 'ungulate',
  baseNames: ['Boar', 'Warthog', 'Peccary', 'Wild Pig', 'Bush Pig'],
  biomePool: [B.FOREST_TEMPERATE, B.FOREST_TROPICAL, B.GRASSLAND, B.JUNGLE, B.SWAMP, B.SAVANNA],
  biomePick: [2, 3],
  rarity: [2, 4], moveSpeed: [1, 2], attackLevel: [3, 6], behavior: ['territorial', 'aggressive'],
  size: ['medium', 'large'], aquatic: false, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 3],
  props: { meat: [3, 4], skin: true, bones: true, teeth: true, fat: [2, 3] },
  attackTrigger: ['proximity', 'disturbed'], defenseValue: [4, 6],
  desc: ['Tusked and ill-tempered.', 'Charges without warning when provoked.', 'Roots through the earth with powerful snout.'],
});

// Antelope, gazelle
T({
  category: 'mammal', subcategory: 'ungulate',
  baseNames: ['Antelope', 'Gazelle', 'Impala', 'Springbok', 'Oryx', 'Kudu', 'Wildebeest', 'Ibex', 'Chamois'],
  biomePool: [B.SAVANNA, B.GRASSLAND, B.STEPPE, B.DESERT, B.MOUNTAIN],
  biomePick: [2, 3],
  rarity: [2, 5], moveSpeed: [3, 4], attackLevel: [1, 3], behavior: ['passive', 'neutral'],
  size: ['medium', 'large'], aquatic: false, flying: false, nocturnal: false, canSwim: false,
  heightRange: [0, 7],
  props: { meat: [3, 4], skin: true, bones: true, fat: [1, 2] },
  attackTrigger: ['none', 'disturbed'], defenseValue: [2, 4],
  desc: ['Graceful and fleet-footed.', 'Leaps effortlessly across the terrain.', 'Herds move like a flowing river across the plains.'],
});

// Bison, buffalo, yak
T({
  category: 'mammal', subcategory: 'ungulate',
  baseNames: ['Bison', 'Buffalo', 'Yak', 'Aurochs', 'Muskox', 'Water Buffalo'],
  biomePool: [B.GRASSLAND, B.STEPPE, B.TUNDRA, B.MOUNTAIN, B.SAVANNA, B.TAIGA],
  biomePick: [2, 3],
  rarity: [3, 6], moveSpeed: [2, 3], attackLevel: [4, 7], behavior: ['territorial', 'neutral'],
  size: ['large', 'huge'], aquatic: false, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 5],
  props: { meat: [4, 5], skin: true, bones: true, wool: true, fat: [2, 3], milk: true },
  attackTrigger: ['disturbed', 'proximity'], defenseValue: [6, 8],
  desc: ['A massive herd animal that can trample anything in its path.', 'Its thick hide deflects all but the sharpest weapons.', 'The ground trembles when the herd stampedes.'],
});

// Goats, sheep
T({
  category: 'mammal', subcategory: 'ungulate',
  baseNames: ['Mountain Goat', 'Wild Goat', 'Bighorn Sheep', 'Dall Sheep', 'Mouflon', 'Markhor'],
  biomePool: [B.MOUNTAIN, B.GRASSLAND, B.STEPPE, B.TUNDRA, B.FOREST_TEMPERATE],
  biomePick: [2, 3],
  rarity: [2, 4], moveSpeed: [2, 3], attackLevel: [2, 4], behavior: ['neutral', 'territorial'],
  size: ['medium', 'large'], aquatic: false, flying: false, nocturnal: false, canSwim: false,
  heightRange: [2, 9],
  props: { meat: [2, 3], skin: true, bones: true, wool: true, fat: [1, 2], milk: true },
  attackTrigger: ['disturbed', 'none'], defenseValue: [3, 5],
  desc: ['Sure-footed on the most treacherous cliffs.', 'Head-butts rivals with bone-rattling force.', 'Clambers effortlessly up sheer rock faces.'],
});

// Primates
T({
  category: 'mammal', subcategory: 'primate',
  baseNames: ['Monkey', 'Ape', 'Gorilla', 'Chimpanzee', 'Baboon', 'Orangutan', 'Gibbon', 'Mandrill', 'Macaque', 'Howler'],
  biomePool: [B.FOREST_TROPICAL, B.JUNGLE, B.MOUNTAIN, B.SAVANNA, B.SWAMP],
  biomePick: [2, 3],
  rarity: [3, 6], moveSpeed: [2, 3], attackLevel: [2, 7], behavior: ['neutral', 'territorial'],
  size: ['small', 'medium', 'large'], aquatic: false, flying: false, nocturnal: false, canSwim: false,
  heightRange: [0, 7],
  props: { meat: [2, 3], skin: true, bones: true, teeth: true, claws: true, fat: [0, 1] },
  attackTrigger: ['disturbed', 'proximity'], defenseValue: [3, 6],
  desc: ['Intelligent and social, with a fierce temper when provoked.', 'Swings through the canopy with effortless agility.', 'Its piercing eyes follow your every move.'],
});

// Marine mammals - seals, walruses
T({
  category: 'mammal', subcategory: 'marine_mammal',
  baseNames: ['Seal', 'Sea Lion', 'Walrus', 'Elephant Seal', 'Fur Seal', 'Leopard Seal'],
  biomePool: [B.OCEAN_SHALLOW, B.COAST, B.ARCTIC, B.CORAL_REEF],
  biomePick: [2, 3],
  rarity: [3, 5], moveSpeed: [1, 2], attackLevel: [2, 5], behavior: ['neutral', 'territorial'],
  size: ['medium', 'large', 'huge'], aquatic: true, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 1],
  props: { meat: [3, 5], skin: true, bones: true, teeth: true, fat: [2, 3] },
  attackTrigger: ['disturbed', 'none'], defenseValue: [3, 6],
  desc: ['Barks from rocky shores.', 'Agile in water, clumsy on land.', 'Its thick blubber wards off the cold.'],
});

// Dolphins, whales
T({
  category: 'mammal', subcategory: 'marine_mammal',
  baseNames: ['Dolphin', 'Porpoise', 'Whale', 'Narwhal', 'Beluga', 'Orca', 'Humpback', 'Sperm Whale'],
  biomePool: [B.OCEAN_SHALLOW, B.OCEAN_DEEP, B.COAST, B.ARCTIC],
  biomePick: [2, 3],
  rarity: [4, 9], moveSpeed: [2, 4], attackLevel: [1, 8], behavior: ['neutral', 'passive', 'territorial'],
  size: ['medium', 'large', 'huge'], aquatic: true, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 0],
  props: { meat: [3, 5], skin: true, bones: true, fat: [2, 3], teeth: true },
  attackTrigger: ['none', 'disturbed'], defenseValue: [4, 9],
  desc: ['A graceful intelligence of the deep.', 'Breaches the surface in a cascade of spray.', 'Its song resonates through leagues of ocean.'],
});

// Bats
T({
  category: 'mammal', subcategory: 'chiroptera',
  baseNames: ['Bat', 'Fruit Bat', 'Vampire Bat', 'Flying Fox', 'Horseshoe Bat', 'Long-eared Bat', 'Ghost Bat'],
  biomePool: [B.FOREST_TEMPERATE, B.FOREST_TROPICAL, B.JUNGLE, B.CAVE, B.SWAMP, B.MOUNTAIN],
  biomePick: [2, 3],
  rarity: [1, 4], moveSpeed: [2, 3], attackLevel: [0, 3], behavior: ['passive', 'neutral'],
  size: ['tiny', 'small'], aquatic: false, flying: true, nocturnal: true, canSwim: false,
  heightRange: [0, 8],
  props: { meat: [0, 1], skin: true },
  attackTrigger: ['none', 'disturbed', 'night'], defenseValue: [0, 2],
  desc: ['Flits through the darkness on leathery wings.', 'Echolocation clicks fill the air.', 'Roosts in vast colonies overhead.'],
});

// Large rodents
T({
  category: 'mammal', subcategory: 'rodent',
  baseNames: ['Beaver', 'Porcupine', 'Capybara', 'Nutria', 'Coypu', 'Groundhog', 'Prairie Dog'],
  biomePool: [B.RIVER, B.LAKE, B.WETLAND, B.FOREST_TEMPERATE, B.GRASSLAND, B.SWAMP],
  biomePick: [2, 3],
  rarity: [2, 4], moveSpeed: [1, 1], attackLevel: [1, 3], behavior: ['neutral', 'passive'],
  size: ['small', 'medium'], aquatic: false, flying: false, nocturnal: [true, false], canSwim: true,
  heightRange: [0, 2],
  props: { meat: [2, 3], skin: true, bones: true, teeth: true, fat: [1, 2] },
  attackTrigger: ['disturbed', 'none'], defenseValue: [2, 4],
  desc: ['Industrious and surprisingly resilient.', 'Builds elaborate structures from natural materials.', 'A stout rodent with powerful jaws.'],
});

// Elephants / large herbivores
T({
  category: 'mammal', subcategory: 'proboscid',
  baseNames: ['Elephant', 'Mammoth', 'Mastodon', 'Rhinoceros', 'Hippopotamus'],
  biomePool: [B.SAVANNA, B.GRASSLAND, B.JUNGLE, B.FOREST_TROPICAL, B.RIVER, B.TUNDRA, B.SWAMP],
  biomePick: [2, 3],
  rarity: [5, 9], moveSpeed: [1, 2], attackLevel: [5, 9], behavior: ['territorial', 'neutral'],
  size: ['huge'], aquatic: false, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 3],
  props: { meat: [5, 5], skin: true, bones: true, teeth: true, fat: [3, 3] },
  attackTrigger: ['disturbed', 'proximity'], defenseValue: [8, 10],
  desc: ['A colossal beast that commands respect.', 'Its thunderous footsteps can be felt from afar.', 'Few creatures dare challenge its dominance.'],
});

// ─── BIRDS ──────────────────────────────────────────────────────────────────

// Raptors - eagles, hawks
T({
  category: 'bird', subcategory: 'raptor',
  baseNames: ['Eagle', 'Hawk', 'Falcon', 'Kestrel', 'Osprey', 'Harrier', 'Goshawk', 'Merlin'],
  biomePool: [B.MOUNTAIN, B.FOREST_TEMPERATE, B.GRASSLAND, B.COAST, B.STEPPE, B.DESERT, B.TUNDRA],
  biomePick: [2, 4],
  rarity: [3, 7], moveSpeed: [3, 4], attackLevel: [4, 7], behavior: ['aggressive', 'territorial'],
  size: ['small', 'medium', 'large'], aquatic: false, flying: true, nocturnal: false, canSwim: false,
  heightRange: [2, 10],
  props: { meat: [1, 3], feathers: true, bones: true, claws: true, teeth: false },
  attackTrigger: ['proximity', 'disturbed'], defenseValue: [3, 5],
  desc: ['Circles high above, eyes sharp as daggers.', 'Dives at breathtaking speed on unsuspecting prey.', 'A sovereign of the skies.'],
});

// Owls
T({
  category: 'bird', subcategory: 'raptor',
  baseNames: ['Owl', 'Barn Owl', 'Snowy Owl', 'Horned Owl', 'Screech Owl', 'Eagle Owl', 'Tawny Owl'],
  biomePool: [B.FOREST_TEMPERATE, B.FOREST_BOREAL, B.TUNDRA, B.GRASSLAND, B.SWAMP, B.TAIGA, B.MOUNTAIN],
  biomePick: [2, 3],
  rarity: [2, 5], moveSpeed: [2, 3], attackLevel: [2, 5], behavior: ['territorial', 'neutral'],
  size: ['small', 'medium'], aquatic: false, flying: true, nocturnal: true, canSwim: false,
  heightRange: [1, 8],
  props: { meat: [1, 2], feathers: true, bones: true, claws: true },
  attackTrigger: ['night', 'disturbed'], defenseValue: [2, 4],
  desc: ['Silent wings cut through the night air.', 'Its haunting call echoes through the darkness.', 'Sees all, hears all, in perfect silence.'],
});

// Waterfowl
T({
  category: 'bird', subcategory: 'waterfowl',
  baseNames: ['Duck', 'Goose', 'Swan', 'Pelican', 'Flamingo', 'Heron', 'Crane', 'Egret', 'Stork', 'Ibis'],
  biomePool: [B.LAKE, B.RIVER, B.WETLAND, B.SWAMP, B.COAST, B.MANGROVE],
  biomePick: [2, 4],
  rarity: [1, 4], moveSpeed: [1, 2], attackLevel: [0, 2], behavior: ['passive', 'neutral'],
  size: ['small', 'medium', 'large'], aquatic: false, flying: true, nocturnal: false, canSwim: true,
  heightRange: [0, 5],
  props: { meat: [1, 3], feathers: true, bones: true, eggs: true, fat: [1, 2] },
  attackTrigger: ['none', 'disturbed'], defenseValue: [1, 3],
  desc: ['Glides serenely across still waters.', 'Honks loudly at any perceived intrusion.', 'Elegant plumage reflected in the water below.'],
});

// Songbirds
T({
  category: 'bird', subcategory: 'songbird',
  baseNames: ['Finch', 'Sparrow', 'Robin', 'Wren', 'Warbler', 'Thrush', 'Lark', 'Nightingale', 'Cardinal', 'Bluebird', 'Bunting', 'Swallow', 'Martin'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.FOREST_TROPICAL, B.JUNGLE, B.WETLAND, B.SAVANNA],
  biomePick: [2, 4],
  rarity: [1, 3], moveSpeed: [2, 3], attackLevel: [0, 0], behavior: ['passive'],
  size: ['tiny'], aquatic: false, flying: true, nocturnal: false, canSwim: false,
  heightRange: [1, 8],
  props: { meat: [0, 0], feathers: true, eggs: true },
  attackTrigger: ['none'], defenseValue: [0, 1],
  desc: ['Its melodious song fills the air.', 'Flits between branches with tireless energy.', 'A tiny splash of color among the leaves.'],
});

// Corvids
T({
  category: 'bird', subcategory: 'corvid',
  baseNames: ['Crow', 'Raven', 'Magpie', 'Jay', 'Jackdaw', 'Rook', 'Chough'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.MOUNTAIN, B.COAST, B.STEPPE, B.FOREST_BOREAL, B.SWAMP],
  biomePick: [2, 4],
  rarity: [1, 4], moveSpeed: [2, 3], attackLevel: [1, 3], behavior: ['neutral'],
  size: ['small', 'medium'], aquatic: false, flying: true, nocturnal: false, canSwim: false,
  heightRange: [0, 7],
  props: { meat: [0, 1], feathers: true, bones: true },
  attackTrigger: ['none', 'disturbed'], defenseValue: [1, 3],
  desc: ['Watches with unsettling intelligence.', 'Collects shiny objects with obsessive delight.', 'A harsh caw announces its presence.'],
});

// Flightless birds
T({
  category: 'bird', subcategory: 'flightless',
  baseNames: ['Ostrich', 'Emu', 'Cassowary', 'Penguin', 'Kiwi', 'Rhea', 'Dodo'],
  biomePool: [B.SAVANNA, B.GRASSLAND, B.DESERT, B.COAST, B.ARCTIC, B.JUNGLE, B.FOREST_TEMPERATE],
  biomePick: [2, 3],
  rarity: [3, 6], moveSpeed: [2, 3], attackLevel: [2, 6], behavior: ['neutral', 'territorial'],
  size: ['medium', 'large'], aquatic: false, flying: false, nocturnal: false, canSwim: [true, false],
  heightRange: [0, 3],
  props: { meat: [2, 4], feathers: true, bones: true, eggs: true, fat: [1, 2] },
  attackTrigger: ['disturbed', 'proximity'], defenseValue: [3, 5],
  desc: ['Runs at incredible speed across open ground.', 'A powerful kick can break bones.', 'Looks absurd, but is remarkably dangerous.'],
});

// Tropical birds
T({
  category: 'bird', subcategory: 'tropical',
  baseNames: ['Parrot', 'Macaw', 'Toucan', 'Hornbill', 'Cockatoo', 'Lorikeet', 'Bird of Paradise', 'Quetzal', 'Kingfisher'],
  biomePool: [B.FOREST_TROPICAL, B.JUNGLE, B.MANGROVE, B.RIVER, B.COAST],
  biomePick: [2, 3],
  rarity: [3, 7], moveSpeed: [2, 3], attackLevel: [0, 2], behavior: ['passive', 'neutral'],
  size: ['tiny', 'small', 'medium'], aquatic: false, flying: true, nocturnal: false, canSwim: false,
  heightRange: [2, 9],
  props: { meat: [0, 1], feathers: true, eggs: true },
  attackTrigger: ['none'], defenseValue: [1, 2],
  desc: ['A riot of color in the canopy.', 'Squawks loudly and incessantly.', 'Its brilliant plumage is highly prized.'],
});

// Scavenger birds
T({
  category: 'bird', subcategory: 'scavenger',
  baseNames: ['Vulture', 'Condor', 'Buzzard', 'Marabou Stork', 'Caracara'],
  biomePool: [B.DESERT, B.SAVANNA, B.MOUNTAIN, B.GRASSLAND, B.STEPPE],
  biomePick: [2, 3],
  rarity: [2, 5], moveSpeed: [2, 3], attackLevel: [1, 3], behavior: ['neutral', 'passive'],
  size: ['medium', 'large'], aquatic: false, flying: true, nocturnal: false, canSwim: false,
  heightRange: [0, 10],
  props: { meat: [1, 2], feathers: true, bones: true },
  attackTrigger: ['none'], defenseValue: [2, 3],
  desc: ['Circles patiently overhead, waiting.', 'A grim omen on black wings.', 'Nature\'s cleanup crew, efficient and thorough.'],
});

// Shorebirds / gamebirds
T({
  category: 'bird', subcategory: 'shorebird',
  baseNames: ['Sandpiper', 'Plover', 'Curlew', 'Oystercatcher', 'Avocet', 'Tern', 'Gull', 'Albatross', 'Puffin'],
  biomePool: [B.COAST, B.OCEAN_SHALLOW, B.WETLAND, B.LAKE, B.RIVER, B.ARCTIC],
  biomePick: [2, 4],
  rarity: [1, 4], moveSpeed: [1, 3], attackLevel: [0, 1], behavior: ['passive'],
  size: ['tiny', 'small', 'medium'], aquatic: false, flying: true, nocturnal: false, canSwim: true,
  heightRange: [0, 6],
  props: { meat: [0, 1], feathers: true, eggs: true },
  attackTrigger: ['none'], defenseValue: [0, 2],
  desc: ['Skitters along the shoreline.', 'Dives into the surf for tiny fish.', 'Nests in great noisy colonies.'],
});

T({
  category: 'bird', subcategory: 'gamebird',
  baseNames: ['Pheasant', 'Grouse', 'Quail', 'Partridge', 'Turkey', 'Guinea Fowl', 'Ptarmigan', 'Francolin'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.STEPPE, B.FOREST_BOREAL, B.MOUNTAIN, B.TUNDRA],
  biomePick: [2, 3],
  rarity: [1, 3], moveSpeed: [1, 2], attackLevel: [0, 1], behavior: ['passive'],
  size: ['small', 'medium'], aquatic: false, flying: true, nocturnal: false, canSwim: false,
  heightRange: [0, 4],
  props: { meat: [1, 2], feathers: true, bones: true, eggs: true, fat: [0, 1] },
  attackTrigger: ['none'], defenseValue: [1, 2],
  desc: ['Bursts from cover in a flurry of wings.', 'Scratches for seeds among the leaf litter.', 'A plump game bird prized by hunters.'],
});

// ─── REPTILES ───────────────────────────────────────────────────────────────

// Venomous snakes
T({
  category: 'reptile', subcategory: 'snake_venomous',
  baseNames: ['Cobra', 'Viper', 'Rattlesnake', 'Mamba', 'Adder', 'Taipan', 'Krait', 'Copperhead', 'Coral Snake', 'Bushmaster'],
  biomePool: [B.DESERT, B.JUNGLE, B.FOREST_TROPICAL, B.GRASSLAND, B.SAVANNA, B.SWAMP, B.MOUNTAIN],
  biomePick: [2, 3],
  rarity: [3, 7], moveSpeed: [1, 2], attackLevel: [4, 8], behavior: ['territorial', 'aggressive'],
  size: ['small', 'medium', 'large'], aquatic: false, flying: false, nocturnal: [true, false], canSwim: false,
  heightRange: [0, 3],
  props: { meat: [1, 2], skin: true, bones: true, venom: true, venomLevel: [2, 5], teeth: true },
  attackTrigger: ['disturbed', 'proximity'], defenseValue: [2, 5],
  desc: ['A deadly serpent with lightning-fast strike.', 'Its venom can fell a grown human in minutes.', 'Hisses a warning before striking.'],
});

// Constrictors
T({
  category: 'reptile', subcategory: 'snake_constrictor',
  baseNames: ['Python', 'Boa', 'Anaconda', 'King Snake', 'Constrictor'],
  biomePool: [B.JUNGLE, B.FOREST_TROPICAL, B.SWAMP, B.RIVER, B.MANGROVE],
  biomePick: [2, 3],
  rarity: [3, 7], moveSpeed: [1, 2], attackLevel: [4, 7], behavior: ['territorial', 'aggressive'],
  size: ['medium', 'large', 'huge'], aquatic: false, flying: false, nocturnal: true, canSwim: true,
  heightRange: [0, 4],
  props: { meat: [2, 4], skin: true, bones: true, fat: [1, 2] },
  attackTrigger: ['proximity', 'disturbed'], defenseValue: [4, 7],
  desc: ['Coils with crushing force around its prey.', 'Patient and powerful, it waits motionless for hours.', 'A massive serpent that can swallow prey whole.'],
});

// Small snakes
T({
  category: 'reptile', subcategory: 'snake_small',
  baseNames: ['Garter Snake', 'Grass Snake', 'Ring Snake', 'Milk Snake', 'Racer', 'Ribbon Snake', 'Worm Snake'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.WETLAND, B.RIVER, B.LAKE, B.SWAMP],
  biomePick: [2, 4],
  rarity: [1, 3], moveSpeed: [1, 1], attackLevel: [0, 2], behavior: ['passive', 'neutral'],
  size: ['tiny', 'small'], aquatic: false, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 2],
  props: { meat: [0, 1], skin: true },
  attackTrigger: ['disturbed', 'none'], defenseValue: [0, 2],
  desc: ['Slithers harmlessly through the grass.', 'More afraid of you than you are of it.', 'A gentle serpent of little concern.'],
});

// Small lizards
T({
  category: 'reptile', subcategory: 'lizard_small',
  baseNames: ['Gecko', 'Skink', 'Anole', 'Chameleon', 'Iguana', 'Agama', 'Basilisk', 'Horned Lizard'],
  biomePool: [B.DESERT, B.FOREST_TROPICAL, B.JUNGLE, B.GRASSLAND, B.SAVANNA, B.MOUNTAIN, B.COAST],
  biomePick: [2, 4],
  rarity: [1, 3], moveSpeed: [1, 2], attackLevel: [0, 1], behavior: ['passive'],
  size: ['tiny', 'small'], aquatic: false, flying: false, nocturnal: [true, false], canSwim: false,
  heightRange: [0, 5],
  props: { meat: [0, 1], skin: true },
  attackTrigger: ['none'], defenseValue: [0, 2],
  desc: ['Basks motionless in the sun.', 'Darts away at the slightest disturbance.', 'Changes color to match its surroundings.'],
});

// Large lizards
T({
  category: 'reptile', subcategory: 'lizard_large',
  baseNames: ['Monitor', 'Komodo Dragon', 'Gila Monster', 'Tegu', 'Nile Monitor', 'Water Monitor'],
  biomePool: [B.JUNGLE, B.FOREST_TROPICAL, B.SAVANNA, B.DESERT, B.SWAMP, B.RIVER, B.COAST],
  biomePick: [2, 3],
  rarity: [4, 7], moveSpeed: [2, 3], attackLevel: [4, 8], behavior: ['aggressive', 'territorial'],
  size: ['medium', 'large'], aquatic: false, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 2],
  props: { meat: [2, 4], skin: true, bones: true, teeth: true, claws: true, venom: [true, false], venomLevel: [0, 3] },
  attackTrigger: ['proximity', 'disturbed'], defenseValue: [4, 7],
  desc: ['A powerful predator with a relentless bite.', 'Its forked tongue tastes the air for prey.', 'Moves with deceptive speed when hunting.'],
});

// Turtles / tortoises
T({
  category: 'reptile', subcategory: 'turtle',
  baseNames: ['Tortoise', 'Sea Turtle', 'Snapping Turtle', 'Box Turtle', 'Terrapin', 'Softshell Turtle', 'Painted Turtle', 'Leatherback'],
  biomePool: [B.FOREST_TEMPERATE, B.DESERT, B.RIVER, B.LAKE, B.OCEAN_SHALLOW, B.COAST, B.SWAMP, B.WETLAND],
  biomePick: [2, 3],
  rarity: [2, 5], moveSpeed: [0, 1], attackLevel: [0, 3], behavior: ['passive', 'neutral'],
  size: ['small', 'medium', 'large'], aquatic: [true, false], flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 1],
  props: { meat: [1, 3], shell: true, bones: true, eggs: true, fat: [0, 1] },
  attackTrigger: ['disturbed', 'none'], defenseValue: [4, 8],
  desc: ['Withdraws into its shell at the slightest threat.', 'Plods along with ancient patience.', 'Its shell is nearly impervious to attack.'],
});

// Crocodilians
T({
  category: 'reptile', subcategory: 'crocodilian',
  baseNames: ['Crocodile', 'Alligator', 'Caiman', 'Gharial', 'Saltwater Crocodile', 'Nile Crocodile'],
  biomePool: [B.RIVER, B.LAKE, B.SWAMP, B.MANGROVE, B.WETLAND, B.COAST],
  biomePick: [2, 3],
  rarity: [4, 8], moveSpeed: [1, 2], attackLevel: [7, 10], behavior: ['aggressive'],
  size: ['large', 'huge'], aquatic: true, flying: false, nocturnal: [true, false], canSwim: true,
  heightRange: [0, 1],
  props: { meat: [3, 5], skin: true, bones: true, teeth: true, fat: [1, 2] },
  attackTrigger: ['proximity', 'always'], defenseValue: [6, 9],
  desc: ['Death rolls beneath murky water.', 'Ancient armor-plated jaws snap shut with devastating force.', 'Lurks motionless, indistinguishable from a floating log.'],
});

// ─── FISH ───────────────────────────────────────────────────────────────────

// Freshwater
T({
  category: 'fish', subcategory: 'freshwater',
  baseNames: ['Trout', 'Bass', 'Catfish', 'Pike', 'Perch', 'Carp', 'Walleye', 'Bluegill', 'Crappie', 'Sturgeon', 'Salmon'],
  biomePool: [B.RIVER, B.LAKE, B.WETLAND, B.SWAMP],
  biomePick: [2, 3],
  rarity: [1, 4], moveSpeed: [1, 2], attackLevel: [0, 2], behavior: ['passive', 'neutral'],
  size: ['small', 'medium'], aquatic: true, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 0],
  props: { meat: [1, 3], bones: true, fat: [0, 1] },
  attackTrigger: ['none'], defenseValue: [0, 2],
  desc: ['Glints silver beneath the surface.', 'A prized catch for any angler.', 'Swims lazily in the current.'],
});

// Saltwater
T({
  category: 'fish', subcategory: 'saltwater',
  baseNames: ['Tuna', 'Mackerel', 'Grouper', 'Snapper', 'Cod', 'Herring', 'Halibut', 'Marlin', 'Mahi-Mahi', 'Sea Bass'],
  biomePool: [B.OCEAN_SHALLOW, B.OCEAN_DEEP, B.COAST, B.CORAL_REEF],
  biomePick: [2, 3],
  rarity: [2, 5], moveSpeed: [2, 3], attackLevel: [0, 2], behavior: ['passive', 'neutral'],
  size: ['small', 'medium', 'large'], aquatic: true, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 0],
  props: { meat: [2, 4], bones: true, fat: [1, 2] },
  attackTrigger: ['none'], defenseValue: [1, 3],
  desc: ['A staple of the ocean\'s bounty.', 'Schools of them flash like silver coins.', 'Powerful muscles propel it through the currents.'],
});

// Predatory fish
T({
  category: 'fish', subcategory: 'predatory_fish',
  baseNames: ['Shark', 'Barracuda', 'Piranha', 'Moray Eel', 'Swordfish', 'Hammerhead', 'Tiger Shark', 'Bull Shark'],
  biomePool: [B.OCEAN_SHALLOW, B.OCEAN_DEEP, B.CORAL_REEF, B.RIVER, B.COAST],
  biomePick: [2, 3],
  rarity: [4, 9], moveSpeed: [2, 4], attackLevel: [5, 9], behavior: ['aggressive', 'territorial'],
  size: ['medium', 'large', 'huge'], aquatic: true, flying: false, nocturnal: [true, false], canSwim: true,
  heightRange: [0, 0],
  props: { meat: [3, 5], skin: true, bones: true, teeth: true, fat: [1, 3] },
  attackTrigger: ['proximity', 'always'], defenseValue: [4, 8],
  desc: ['An apex predator of the deep.', 'Rows of razor teeth glint in the murky water.', 'Detects prey from impossible distances.'],
});

// Small fish
T({
  category: 'fish', subcategory: 'small_fish',
  baseNames: ['Minnow', 'Guppy', 'Sardine', 'Anchovy', 'Goby', 'Tetra', 'Dace', 'Stickleback', 'Killifish'],
  biomePool: [B.RIVER, B.LAKE, B.OCEAN_SHALLOW, B.COAST, B.WETLAND, B.CORAL_REEF, B.MANGROVE],
  biomePick: [2, 4],
  rarity: [1, 2], moveSpeed: [1, 2], attackLevel: [0, 0], behavior: ['passive'],
  size: ['tiny'], aquatic: true, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 0],
  props: { meat: [0, 1] },
  attackTrigger: ['none'], defenseValue: [0, 0],
  desc: ['Swims in darting schools.', 'Tiny and numerous, a basic food source.', 'Flashes of silver in shallow water.'],
});

// Exotic fish
T({
  category: 'fish', subcategory: 'exotic_fish',
  baseNames: ['Anglerfish', 'Swordfish', 'Ray', 'Manta Ray', 'Lionfish', 'Pufferfish', 'Seahorse', 'Sailfish', 'Sunfish', 'Oarfish'],
  biomePool: [B.OCEAN_DEEP, B.OCEAN_SHALLOW, B.CORAL_REEF, B.COAST],
  biomePick: [2, 3],
  rarity: [4, 8], moveSpeed: [1, 3], attackLevel: [1, 6], behavior: ['passive', 'neutral', 'territorial'],
  size: ['small', 'medium', 'large', 'huge'], aquatic: true, flying: false, nocturnal: [true, false], canSwim: true,
  heightRange: [0, 0],
  props: { meat: [1, 3], bones: true, venom: [true, false], venomLevel: [0, 3], fat: [0, 2] },
  attackTrigger: ['disturbed', 'none'], defenseValue: [2, 6],
  desc: ['A bizarre and wondrous creature of the deep.', 'Evolution has shaped it into something extraordinary.', 'Beautiful but potentially dangerous to the unwary.'],
});

// Flatfish
T({
  category: 'fish', subcategory: 'flatfish',
  baseNames: ['Flounder', 'Sole', 'Plaice', 'Turbot', 'Skate'],
  biomePool: [B.OCEAN_SHALLOW, B.COAST, B.OCEAN_DEEP],
  biomePick: [2, 3],
  rarity: [2, 4], moveSpeed: [1, 1], attackLevel: [0, 1], behavior: ['passive'],
  size: ['small', 'medium'], aquatic: true, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 0],
  props: { meat: [1, 2], bones: true, fat: [0, 1] },
  attackTrigger: ['none'], defenseValue: [1, 3],
  desc: ['Lies flat against the seabed, perfectly camouflaged.', 'Both eyes on one side give it an uncanny appearance.'],
});

// Eels
T({
  category: 'fish', subcategory: 'eel',
  baseNames: ['Eel', 'Electric Eel', 'Conger Eel', 'Lamprey', 'Hagfish', 'Garden Eel'],
  biomePool: [B.RIVER, B.OCEAN_SHALLOW, B.OCEAN_DEEP, B.SWAMP, B.CORAL_REEF],
  biomePick: [2, 3],
  rarity: [3, 6], moveSpeed: [1, 2], attackLevel: [1, 5], behavior: ['neutral', 'territorial'],
  size: ['small', 'medium', 'large'], aquatic: true, flying: false, nocturnal: true, canSwim: true,
  heightRange: [0, 0],
  props: { meat: [1, 3], skin: true, venom: [true, false], venomLevel: [0, 3], fat: [1, 2] },
  attackTrigger: ['disturbed', 'proximity'], defenseValue: [2, 4],
  desc: ['Slithers through dark water with sinuous grace.', 'Its slippery body evades every grasp.', 'Lurks in crevices, waiting for passing prey.'],
});

// ─── INSECTS ────────────────────────────────────────────────────────────────

// Flying insects - butterflies, moths
T({
  category: 'insect', subcategory: 'flying_insect',
  baseNames: ['Butterfly', 'Moth', 'Dragonfly', 'Damselfly', 'Mayfly', 'Lacewing', 'Firefly'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.JUNGLE, B.WETLAND, B.SWAMP, B.FOREST_TROPICAL, B.RIVER, B.LAKE],
  biomePick: [2, 4],
  rarity: [1, 3], moveSpeed: [0, 0], attackLevel: [0, 0], behavior: ['passive'],
  size: ['tiny'], aquatic: false, flying: true, nocturnal: [true, false], canSwim: false,
  heightRange: [0, 6],
  props: {},
  attackTrigger: ['none'], defenseValue: [0, 0],
  desc: ['Flutters on delicate wings.', 'A jewel of the insect world.', 'Drifts on warm air currents.'],
});

// Bees, wasps, hornets
T({
  category: 'insect', subcategory: 'social_insect',
  baseNames: ['Bee', 'Wasp', 'Hornet', 'Yellowjacket', 'Bumblebee', 'Paper Wasp'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.JUNGLE, B.FOREST_TROPICAL, B.SAVANNA, B.WETLAND],
  biomePick: [2, 4],
  rarity: [1, 4], moveSpeed: [0, 0], attackLevel: [1, 4], behavior: ['territorial', 'neutral'],
  size: ['tiny'], aquatic: false, flying: true, nocturnal: false, canSwim: false,
  heightRange: [0, 5],
  props: { venom: true, venomLevel: [1, 3], honey: [true, false], wax: [true, false] },
  attackTrigger: ['disturbed', 'proximity'], defenseValue: [0, 1],
  desc: ['Buzzes with aggressive intent near its nest.', 'Produces precious honey and wax.', 'A sting that teaches respect quickly.'],
});

// Beneficial insects
T({
  category: 'insect', subcategory: 'beneficial_insect',
  baseNames: ['Honeybee', 'Silkworm', 'Ladybug', 'Praying Mantis', 'Green Lacewing', 'Hoverfly'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.JUNGLE, B.FOREST_TROPICAL, B.WETLAND, B.SAVANNA],
  biomePick: [2, 4],
  rarity: [2, 5], moveSpeed: [0, 0], attackLevel: [0, 1], behavior: ['beneficial', 'passive'],
  size: ['tiny'], aquatic: false, flying: [true, false], nocturnal: false, canSwim: false,
  heightRange: [0, 4],
  props: { honey: [true, false], wax: [true, false], silk: [true, false] },
  attackTrigger: ['none'], defenseValue: [0, 1],
  desc: ['A boon to any ecosystem.', 'Its products are valuable to crafters and cooks.', 'Harmless and helpful in equal measure.'],
});

// Crawling insects - beetles, ants
T({
  category: 'insect', subcategory: 'crawling_insect',
  baseNames: ['Beetle', 'Ant', 'Termite', 'Cockroach', 'Cricket', 'Grasshopper', 'Centipede', 'Millipede', 'Earwig', 'Weevil', 'Stag Beetle', 'Dung Beetle', 'Scarab'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.JUNGLE, B.DESERT, B.FOREST_TROPICAL, B.CAVE, B.SWAMP, B.SAVANNA],
  biomePick: [2, 4],
  rarity: [1, 3], moveSpeed: [0, 0], attackLevel: [0, 2], behavior: ['passive', 'neutral'],
  size: ['tiny'], aquatic: false, flying: false, nocturnal: [true, false], canSwim: false,
  heightRange: [0, 3],
  props: { venom: [true, false], venomLevel: [0, 2], shell: [true, false] },
  attackTrigger: ['disturbed', 'none'], defenseValue: [0, 2],
  desc: ['Scuttles across the ground.', 'Part of the vast army of invertebrates.', 'Thrives in the cracks and crevices of the world.'],
});

// Mosquitoes, flies
T({
  category: 'insect', subcategory: 'parasitic_insect',
  baseNames: ['Mosquito', 'Fly', 'Horse Fly', 'Tsetse Fly', 'Flea', 'Botfly', 'Sandfly', 'Blackfly', 'Midge'],
  biomePool: [B.SWAMP, B.WETLAND, B.JUNGLE, B.FOREST_TROPICAL, B.RIVER, B.LAKE, B.MANGROVE],
  biomePick: [2, 4],
  rarity: [1, 3], moveSpeed: [0, 0], attackLevel: [0, 2], behavior: ['neutral', 'aggressive'],
  size: ['tiny'], aquatic: false, flying: true, nocturnal: [true, false], canSwim: false,
  heightRange: [0, 4],
  props: { venom: [true, false], venomLevel: [0, 1] },
  attackTrigger: ['proximity', 'always'], defenseValue: [0, 0],
  desc: ['An irritating pest that spreads disease.', 'Buzzes incessantly around exposed skin.', 'More dangerous than it appears.'],
});

// ─── AMPHIBIANS ─────────────────────────────────────────────────────────────

T({
  category: 'amphibian', subcategory: 'frog',
  baseNames: ['Frog', 'Tree Frog', 'Poison Dart Frog', 'Bullfrog', 'Glass Frog', 'Reed Frog', 'Horned Frog'],
  biomePool: [B.SWAMP, B.WETLAND, B.RIVER, B.LAKE, B.JUNGLE, B.FOREST_TROPICAL, B.MANGROVE],
  biomePick: [2, 4],
  rarity: [1, 5], moveSpeed: [0, 1], attackLevel: [0, 2], behavior: ['passive', 'neutral'],
  size: ['tiny', 'small'], aquatic: false, flying: false, nocturnal: [true, false], canSwim: true,
  heightRange: [0, 5],
  props: { meat: [0, 1], venom: [true, false], venomLevel: [0, 4] },
  attackTrigger: ['none', 'disturbed'], defenseValue: [0, 2],
  desc: ['Croaks from the water\'s edge.', 'Vibrant colors warn of deadly toxins.', 'A small amphibian with a big voice.'],
});

T({
  category: 'amphibian', subcategory: 'toad',
  baseNames: ['Toad', 'Cane Toad', 'Spadefoot Toad', 'Natterjack Toad', 'Fire-bellied Toad'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.WETLAND, B.SWAMP, B.DESERT, B.JUNGLE],
  biomePick: [2, 3],
  rarity: [1, 3], moveSpeed: [0, 1], attackLevel: [0, 1], behavior: ['passive'],
  size: ['tiny', 'small'], aquatic: false, flying: false, nocturnal: true, canSwim: true,
  heightRange: [0, 2],
  props: { meat: [0, 1], venom: [true, false], venomLevel: [0, 2] },
  attackTrigger: ['none'], defenseValue: [0, 2],
  desc: ['Squat and warty, it watches with golden eyes.', 'Secretes irritating toxins through its skin.', 'Lurks in damp corners.'],
});

T({
  category: 'amphibian', subcategory: 'salamander',
  baseNames: ['Salamander', 'Fire Salamander', 'Axolotl', 'Hellbender', 'Giant Salamander', 'Cave Salamander'],
  biomePool: [B.SWAMP, B.RIVER, B.LAKE, B.CAVE, B.FOREST_TEMPERATE, B.WETLAND],
  biomePick: [2, 3],
  rarity: [2, 5], moveSpeed: [0, 1], attackLevel: [0, 1], behavior: ['passive'],
  size: ['tiny', 'small', 'medium'], aquatic: false, flying: false, nocturnal: true, canSwim: true,
  heightRange: [0, 2],
  props: { meat: [0, 1], venom: [true, false], venomLevel: [0, 2] },
  attackTrigger: ['none'], defenseValue: [0, 2],
  desc: ['Hides beneath rocks and rotting logs.', 'Its moist skin glistens in the dim light.', 'An ancient lineage of amphibian.'],
});

T({
  category: 'amphibian', subcategory: 'newt',
  baseNames: ['Newt', 'Crested Newt', 'Smooth Newt', 'Alpine Newt', 'Rough-skinned Newt'],
  biomePool: [B.WETLAND, B.SWAMP, B.FOREST_TEMPERATE, B.LAKE, B.RIVER, B.MOUNTAIN],
  biomePick: [2, 3],
  rarity: [2, 4], moveSpeed: [0, 1], attackLevel: [0, 0], behavior: ['passive'],
  size: ['tiny'], aquatic: false, flying: false, nocturnal: true, canSwim: true,
  heightRange: [0, 2],
  props: { venom: [true, false], venomLevel: [0, 2] },
  attackTrigger: ['none'], defenseValue: [0, 1],
  desc: ['A small newt resting in the shallows.', 'Its belly is brightly colored as a warning.'],
});

// ─── ARACHNIDS ──────────────────────────────────────────────────────────────

T({
  category: 'arachnid', subcategory: 'spider',
  baseNames: ['Spider', 'Tarantula', 'Black Widow', 'Wolf Spider', 'Orb Weaver', 'Jumping Spider', 'Funnel Web', 'Brown Recluse', 'Trapdoor Spider', 'Huntsman'],
  biomePool: [B.FOREST_TEMPERATE, B.JUNGLE, B.DESERT, B.CAVE, B.GRASSLAND, B.SWAMP, B.FOREST_TROPICAL],
  biomePick: [2, 4],
  rarity: [1, 5], moveSpeed: [0, 0], attackLevel: [1, 5], behavior: ['territorial', 'neutral'],
  size: ['tiny', 'small'], aquatic: false, flying: false, nocturnal: [true, false], canSwim: false,
  heightRange: [0, 4],
  props: { venom: true, venomLevel: [1, 4], silk: true },
  attackTrigger: ['disturbed', 'proximity'], defenseValue: [0, 2],
  desc: ['Spins intricate webs to trap the unwary.', 'Eight legs move with unnerving speed.', 'A patient ambush predator.'],
});

T({
  category: 'arachnid', subcategory: 'scorpion',
  baseNames: ['Scorpion', 'Emperor Scorpion', 'Bark Scorpion', 'Deathstalker', 'Fat-tailed Scorpion', 'Whip Scorpion'],
  biomePool: [B.DESERT, B.CAVE, B.SAVANNA, B.JUNGLE, B.FOREST_TROPICAL, B.MOUNTAIN],
  biomePick: [2, 3],
  rarity: [2, 6], moveSpeed: [0, 0], attackLevel: [2, 6], behavior: ['territorial', 'aggressive'],
  size: ['tiny', 'small'], aquatic: false, flying: false, nocturnal: true, canSwim: false,
  heightRange: [0, 2],
  props: { venom: true, venomLevel: [2, 5], claws: true, shell: true },
  attackTrigger: ['disturbed', 'proximity'], defenseValue: [1, 3],
  desc: ['Tail arched and ready to strike.', 'Hides under rocks, waiting for the unwary hand.', 'Glows eerily under moonlight.'],
});

T({
  category: 'arachnid', subcategory: 'tick',
  baseNames: ['Tick', 'Deer Tick', 'Lone Star Tick', 'Wood Tick', 'Brown Dog Tick'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.WETLAND, B.FOREST_BOREAL, B.JUNGLE],
  biomePick: [2, 3],
  rarity: [1, 2], moveSpeed: [0, 0], attackLevel: [0, 1], behavior: ['passive', 'neutral'],
  size: ['tiny'], aquatic: false, flying: false, nocturnal: false, canSwim: false,
  heightRange: [0, 2],
  props: { venom: [true, false], venomLevel: [0, 1] },
  attackTrigger: ['proximity'], defenseValue: [0, 0],
  desc: ['A tiny parasite that latches on unnoticed.', 'Carries diseases far worse than its bite.'],
});

// ─── CRUSTACEANS ────────────────────────────────────────────────────────────

T({
  category: 'crustacean', subcategory: 'crab',
  baseNames: ['Crab', 'Hermit Crab', 'Fiddler Crab', 'King Crab', 'Coconut Crab', 'Spider Crab', 'Rock Crab', 'Blue Crab'],
  biomePool: [B.COAST, B.OCEAN_SHALLOW, B.CORAL_REEF, B.MANGROVE, B.RIVER],
  biomePick: [2, 3],
  rarity: [1, 5], moveSpeed: [0, 1], attackLevel: [0, 3], behavior: ['passive', 'neutral'],
  size: ['tiny', 'small', 'medium'], aquatic: true, flying: false, nocturnal: [true, false], canSwim: true,
  heightRange: [0, 1],
  props: { meat: [1, 3], shell: true, claws: true },
  attackTrigger: ['disturbed', 'none'], defenseValue: [2, 5],
  desc: ['Scuttles sideways across the sand.', 'Snaps its claws in warning.', 'Hides beneath rocks and coral.'],
});

T({
  category: 'crustacean', subcategory: 'lobster',
  baseNames: ['Lobster', 'Spiny Lobster', 'Rock Lobster', 'Slipper Lobster'],
  biomePool: [B.OCEAN_SHALLOW, B.OCEAN_DEEP, B.CORAL_REEF, B.COAST],
  biomePick: [2, 3],
  rarity: [3, 6], moveSpeed: [0, 1], attackLevel: [1, 3], behavior: ['passive', 'neutral'],
  size: ['small', 'medium'], aquatic: true, flying: false, nocturnal: true, canSwim: true,
  heightRange: [0, 0],
  props: { meat: [2, 4], shell: true, claws: true },
  attackTrigger: ['disturbed', 'none'], defenseValue: [3, 5],
  desc: ['A prized catch from the ocean floor.', 'Its massive claws can crack shell and bone alike.'],
});

T({
  category: 'crustacean', subcategory: 'shrimp',
  baseNames: ['Shrimp', 'Prawn', 'Mantis Shrimp', 'Pistol Shrimp', 'Cleaner Shrimp', 'Ghost Shrimp'],
  biomePool: [B.OCEAN_SHALLOW, B.CORAL_REEF, B.COAST, B.RIVER, B.MANGROVE],
  biomePick: [2, 3],
  rarity: [1, 5], moveSpeed: [0, 1], attackLevel: [0, 4], behavior: ['passive', 'neutral'],
  size: ['tiny', 'small'], aquatic: true, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 0],
  props: { meat: [0, 2], shell: true },
  attackTrigger: ['none', 'disturbed'], defenseValue: [0, 2],
  desc: ['Darts backward through the water.', 'Small but remarkably quick.', 'A staple food source for larger creatures.'],
});

T({
  category: 'crustacean', subcategory: 'crayfish',
  baseNames: ['Crayfish', 'Crawdad', 'Yabby', 'Marron'],
  biomePool: [B.RIVER, B.LAKE, B.WETLAND, B.SWAMP],
  biomePick: [2, 3],
  rarity: [1, 3], moveSpeed: [0, 1], attackLevel: [0, 1], behavior: ['passive'],
  size: ['tiny', 'small'], aquatic: true, flying: false, nocturnal: true, canSwim: true,
  heightRange: [0, 0],
  props: { meat: [1, 2], shell: true, claws: true },
  attackTrigger: ['none'], defenseValue: [1, 2],
  desc: ['A miniature freshwater lobster.', 'Hides under rocks in the stream bed.'],
});

// ─── MOLLUSKS ───────────────────────────────────────────────────────────────

T({
  category: 'mollusk', subcategory: 'snail',
  baseNames: ['Snail', 'Garden Snail', 'Sea Snail', 'Cone Snail', 'Apple Snail', 'Periwinkle'],
  biomePool: [B.FOREST_TEMPERATE, B.WETLAND, B.COAST, B.OCEAN_SHALLOW, B.CORAL_REEF, B.JUNGLE],
  biomePick: [2, 3],
  rarity: [1, 4], moveSpeed: [0, 0], attackLevel: [0, 3], behavior: ['passive'],
  size: ['tiny'], aquatic: [true, false], flying: false, nocturnal: [true, false], canSwim: [true, false],
  heightRange: [0, 1],
  props: { meat: [0, 1], shell: true, venom: [true, false], venomLevel: [0, 3] },
  attackTrigger: ['none', 'disturbed'], defenseValue: [1, 3],
  desc: ['Inches along at a glacial pace.', 'Carries its home on its back.', 'Leaves a glistening trail.'],
});

T({
  category: 'mollusk', subcategory: 'slug',
  baseNames: ['Slug', 'Sea Slug', 'Nudibranch', 'Banana Slug', 'Leopard Slug'],
  biomePool: [B.FOREST_TEMPERATE, B.WETLAND, B.JUNGLE, B.OCEAN_SHALLOW, B.CORAL_REEF, B.SWAMP],
  biomePick: [2, 3],
  rarity: [1, 3], moveSpeed: [0, 0], attackLevel: [0, 0], behavior: ['passive'],
  size: ['tiny'], aquatic: [true, false], flying: false, nocturnal: true, canSwim: [true, false],
  heightRange: [0, 1],
  props: { meat: [0, 0] },
  attackTrigger: ['none'], defenseValue: [0, 0],
  desc: ['A soft, slow creature of the damp places.', 'Brilliantly colored, a tiny marvel.'],
});

T({
  category: 'mollusk', subcategory: 'bivalve',
  baseNames: ['Clam', 'Mussel', 'Oyster', 'Scallop', 'Cockle', 'Razor Clam', 'Giant Clam'],
  biomePool: [B.OCEAN_SHALLOW, B.COAST, B.CORAL_REEF, B.RIVER, B.LAKE],
  biomePick: [2, 3],
  rarity: [1, 4], moveSpeed: [0, 0], attackLevel: [0, 0], behavior: ['passive'],
  size: ['tiny', 'small'], aquatic: true, flying: false, nocturnal: false, canSwim: false,
  heightRange: [0, 0],
  props: { meat: [1, 2], shell: true, pearl: [true, false] },
  attackTrigger: ['none'], defenseValue: [2, 5],
  desc: ['Filters the water patiently from the seabed.', 'May conceal a precious pearl within.', 'Snaps shut at the slightest touch.'],
});

T({
  category: 'mollusk', subcategory: 'cephalopod',
  baseNames: ['Octopus', 'Squid', 'Cuttlefish', 'Nautilus', 'Giant Squid', 'Blue-ringed Octopus'],
  biomePool: [B.OCEAN_SHALLOW, B.OCEAN_DEEP, B.CORAL_REEF, B.COAST],
  biomePick: [2, 3],
  rarity: [3, 8], moveSpeed: [1, 3], attackLevel: [2, 7], behavior: ['neutral', 'territorial'],
  size: ['small', 'medium', 'large', 'huge'], aquatic: true, flying: false, nocturnal: [true, false], canSwim: true,
  heightRange: [0, 0],
  props: { meat: [2, 4], ink: true, venom: [true, false], venomLevel: [0, 4] },
  attackTrigger: ['disturbed', 'proximity'], defenseValue: [2, 6],
  desc: ['Eight arms probe every crevice with uncanny intelligence.', 'Changes color in an instant to vanish from sight.', 'A creature of remarkable cunning.'],
});

// ─── WORMS ──────────────────────────────────────────────────────────────────

T({
  category: 'worm', subcategory: 'earthworm',
  baseNames: ['Earthworm', 'Nightcrawler', 'Composting Worm', 'Giant Earthworm'],
  biomePool: [B.FOREST_TEMPERATE, B.GRASSLAND, B.WETLAND, B.JUNGLE, B.SWAMP],
  biomePick: [2, 3],
  rarity: [1, 2], moveSpeed: [0, 0], attackLevel: [0, 0], behavior: ['passive'],
  size: ['tiny'], aquatic: false, flying: false, nocturnal: true, canSwim: false,
  heightRange: [0, 1],
  props: { meat: [0, 0] },
  attackTrigger: ['none'], defenseValue: [0, 0],
  desc: ['Aerates the soil as it burrows.', 'Essential to the health of the land.'],
});

T({
  category: 'worm', subcategory: 'leech',
  baseNames: ['Leech', 'Land Leech', 'Medicinal Leech', 'Giant Leech', 'Horse Leech'],
  biomePool: [B.SWAMP, B.WETLAND, B.RIVER, B.LAKE, B.JUNGLE, B.FOREST_TROPICAL],
  biomePick: [2, 3],
  rarity: [1, 3], moveSpeed: [0, 0], attackLevel: [0, 1], behavior: ['neutral', 'passive'],
  size: ['tiny', 'small'], aquatic: [true, false], flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 1],
  props: { venom: [true, false], venomLevel: [0, 1] },
  attackTrigger: ['proximity', 'none'], defenseValue: [0, 0],
  desc: ['Attaches silently and drinks its fill.', 'Surprisingly useful in medicine.'],
});

T({
  category: 'worm', subcategory: 'flatworm',
  baseNames: ['Flatworm', 'Planarian', 'Tapeworm', 'Fluke'],
  biomePool: [B.RIVER, B.LAKE, B.SWAMP, B.WETLAND, B.OCEAN_SHALLOW],
  biomePick: [2, 3],
  rarity: [1, 2], moveSpeed: [0, 0], attackLevel: [0, 0], behavior: ['passive'],
  size: ['tiny'], aquatic: true, flying: false, nocturnal: false, canSwim: true,
  heightRange: [0, 0],
  props: {},
  attackTrigger: ['none'], defenseValue: [0, 0],
  desc: ['A simple organism of the watery world.', 'Regenerates from almost any injury.'],
});

// ── Generation engine ───────────────────────────────────────────────────────

function resolveValue(rng, v) {
  if (v === undefined || v === null) return undefined;
  if (Array.isArray(v)) {
    if (v.length === 2 && typeof v[0] === 'number' && typeof v[1] === 'number') {
      return rng.nextInt(v[0], v[1]);
    }
    if (v.length === 2 && typeof v[0] === 'boolean' && typeof v[1] === 'boolean') {
      return rng.chance(0.5);
    }
    return rng.pick(v);
  }
  return v;
}

function generateFromTemplate(rng, template, usedIds) {
  const results = [];
  const { baseNames, biomePool, biomePick, props: tProps, desc } = template;

  for (const baseName of baseNames) {
    // Generate several variations per base name
    const numVariations = Math.max(3, Math.floor(ALL_PREFIXES.length / baseNames.length));
    const prefixes = rng.pickN(ALL_PREFIXES, numVariations);
    const usedNames = new Set();

    for (const prefix of prefixes) {
      const name = `${prefix} ${baseName}`;
      if (usedNames.has(name)) continue;
      usedNames.add(name);

      const category = template.category;
      const subcategory = template.subcategory;
      const idBase = `${category}_${baseName.toLowerCase().replace(/[\s-]+/g, '_')}_${prefix.toLowerCase().replace(/[\s-]+/g, '_')}`;

      if (usedIds.has(idBase)) continue;
      usedIds.add(idBase);

      const biomeCount = resolveValue(rng, biomePick);
      const biomes = rng.pickN(biomePool, biomeCount);

      const size = resolveValue(rng, template.size);
      const aquatic = resolveValue(rng, template.aquatic);
      const flying = resolveValue(rng, template.flying);
      const nocturnal = resolveValue(rng, template.nocturnal);
      const canSwimBase = resolveValue(rng, template.canSwim);
      const canSwim = aquatic ? true : canSwimBase;

      const rarity = resolveValue(rng, template.rarity);
      const moveSpeed = resolveValue(rng, template.moveSpeed);
      const attackLevel = resolveValue(rng, template.attackLevel);
      const behavior = resolveValue(rng, template.behavior);
      const attackTrigger = resolveValue(rng, template.attackTrigger);
      const defenseValue = resolveValue(rng, template.defenseValue);
      const heightRange = template.heightRange
        ? [template.heightRange[0], template.heightRange[1]]
        : [0, 5];

      // Build properties
      const properties = defaultProps();
      if (tProps) {
        for (const [key, val] of Object.entries(tProps)) {
          const resolved = resolveValue(rng, val);
          if (resolved !== undefined) {
            properties[key] = resolved;
          }
        }
      }

      // Adjust venom level if not venomous
      if (!properties.venom) {
        properties.venomLevel = 0;
      }

      const description = rng.pick(desc);

      results.push({
        id: idBase,
        name,
        category,
        subcategory,
        biomes,
        rarity,
        moveSpeed,
        attackLevel,
        behavior,
        size,
        aquatic,
        flying,
        nocturnal,
        canSwim,
        heightRange,
        properties,
        description,
        attackTrigger,
        defenseValue,
      });
    }
  }

  return results;
}

// ── Public API ──────────────────────────────────────────────────────────────

/**
 * Generate all animals from a given seed.
 * @param {number} seed
 * @returns {Map<string, object>} Map of animal id -> animal object
 */
export function generateAnimals(seed = 42) {
  const rng = createRng(seed);
  const animals = new Map();
  const usedIds = new Set();

  for (const template of TEMPLATES) {
    const generated = generateFromTemplate(rng, template, usedIds);
    for (const animal of generated) {
      animals.set(animal.id, animal);
    }
  }

  return animals;
}

/**
 * Filter animals for a specific biome and adjust spawn likelihood by difficulty.
 * Higher difficulty increases chance of aggressive / high-attack animals.
 * @param {Map<string, object>} animals - the full animal map
 * @param {string} biomeId - biome identifier
 * @param {number} difficulty - 1 (easy) to 10 (extreme)
 * @returns {object[]} array of animal objects suited for the biome, with an added `spawnWeight` field
 */
export function getAnimalsForBiome(animals, biomeId, difficulty = 5) {
  const results = [];

  for (const animal of animals.values()) {
    if (!animal.biomes.includes(biomeId)) continue;

    // Calculate spawn weight based on difficulty
    let spawnWeight = 1.0;

    // Common animals always spawn; rare ones need higher difficulty
    const rarityThreshold = Math.ceil(difficulty * 1.0);
    if (animal.rarity > rarityThreshold + 2) continue; // too rare for this difficulty

    // Aggressive/high-attack animals more common at higher difficulty
    if (animal.behavior === 'aggressive' || animal.behavior === 'territorial') {
      spawnWeight *= 0.3 + (difficulty / 10) * 1.4; // 0.3 at diff 1, 1.7 at diff 10
    }

    // Passive animals slightly less common at higher difficulty
    if (animal.behavior === 'passive' || animal.behavior === 'beneficial') {
      spawnWeight *= 1.2 - (difficulty / 10) * 0.4; // 1.16 at diff 1, 0.8 at diff 10
    }

    // High attack animals more frequent at high difficulty
    if (animal.attackLevel >= 6) {
      spawnWeight *= 0.5 + (difficulty / 10) * 1.0;
    }

    // Rarity inversely affects spawn weight
    spawnWeight *= Math.max(0.1, 1.0 - (animal.rarity - 1) * 0.1);

    results.push({ ...animal, spawnWeight: Math.max(0.05, spawnWeight) });
  }

  return results;
}
