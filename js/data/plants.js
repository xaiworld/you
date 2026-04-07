// plants.js - Procedural plant & fungi generation for survival exploration game
// ES Module - generates 1000+ unique species from templates at load time

// ============================================================================
// Constants & Enums
// ============================================================================

export const PLANT_CATEGORIES = [
  'tree', 'shrub', 'herb', 'grass', 'moss', 'fern', 'vine',
  'cactus', 'aquatic_plant', 'fungus', 'flower', 'reed', 'algae', 'lichen',
];

export const PLANT_SUBCATEGORIES = {
  tree: ['deciduous', 'coniferous', 'tropical', 'dead'],
  shrub: ['berry', 'flowering', 'thorny', 'aromatic', 'evergreen'],
  herb: ['medicinal', 'culinary', 'wild_edible', 'poisonous'],
  grass: ['grain', 'bamboo', 'prairie', 'tropical_grass'],
  moss: ['cushion', 'sheet', 'peat', 'hanging'],
  fern: ['woodland', 'tropical_fern', 'aquatic_fern', 'tree_fern'],
  vine: ['fruiting', 'climbing', 'jungle', 'ornamental'],
  cactus: ['columnar', 'barrel', 'prickly_pear', 'succulent'],
  aquatic_plant: ['floating', 'submerged', 'emergent', 'seaweed'],
  fungus: ['edible_mushroom', 'poisonous_mushroom', 'medicinal_fungus', 'mold', 'bracket', 'truffle', 'bioluminescent'],
  flower: ['wildflower', 'medicinal_flower', 'poisonous_flower', 'ornamental_flower'],
  reed: ['tall_reed', 'sedge', 'rush'],
  algae: ['freshwater_algae', 'marine_algae', 'pond_scum'],
  lichen: ['crustose', 'foliose', 'fruticose'],
};

const BIOMES = [
  'temperate_forest', 'boreal_forest', 'tropical_rainforest', 'tropical_dry_forest',
  'savanna', 'grassland', 'prairie', 'desert', 'scrubland', 'tundra', 'alpine',
  'wetland', 'swamp', 'mangrove', 'river_bank', 'lake_shore', 'ocean_coast',
  'cave', 'volcanic', 'coral_reef', 'deep_ocean', 'arctic', 'steppe',
  'chaparral', 'temperate_rainforest', 'cloud_forest', 'bamboo_forest',
];

const SIZES = ['tiny', 'small', 'medium', 'large', 'huge'];

const SEASONS = ['spring', 'summer', 'autumn', 'all', 'none'];

const DYE_COLORS = [
  'red', 'blue', 'yellow', 'green', 'purple', 'orange', 'brown',
  'black', 'white', 'indigo', 'crimson', 'gold', 'rust', 'teal',
];

// ============================================================================
// Seeded PRNG (Mulberry32)
// ============================================================================

function createRng(seed) {
  let s = seed | 0;
  return {
    next() {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    nextInt(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
    pick(arr) {
      return arr[Math.floor(this.next() * arr.length)];
    },
    pickN(arr, n) {
      const copy = [...arr];
      const result = [];
      for (let i = 0; i < Math.min(n, copy.length); i++) {
        const idx = Math.floor(this.next() * copy.length);
        result.push(copy.splice(idx, 1)[0]);
      }
      return result;
    },
    chance(probability) {
      return this.next() < probability;
    },
  };
}

// ============================================================================
// Template Definitions
// ============================================================================

// Each template: { base, variants, category, subcategory, biomes, ... }
// Variants multiply the base into multiple unique plants.

const FLAVOR_PREFIXES = [
  'Mountain', 'Lowland', 'Northern', 'Southern', 'Eastern', 'Western',
  'Giant', 'Dwarf', 'Common', 'Wild', 'Ancient', 'Silver', 'Golden',
  'Crimson', 'Dark', 'Pale', 'Spotted', 'Striped', 'Creeping', 'Weeping',
  'Tall', 'Short', 'Broad', 'Narrow', 'Twisted', 'Smooth', 'Rough',
  'Ghost', 'Shadow', 'Frost', 'Fire', 'Storm', 'Moon', 'Sun',
  'Swamp', 'Cliff', 'Valley', 'Ridge', 'River', 'Lake', 'Coastal',
  'Forest', 'Meadow', 'Desert', 'Bog', 'Prairie', 'Alpine',
];

// Helper to build default properties
function defaultProps() {
  return {
    edible: false, foodLevel: 0,
    poisonous: false, poisonLevel: 0,
    medicinal: false, healLevel: 0,
    tinder: false, fuel: false, fuelDuration: 0,
    wood: false, woodHardness: 0,
    fiber: false, fruit: false, fruitSeason: 'none',
    seeds: false, bark: false, resin: false, latex: false,
    dye: false, dyeColor: '',
    oil: false, thorns: false, thornDamage: 0,
    waterContent: 0, shade: false,
  };
}

// -------------------------------------------------------------------------
// TREE TEMPLATES
// -------------------------------------------------------------------------

const TREE_TEMPLATES = [
  // DECIDUOUS
  { base: 'Oak', variants: ['White', 'Red', 'Live', 'Bur', 'Pin', 'Black', 'Swamp', 'English', 'Scarlet', 'Willow'], sub: 'deciduous', biomes: ['temperate_forest', 'temperate_rainforest', 'grassland'], size: 'huge', rarity: 1, heightRange: [1, 6], props: { wood: true, woodHardness: 4, bark: true, fuel: true, fuelDuration: 5, shade: true, seeds: true, tinder: false } },
  { base: 'Maple', variants: ['Sugar', 'Red', 'Silver', 'Japanese', 'Norway', 'Bigleaf', 'Striped', 'Mountain'], sub: 'deciduous', biomes: ['temperate_forest', 'boreal_forest', 'temperate_rainforest'], size: 'large', rarity: 2, heightRange: [2, 7], props: { wood: true, woodHardness: 3, bark: true, fuel: true, fuelDuration: 4, shade: true, seeds: true, edible: true, foodLevel: 1 } },
  { base: 'Birch', variants: ['Paper', 'Silver', 'Yellow', 'River', 'Dwarf', 'White', 'Gray'], sub: 'deciduous', biomes: ['temperate_forest', 'boreal_forest', 'tundra'], size: 'large', rarity: 2, heightRange: [2, 7], props: { wood: true, woodHardness: 2, bark: true, tinder: true, fuel: true, fuelDuration: 3, shade: true, resin: true } },
  { base: 'Beech', variants: ['American', 'European', 'Copper', 'Purple', 'Weeping', 'Oriental'], sub: 'deciduous', biomes: ['temperate_forest', 'temperate_rainforest'], size: 'huge', rarity: 2, heightRange: [2, 6], props: { wood: true, woodHardness: 3, bark: true, fuel: true, fuelDuration: 4, shade: true, seeds: true, edible: true, foodLevel: 1 } },
  { base: 'Ash', variants: ['White', 'Green', 'Black', 'Blue', 'Mountain', 'European', 'Pumpkin'], sub: 'deciduous', biomes: ['temperate_forest', 'wetland', 'river_bank'], size: 'large', rarity: 2, heightRange: [1, 6], props: { wood: true, woodHardness: 4, bark: true, fuel: true, fuelDuration: 4, shade: true, seeds: true } },
  { base: 'Elm', variants: ['American', 'Slippery', 'Rock', 'Chinese', 'Siberian', 'English', 'Winged'], sub: 'deciduous', biomes: ['temperate_forest', 'river_bank', 'grassland'], size: 'large', rarity: 3, heightRange: [1, 5], props: { wood: true, woodHardness: 3, bark: true, fuel: true, fuelDuration: 4, shade: true, fiber: true, medicinal: true, healLevel: 1 } },
  { base: 'Poplar', variants: ['White', 'Black', 'Lombardy', 'Balsam', 'Eastern', 'Trembling'], sub: 'deciduous', biomes: ['temperate_forest', 'river_bank', 'wetland', 'boreal_forest'], size: 'large', rarity: 2, heightRange: [1, 5], props: { wood: true, woodHardness: 1, fuel: true, fuelDuration: 2, shade: true, bark: true, medicinal: true, healLevel: 1 } },
  { base: 'Willow', variants: ['Weeping', 'White', 'Black', 'Crack', 'Pussy', 'Peachleaf', 'Goat'], sub: 'deciduous', biomes: ['wetland', 'swamp', 'river_bank', 'lake_shore'], size: 'large', rarity: 2, heightRange: [0, 4], props: { wood: true, woodHardness: 1, bark: true, fuel: true, fuelDuration: 2, shade: true, medicinal: true, healLevel: 2, fiber: true } },
  { base: 'Cherry', variants: ['Wild', 'Black', 'Sweet', 'Sour', 'Bird', 'Japanese'], sub: 'deciduous', biomes: ['temperate_forest', 'grassland'], size: 'medium', rarity: 3, heightRange: [2, 6], props: { wood: true, woodHardness: 3, fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 2, bark: true, fuel: true, fuelDuration: 3 } },
  { base: 'Walnut', variants: ['Black', 'English', 'White', 'Butternut'], sub: 'deciduous', biomes: ['temperate_forest', 'grassland'], size: 'large', rarity: 3, heightRange: [2, 6], props: { wood: true, woodHardness: 4, edible: true, foodLevel: 3, seeds: true, bark: true, fuel: true, fuelDuration: 4, shade: true, dye: true, dyeColor: 'brown' } },
  { base: 'Chestnut', variants: ['American', 'Sweet', 'Chinese', 'Japanese', 'Horse'], sub: 'deciduous', biomes: ['temperate_forest', 'temperate_rainforest'], size: 'large', rarity: 4, heightRange: [2, 7], props: { wood: true, woodHardness: 3, edible: true, foodLevel: 3, seeds: true, bark: true, fuel: true, fuelDuration: 4, shade: true } },
  { base: 'Hickory', variants: ['Shagbark', 'Shellbark', 'Pignut', 'Bitternut', 'Mockernut', 'Pecan'], sub: 'deciduous', biomes: ['temperate_forest'], size: 'large', rarity: 3, heightRange: [2, 6], props: { wood: true, woodHardness: 5, edible: true, foodLevel: 2, seeds: true, bark: true, fuel: true, fuelDuration: 5, shade: true } },
  { base: 'Sycamore', variants: ['American', 'London', 'Oriental', 'California'], sub: 'deciduous', biomes: ['temperate_forest', 'river_bank'], size: 'huge', rarity: 2, heightRange: [1, 5], props: { wood: true, woodHardness: 3, bark: true, fuel: true, fuelDuration: 4, shade: true } },
  { base: 'Alder', variants: ['Red', 'White', 'Green', 'Speckled', 'Black'], sub: 'deciduous', biomes: ['wetland', 'river_bank', 'boreal_forest', 'temperate_forest'], size: 'medium', rarity: 2, heightRange: [0, 4], props: { wood: true, woodHardness: 1, bark: true, fuel: true, fuelDuration: 2, dye: true, dyeColor: 'brown' } },
  { base: 'Linden', variants: ['American', 'European', 'Silver', 'Littleleaf', 'Bigleaf'], sub: 'deciduous', biomes: ['temperate_forest'], size: 'large', rarity: 3, heightRange: [2, 6], props: { wood: true, woodHardness: 1, bark: true, fiber: true, fuel: true, fuelDuration: 3, shade: true, medicinal: true, healLevel: 1, edible: true, foodLevel: 1 } },
  { base: 'Hawthorn', variants: ['Common', 'English', 'Chinese', 'Washington'], sub: 'deciduous', biomes: ['temperate_forest', 'grassland', 'scrubland'], size: 'small', rarity: 2, heightRange: [1, 5], props: { wood: true, woodHardness: 3, thorns: true, thornDamage: 2, fruit: true, fruitSeason: 'autumn', edible: true, foodLevel: 1, medicinal: true, healLevel: 1 } },
  { base: 'Rowan', variants: ['European', 'American', 'Japanese', 'Whitebeam'], sub: 'deciduous', biomes: ['temperate_forest', 'boreal_forest', 'alpine'], size: 'medium', rarity: 3, heightRange: [3, 8], props: { wood: true, woodHardness: 3, fruit: true, fruitSeason: 'autumn', edible: true, foodLevel: 1, bark: true } },
  { base: 'Aspen', variants: ['Quaking', 'Bigtooth', 'European', 'Korean'], sub: 'deciduous', biomes: ['boreal_forest', 'temperate_forest', 'alpine'], size: 'large', rarity: 1, heightRange: [2, 8], props: { wood: true, woodHardness: 1, bark: true, fuel: true, fuelDuration: 2, shade: true } },
  { base: 'Cottonwood', variants: ['Eastern', 'Fremont', 'Black', 'Narrowleaf'], sub: 'deciduous', biomes: ['river_bank', 'wetland', 'prairie'], size: 'huge', rarity: 2, heightRange: [0, 4], props: { wood: true, woodHardness: 1, fuel: true, fuelDuration: 2, shade: true, fiber: true, tinder: true } },
  { base: 'Magnolia', variants: ['Southern', 'Star', 'Sweetbay', 'Cucumber'], sub: 'deciduous', biomes: ['temperate_forest', 'swamp'], size: 'large', rarity: 4, heightRange: [1, 4], props: { wood: true, woodHardness: 2, bark: true, medicinal: true, healLevel: 1, shade: true } },

  // CONIFEROUS
  { base: 'Pine', variants: ['White', 'Red', 'Scots', 'Ponderosa', 'Lodgepole', 'Sugar', 'Bristlecone', 'Jack', 'Loblolly', 'Longleaf', 'Pitch', 'Mugo', 'Stone'], sub: 'coniferous', biomes: ['boreal_forest', 'temperate_forest', 'alpine'], size: 'huge', rarity: 1, heightRange: [2, 9], props: { wood: true, woodHardness: 2, bark: true, resin: true, fuel: true, fuelDuration: 4, shade: true, seeds: true, edible: true, foodLevel: 1, tinder: true } },
  { base: 'Spruce', variants: ['Norway', 'White', 'Black', 'Blue', 'Sitka', 'Engelmann', 'Red'], sub: 'coniferous', biomes: ['boreal_forest', 'temperate_forest', 'alpine', 'tundra'], size: 'huge', rarity: 1, heightRange: [3, 9], props: { wood: true, woodHardness: 2, bark: true, resin: true, fuel: true, fuelDuration: 4, shade: true, medicinal: true, healLevel: 1 } },
  { base: 'Fir', variants: ['Douglas', 'Balsam', 'White', 'Noble', 'Subalpine', 'Grand', 'Fraser'], sub: 'coniferous', biomes: ['boreal_forest', 'temperate_forest', 'alpine', 'temperate_rainforest'], size: 'huge', rarity: 2, heightRange: [3, 9], props: { wood: true, woodHardness: 2, bark: true, resin: true, fuel: true, fuelDuration: 4, shade: true } },
  { base: 'Cedar', variants: ['Western Red', 'Eastern Red', 'Atlas', 'Lebanon', 'Deodar', 'Incense', 'Port Orford'], sub: 'coniferous', biomes: ['temperate_forest', 'temperate_rainforest', 'alpine'], size: 'huge', rarity: 3, heightRange: [2, 8], props: { wood: true, woodHardness: 2, bark: true, resin: true, fuel: true, fuelDuration: 4, shade: true, bark: true, fiber: true } },
  { base: 'Cypress', variants: ['Bald', 'Mediterranean', 'Monterey', 'Hinoki', 'Leyland'], sub: 'coniferous', biomes: ['swamp', 'wetland', 'temperate_forest', 'ocean_coast'], size: 'large', rarity: 3, heightRange: [0, 5], props: { wood: true, woodHardness: 2, bark: true, resin: true, fuel: true, fuelDuration: 3, shade: true } },
  { base: 'Juniper', variants: ['Common', 'Eastern Red', 'Western', 'Rocky Mountain', 'Utah', 'Sierra'], sub: 'coniferous', biomes: ['scrubland', 'alpine', 'desert', 'steppe'], size: 'medium', rarity: 2, heightRange: [3, 8], props: { wood: true, woodHardness: 3, bark: true, fuel: true, fuelDuration: 3, fruit: true, fruitSeason: 'autumn', edible: true, foodLevel: 1, medicinal: true, healLevel: 1 } },
  { base: 'Larch', variants: ['European', 'Japanese', 'Western', 'Siberian', 'Tamarack'], sub: 'coniferous', biomes: ['boreal_forest', 'alpine', 'tundra'], size: 'large', rarity: 3, heightRange: [4, 9], props: { wood: true, woodHardness: 3, bark: true, resin: true, fuel: true, fuelDuration: 4 } },
  { base: 'Redwood', variants: ['Coast', 'Dawn', 'Giant Sequoia'], sub: 'coniferous', biomes: ['temperate_rainforest'], size: 'huge', rarity: 7, heightRange: [1, 5], props: { wood: true, woodHardness: 2, bark: true, fuel: true, fuelDuration: 5, shade: true } },
  { base: 'Hemlock', variants: ['Eastern', 'Western', 'Mountain', 'Carolina'], sub: 'coniferous', biomes: ['temperate_forest', 'boreal_forest', 'temperate_rainforest'], size: 'large', rarity: 3, heightRange: [2, 7], props: { wood: true, woodHardness: 2, bark: true, fuel: true, fuelDuration: 3, shade: true, tinder: true } },
  { base: 'Yew', variants: ['English', 'Pacific', 'Japanese', 'Canadian'], sub: 'coniferous', biomes: ['temperate_forest', 'temperate_rainforest'], size: 'medium', rarity: 5, heightRange: [2, 6], props: { wood: true, woodHardness: 4, poisonous: true, poisonLevel: 4, bark: true, medicinal: true, healLevel: 2 } },

  // TROPICAL
  { base: 'Palm', variants: ['Date', 'Royal', 'Fan', 'Cabbage', 'Oil', 'Areca', 'Sago', 'Açaí'], sub: 'tropical', biomes: ['tropical_rainforest', 'tropical_dry_forest', 'ocean_coast', 'savanna'], size: 'large', rarity: 2, heightRange: [0, 3], props: { wood: true, woodHardness: 2, fruit: true, fruitSeason: 'all', edible: true, foodLevel: 2, fiber: true, oil: true, shade: true } },
  { base: 'Coconut Palm', variants: ['Tall', 'Dwarf', 'Hybrid'], sub: 'tropical', biomes: ['tropical_rainforest', 'ocean_coast'], size: 'large', rarity: 2, heightRange: [0, 2], props: { wood: true, woodHardness: 2, fruit: true, fruitSeason: 'all', edible: true, foodLevel: 3, waterContent: 3, fiber: true, oil: true, shade: true, fuel: true, fuelDuration: 3 } },
  { base: 'Mango', variants: ['Indian', 'Filipino', 'Thai', 'Wild'], sub: 'tropical', biomes: ['tropical_rainforest', 'tropical_dry_forest'], size: 'large', rarity: 3, heightRange: [0, 3], props: { wood: true, woodHardness: 2, fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 3, shade: true } },
  { base: 'Banana', variants: ['Wild', 'Plantain', 'Red', 'Dwarf', 'Blue Java'], sub: 'tropical', biomes: ['tropical_rainforest', 'tropical_dry_forest'], size: 'medium', rarity: 3, heightRange: [0, 2], props: { fruit: true, fruitSeason: 'all', edible: true, foodLevel: 3, fiber: true, waterContent: 1, wood: false, woodHardness: 0 } },
  { base: 'Teak', variants: ['Indian', 'Burmese', 'African'], sub: 'tropical', biomes: ['tropical_dry_forest', 'tropical_rainforest'], size: 'huge', rarity: 4, heightRange: [0, 3], props: { wood: true, woodHardness: 5, fuel: true, fuelDuration: 5, shade: true, bark: true, oil: true } },
  { base: 'Mahogany', variants: ['Honduran', 'Cuban', 'African', 'Philippine'], sub: 'tropical', biomes: ['tropical_rainforest', 'tropical_dry_forest'], size: 'huge', rarity: 5, heightRange: [0, 3], props: { wood: true, woodHardness: 4, fuel: true, fuelDuration: 5, shade: true, bark: true } },
  { base: 'Rubber Tree', variants: ['Para', 'Indian', 'African'], sub: 'tropical', biomes: ['tropical_rainforest'], size: 'large', rarity: 4, heightRange: [0, 2], props: { wood: true, woodHardness: 1, latex: true, shade: true } },
  { base: 'Kapok', variants: ['White', 'Red', 'Silk'], sub: 'tropical', biomes: ['tropical_rainforest', 'tropical_dry_forest'], size: 'huge', rarity: 4, heightRange: [0, 2], props: { wood: true, woodHardness: 1, fiber: true, shade: true, tinder: true, seeds: true } },
  { base: 'Fig', variants: ['Strangler', 'Banyan', 'Sacred', 'Cluster', 'Weeping'], sub: 'tropical', biomes: ['tropical_rainforest', 'tropical_dry_forest', 'mangrove'], size: 'huge', rarity: 3, heightRange: [0, 3], props: { wood: true, woodHardness: 1, fruit: true, fruitSeason: 'all', edible: true, foodLevel: 2, shade: true, latex: true } },
  { base: 'Breadfruit', variants: ['Common', 'Seedless', 'Wild'], sub: 'tropical', biomes: ['tropical_rainforest', 'ocean_coast'], size: 'large', rarity: 4, heightRange: [0, 2], props: { wood: true, woodHardness: 1, fruit: true, fruitSeason: 'all', edible: true, foodLevel: 4, latex: true, shade: true, fiber: true } },
  { base: 'Baobab', variants: ['African', 'Australian', 'Grandidier', 'Suarez'], sub: 'tropical', biomes: ['savanna', 'tropical_dry_forest', 'desert'], size: 'huge', rarity: 5, heightRange: [0, 3], props: { wood: true, woodHardness: 1, bark: true, fiber: true, fruit: true, fruitSeason: 'autumn', edible: true, foodLevel: 2, waterContent: 2, shade: true, medicinal: true, healLevel: 1 } },
  { base: 'Ebony', variants: ['African', 'Ceylon', 'Macassar'], sub: 'tropical', biomes: ['tropical_rainforest'], size: 'large', rarity: 7, heightRange: [0, 3], props: { wood: true, woodHardness: 5, fuel: true, fuelDuration: 5, shade: true, dye: true, dyeColor: 'black' } },
  { base: 'Bamboo Tree', variants: ['Giant', 'Golden', 'Black', 'Timber'], sub: 'tropical', biomes: ['tropical_rainforest', 'bamboo_forest', 'cloud_forest'], size: 'large', rarity: 2, heightRange: [0, 4], props: { wood: true, woodHardness: 3, fiber: true, fuel: true, fuelDuration: 2, edible: true, foodLevel: 1, waterContent: 1 } },
  { base: 'Eucalyptus', variants: ['Blue Gum', 'Snow Gum', 'Rainbow', 'Lemon', 'River Red', 'Mountain Ash'], sub: 'tropical', biomes: ['temperate_forest', 'scrubland', 'savanna'], size: 'huge', rarity: 3, heightRange: [1, 5], props: { wood: true, woodHardness: 3, bark: true, fuel: true, fuelDuration: 4, oil: true, medicinal: true, healLevel: 1, shade: true } },
  { base: 'Mangrove', variants: ['Red', 'Black', 'White', 'Buttonwood'], sub: 'tropical', biomes: ['mangrove', 'ocean_coast', 'swamp'], size: 'medium', rarity: 3, heightRange: [0, 1], props: { wood: true, woodHardness: 3, fuel: true, fuelDuration: 3, bark: true, tinder: false } },
  { base: 'Acacia', variants: ['Umbrella', 'Whistling', 'Bullhorn', 'Golden Wattle', 'Fever Tree'], sub: 'tropical', biomes: ['savanna', 'desert', 'scrubland', 'tropical_dry_forest'], size: 'medium', rarity: 2, heightRange: [0, 4], props: { wood: true, woodHardness: 3, thorns: true, thornDamage: 2, bark: true, fuel: true, fuelDuration: 3, shade: true, resin: true, medicinal: true, healLevel: 1 } },
  { base: 'Sandalwood', variants: ['Indian', 'Australian', 'Hawaiian'], sub: 'tropical', biomes: ['tropical_dry_forest', 'tropical_rainforest'], size: 'medium', rarity: 7, heightRange: [0, 3], props: { wood: true, woodHardness: 3, oil: true, medicinal: true, healLevel: 1 } },
  { base: 'Cinnamon Tree', variants: ['Ceylon', 'Cassia', 'Vietnamese'], sub: 'tropical', biomes: ['tropical_rainforest'], size: 'medium', rarity: 5, heightRange: [0, 2], props: { wood: true, woodHardness: 2, bark: true, medicinal: true, healLevel: 1, edible: true, foodLevel: 1 } },
];

// -------------------------------------------------------------------------
// SHRUB TEMPLATES
// -------------------------------------------------------------------------

const SHRUB_TEMPLATES = [
  // Berry bushes
  { base: 'Blueberry', variants: ['Highbush', 'Lowbush', 'Rabbiteye', 'Wild'], sub: 'berry', biomes: ['temperate_forest', 'boreal_forest', 'wetland', 'alpine'], size: 'small', rarity: 2, heightRange: [1, 5], props: { fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 2, seeds: true } },
  { base: 'Raspberry', variants: ['Red', 'Black', 'Golden', 'Wild', 'Arctic'], sub: 'berry', biomes: ['temperate_forest', 'boreal_forest', 'grassland'], size: 'small', rarity: 2, heightRange: [1, 5], props: { fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 2, thorns: true, thornDamage: 1, seeds: true } },
  { base: 'Blackberry', variants: ['Wild', 'Trailing', 'Himalayan', 'Dewberry', 'Boysenberry'], sub: 'berry', biomes: ['temperate_forest', 'scrubland', 'grassland', 'river_bank'], size: 'small', rarity: 1, heightRange: [0, 4], props: { fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 2, thorns: true, thornDamage: 2, seeds: true, dye: true, dyeColor: 'purple' }, isPlace: true, placeType: 'dense_bush' },
  { base: 'Cranberry', variants: ['American', 'European', 'Highbush', 'Mountain'], sub: 'berry', biomes: ['wetland', 'boreal_forest', 'tundra'], size: 'tiny', rarity: 3, heightRange: [0, 4], props: { fruit: true, fruitSeason: 'autumn', edible: true, foodLevel: 1, medicinal: true, healLevel: 1 } },
  { base: 'Gooseberry', variants: ['European', 'American', 'Chinese', 'Cape'], sub: 'berry', biomes: ['temperate_forest', 'alpine'], size: 'small', rarity: 3, heightRange: [2, 6], props: { fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 2, thorns: true, thornDamage: 1 } },
  { base: 'Elderberry', variants: ['Black', 'Red', 'Blue', 'American', 'European'], sub: 'berry', biomes: ['temperate_forest', 'river_bank', 'wetland'], size: 'medium', rarity: 3, heightRange: [0, 4], props: { fruit: true, fruitSeason: 'autumn', edible: true, foodLevel: 2, medicinal: true, healLevel: 2, dye: true, dyeColor: 'purple', poisonous: true, poisonLevel: 1 } },
  { base: 'Huckleberry', variants: ['Black', 'Red', 'Evergreen', 'Thin-leaf'], sub: 'berry', biomes: ['temperate_forest', 'boreal_forest', 'alpine'], size: 'small', rarity: 4, heightRange: [2, 7], props: { fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 2 } },
  { base: 'Currant', variants: ['Red', 'Black', 'White', 'Golden', 'Clove'], sub: 'berry', biomes: ['temperate_forest', 'boreal_forest'], size: 'small', rarity: 3, heightRange: [1, 5], props: { fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 2, dye: true, dyeColor: 'red' } },
  { base: 'Mulberry', variants: ['Red', 'White', 'Black', 'Paper'], sub: 'berry', biomes: ['temperate_forest', 'grassland'], size: 'medium', rarity: 3, heightRange: [1, 4], props: { fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 2, dye: true, dyeColor: 'purple', fiber: true } },
  { base: 'Serviceberry', variants: ['Saskatoon', 'Downy', 'Running', 'Coastal'], sub: 'berry', biomes: ['temperate_forest', 'boreal_forest', 'alpine', 'prairie'], size: 'small', rarity: 3, heightRange: [1, 6], props: { fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 2, wood: true, woodHardness: 2 } },

  // Other shrubs
  { base: 'Holly', variants: ['American', 'English', 'Japanese', 'Winterberry', 'Inkberry'], sub: 'evergreen', biomes: ['temperate_forest', 'temperate_rainforest'], size: 'medium', rarity: 3, heightRange: [1, 5], props: { thorns: true, thornDamage: 1, poisonous: true, poisonLevel: 2, dye: true, dyeColor: 'red', wood: true, woodHardness: 3 } },
  { base: 'Rhododendron', variants: ['Catawba', 'Pacific', 'Rosebay', 'Pontic', 'Lapland'], sub: 'flowering', biomes: ['temperate_forest', 'alpine', 'cloud_forest', 'temperate_rainforest'], size: 'medium', rarity: 3, heightRange: [2, 7], props: { poisonous: true, poisonLevel: 3, shade: true }, isPlace: true, placeType: 'dense_bush' },
  { base: 'Azalea', variants: ['Flame', 'Swamp', 'Piedmont', 'Coast', 'Royal'], sub: 'flowering', biomes: ['temperate_forest', 'wetland'], size: 'small', rarity: 4, heightRange: [1, 4], props: { poisonous: true, poisonLevel: 2 } },
  { base: 'Lavender', variants: ['English', 'French', 'Spanish', 'Sea'], sub: 'aromatic', biomes: ['scrubland', 'chaparral', 'grassland'], size: 'small', rarity: 3, heightRange: [1, 5], props: { medicinal: true, healLevel: 1, oil: true, edible: true, foodLevel: 1 } },
  { base: 'Rosemary', variants: ['Common', 'Prostrate', 'Tuscan Blue', 'Wild'], sub: 'aromatic', biomes: ['scrubland', 'chaparral', 'grassland'], size: 'small', rarity: 3, heightRange: [1, 4], props: { medicinal: true, healLevel: 1, edible: true, foodLevel: 1, oil: true } },
  { base: 'Sage Bush', variants: ['Common', 'White', 'Purple', 'Clary', 'Desert'], sub: 'aromatic', biomes: ['scrubland', 'desert', 'chaparral', 'steppe', 'prairie'], size: 'small', rarity: 2, heightRange: [1, 6], props: { medicinal: true, healLevel: 1, edible: true, foodLevel: 1, tinder: true } },
  { base: 'Juniper Bush', variants: ['Common', 'Creeping', 'Savin', 'Shore'], sub: 'evergreen', biomes: ['scrubland', 'alpine', 'boreal_forest', 'steppe'], size: 'small', rarity: 2, heightRange: [2, 8], props: { fruit: true, fruitSeason: 'autumn', edible: true, foodLevel: 1, medicinal: true, healLevel: 1, fuel: true, fuelDuration: 2, wood: true, woodHardness: 2 } },
  { base: 'Witch Hazel', variants: ['American', 'Chinese', 'Japanese', 'Vernal'], sub: 'flowering', biomes: ['temperate_forest', 'river_bank'], size: 'medium', rarity: 4, heightRange: [1, 5], props: { medicinal: true, healLevel: 2, bark: true, wood: true, woodHardness: 2 } },
  { base: 'Barberry', variants: ['Japanese', 'European', 'American', 'Wintergreen'], sub: 'thorny', biomes: ['temperate_forest', 'scrubland', 'grassland'], size: 'small', rarity: 3, heightRange: [1, 5], props: { thorns: true, thornDamage: 2, fruit: true, fruitSeason: 'autumn', edible: true, foodLevel: 1, dye: true, dyeColor: 'yellow', medicinal: true, healLevel: 1 } },
  { base: 'Dogwood', variants: ['Flowering', 'Red Twig', 'Kousa', 'Cornelian'], sub: 'flowering', biomes: ['temperate_forest', 'river_bank'], size: 'medium', rarity: 3, heightRange: [1, 5], props: { wood: true, woodHardness: 3, fruit: true, fruitSeason: 'autumn', bark: true, dye: true, dyeColor: 'red' } },
  { base: 'Sumac', variants: ['Staghorn', 'Smooth', 'Poison', 'Fragrant', 'Lemonade'], sub: 'flowering', biomes: ['temperate_forest', 'scrubland', 'grassland', 'prairie'], size: 'medium', rarity: 2, heightRange: [1, 5], props: { fruit: true, fruitSeason: 'autumn', edible: true, foodLevel: 1, dye: true, dyeColor: 'red', tinder: true } },
  { base: 'Hazelnut', variants: ['American', 'European', 'Beaked', 'Turkish'], sub: 'berry', biomes: ['temperate_forest', 'scrubland'], size: 'medium', rarity: 3, heightRange: [1, 5], props: { edible: true, foodLevel: 3, seeds: true, wood: true, woodHardness: 2, fuel: true, fuelDuration: 2 } },
  { base: 'Privet', variants: ['Common', 'Japanese', 'Chinese', 'Glossy'], sub: 'evergreen', biomes: ['temperate_forest', 'scrubland'], size: 'medium', rarity: 2, heightRange: [1, 4], props: { poisonous: true, poisonLevel: 2, wood: true, woodHardness: 2 }, isPlace: true, placeType: 'dense_bush' },
  { base: 'Viburnum', variants: ['Arrowwood', 'Highbush', 'Blackhaw', 'Snowball'], sub: 'flowering', biomes: ['temperate_forest', 'wetland'], size: 'medium', rarity: 3, heightRange: [1, 5], props: { fruit: true, fruitSeason: 'autumn', bark: true, wood: true, woodHardness: 2 } },
  { base: 'Manzanita', variants: ['Common', 'Bigberry', 'Whiteleaf', 'Pointleaf'], sub: 'evergreen', biomes: ['chaparral', 'scrubland'], size: 'medium', rarity: 3, heightRange: [1, 5], props: { wood: true, woodHardness: 4, fuel: true, fuelDuration: 4, fruit: true, fruitSeason: 'autumn', edible: true, foodLevel: 1 } },
];

// -------------------------------------------------------------------------
// HERB & FLOWER TEMPLATES
// -------------------------------------------------------------------------

const HERB_TEMPLATES = [
  // Medicinal herbs
  { base: 'Chamomile', variants: ['German', 'Roman', 'Wild', 'Dyers'], cat: 'herb', sub: 'medicinal', biomes: ['grassland', 'prairie', 'temperate_forest'], size: 'tiny', rarity: 2, heightRange: [0, 4], props: { medicinal: true, healLevel: 2, edible: true, foodLevel: 1 } },
  { base: 'Echinacea', variants: ['Purple', 'Narrow-leaf', 'Pale', 'Tennessee'], cat: 'herb', sub: 'medicinal', biomes: ['prairie', 'grassland', 'temperate_forest'], size: 'small', rarity: 3, heightRange: [1, 5], props: { medicinal: true, healLevel: 2 } },
  { base: 'Valerian', variants: ['Common', 'Red', 'Greek', 'Indian'], cat: 'herb', sub: 'medicinal', biomes: ['temperate_forest', 'wetland', 'grassland'], size: 'small', rarity: 4, heightRange: [1, 5], props: { medicinal: true, healLevel: 2 } },
  { base: 'Ginseng', variants: ['American', 'Asian', 'Siberian', 'Dwarf'], cat: 'herb', sub: 'medicinal', biomes: ['temperate_forest', 'boreal_forest'], size: 'tiny', rarity: 7, heightRange: [2, 6], props: { medicinal: true, healLevel: 3, edible: true, foodLevel: 1 } },
  { base: 'Aloe', variants: ['Vera', 'Ferox', 'Arborescens', 'Maculata'], cat: 'herb', sub: 'medicinal', biomes: ['desert', 'scrubland', 'tropical_dry_forest'], size: 'small', rarity: 3, heightRange: [0, 3], props: { medicinal: true, healLevel: 2, waterContent: 2, latex: true } },
  { base: 'Turmeric', variants: ['Common', 'Wild', 'Java', 'Mango'], cat: 'herb', sub: 'medicinal', biomes: ['tropical_rainforest', 'tropical_dry_forest'], size: 'small', rarity: 4, heightRange: [0, 2], props: { medicinal: true, healLevel: 2, edible: true, foodLevel: 1, dye: true, dyeColor: 'yellow' } },
  { base: 'Mint', variants: ['Peppermint', 'Spearmint', 'Water', 'Wild', 'Chocolate', 'Apple'], cat: 'herb', sub: 'medicinal', biomes: ['temperate_forest', 'wetland', 'river_bank', 'grassland'], size: 'tiny', rarity: 2, heightRange: [0, 4], props: { medicinal: true, healLevel: 1, edible: true, foodLevel: 1, oil: true } },
  { base: 'Thyme', variants: ['Common', 'Wild', 'Lemon', 'Creeping', 'Woolly'], cat: 'herb', sub: 'medicinal', biomes: ['scrubland', 'chaparral', 'grassland', 'alpine'], size: 'tiny', rarity: 2, heightRange: [1, 6], props: { medicinal: true, healLevel: 1, edible: true, foodLevel: 1, oil: true } },
  { base: 'St. Johns Wort', variants: ['Common', 'Spotted', 'Mountain', 'Marsh'], cat: 'herb', sub: 'medicinal', biomes: ['grassland', 'temperate_forest', 'prairie'], size: 'small', rarity: 3, heightRange: [1, 5], props: { medicinal: true, healLevel: 2, dye: true, dyeColor: 'red', poisonous: true, poisonLevel: 1 } },
  { base: 'Plantain Herb', variants: ['Common', 'Ribwort', 'Water', 'Hoary'], cat: 'herb', sub: 'medicinal', biomes: ['grassland', 'temperate_forest', 'wetland', 'prairie'], size: 'tiny', rarity: 1, heightRange: [0, 4], props: { medicinal: true, healLevel: 1, edible: true, foodLevel: 1 } },
  { base: 'Goldenseal', variants: ['American', 'Wild', 'Dwarf'], cat: 'herb', sub: 'medicinal', biomes: ['temperate_forest'], size: 'tiny', rarity: 7, heightRange: [2, 5], props: { medicinal: true, healLevel: 3, dye: true, dyeColor: 'yellow' } },
  { base: 'Wormwood', variants: ['Common', 'Sweet', 'Roman', 'Sea'], cat: 'herb', sub: 'medicinal', biomes: ['grassland', 'steppe', 'scrubland'], size: 'small', rarity: 3, heightRange: [1, 5], props: { medicinal: true, healLevel: 1, poisonous: true, poisonLevel: 2 } },
  { base: 'Feverfew', variants: ['Common', 'Golden', 'Wild'], cat: 'herb', sub: 'medicinal', biomes: ['grassland', 'temperate_forest'], size: 'tiny', rarity: 3, heightRange: [1, 4], props: { medicinal: true, healLevel: 2 } },
  { base: 'Mullein', variants: ['Common', 'Moth', 'Purple', 'Dark'], cat: 'herb', sub: 'medicinal', biomes: ['grassland', 'scrubland', 'prairie', 'steppe'], size: 'medium', rarity: 2, heightRange: [0, 5], props: { medicinal: true, healLevel: 1, tinder: true, fiber: true } },

  // Culinary herbs
  { base: 'Basil', variants: ['Sweet', 'Thai', 'Holy', 'Lemon', 'Purple'], cat: 'herb', sub: 'culinary', biomes: ['tropical_rainforest', 'temperate_forest', 'grassland'], size: 'tiny', rarity: 3, heightRange: [0, 3], props: { edible: true, foodLevel: 1 } },
  { base: 'Parsley', variants: ['Flat-leaf', 'Curly', 'Hamburg', 'Wild'], cat: 'herb', sub: 'culinary', biomes: ['temperate_forest', 'grassland'], size: 'tiny', rarity: 3, heightRange: [0, 4], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1 } },
  { base: 'Oregano', variants: ['Greek', 'Italian', 'Mexican', 'Turkish'], cat: 'herb', sub: 'culinary', biomes: ['scrubland', 'chaparral', 'grassland'], size: 'tiny', rarity: 3, heightRange: [1, 5], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1, oil: true } },
  { base: 'Cilantro', variants: ['Common', 'Vietnamese', 'Culantro', 'Wild'], cat: 'herb', sub: 'culinary', biomes: ['grassland', 'temperate_forest', 'tropical_dry_forest'], size: 'tiny', rarity: 3, heightRange: [0, 3], props: { edible: true, foodLevel: 1, seeds: true } },
  { base: 'Dill', variants: ['Common', 'Bouquet', 'Fernleaf', 'Mammoth'], cat: 'herb', sub: 'culinary', biomes: ['grassland', 'temperate_forest'], size: 'small', rarity: 3, heightRange: [0, 4], props: { edible: true, foodLevel: 1, seeds: true, medicinal: true, healLevel: 1 } },
  { base: 'Fennel', variants: ['Sweet', 'Bronze', 'Florence', 'Wild'], cat: 'herb', sub: 'culinary', biomes: ['grassland', 'scrubland', 'chaparral', 'river_bank'], size: 'small', rarity: 3, heightRange: [0, 4], props: { edible: true, foodLevel: 2, seeds: true, medicinal: true, healLevel: 1 } },
  { base: 'Chives', variants: ['Common', 'Garlic', 'Siberian', 'Giant'], cat: 'herb', sub: 'culinary', biomes: ['grassland', 'alpine', 'temperate_forest'], size: 'tiny', rarity: 2, heightRange: [1, 6], props: { edible: true, foodLevel: 1 } },
  { base: 'Sorrel', variants: ['Common', 'Wood', 'Sheep', 'French'], cat: 'herb', sub: 'culinary', biomes: ['grassland', 'temperate_forest', 'alpine', 'wetland'], size: 'tiny', rarity: 2, heightRange: [0, 5], props: { edible: true, foodLevel: 1, poisonous: true, poisonLevel: 1 } },

  // Wild edibles
  { base: 'Dandelion', variants: ['Common', 'Red-seeded', 'Russian', 'Alpine'], cat: 'herb', sub: 'wild_edible', biomes: ['grassland', 'temperate_forest', 'prairie', 'wetland', 'alpine'], size: 'tiny', rarity: 1, heightRange: [0, 7], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1, dye: true, dyeColor: 'yellow', latex: true } },
  { base: 'Clover', variants: ['Red', 'White', 'Crimson', 'Alsike', 'Hop'], cat: 'herb', sub: 'wild_edible', biomes: ['grassland', 'prairie', 'temperate_forest', 'alpine'], size: 'tiny', rarity: 1, heightRange: [0, 6], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1 } },
  { base: 'Chickweed', variants: ['Common', 'Mouse-ear', 'Water', 'Star'], cat: 'herb', sub: 'wild_edible', biomes: ['grassland', 'temperate_forest', 'wetland'], size: 'tiny', rarity: 1, heightRange: [0, 4], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1 } },
  { base: 'Purslane', variants: ['Common', 'Golden', 'Rock', 'Sea'], cat: 'herb', sub: 'wild_edible', biomes: ['grassland', 'desert', 'scrubland', 'ocean_coast'], size: 'tiny', rarity: 2, heightRange: [0, 3], props: { edible: true, foodLevel: 2, waterContent: 1 } },
  { base: 'Amaranth', variants: ['Red', 'Green', 'Golden', 'Purple', 'Love-lies-bleeding'], cat: 'herb', sub: 'wild_edible', biomes: ['grassland', 'tropical_dry_forest', 'prairie'], size: 'small', rarity: 3, heightRange: [0, 4], props: { edible: true, foodLevel: 2, seeds: true, dye: true, dyeColor: 'red' } },
  { base: 'Cattail', variants: ['Common', 'Narrow-leaf', 'Graceful', 'Southern'], cat: 'herb', sub: 'wild_edible', biomes: ['wetland', 'swamp', 'river_bank', 'lake_shore'], size: 'medium', rarity: 1, heightRange: [0, 2], props: { edible: true, foodLevel: 2, fiber: true, tinder: true, waterContent: 1 } },
  { base: 'Wild Garlic', variants: ['Ramsons', 'Field', 'Crow', 'Three-cornered'], cat: 'herb', sub: 'wild_edible', biomes: ['temperate_forest', 'wetland'], size: 'tiny', rarity: 3, heightRange: [1, 4], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1 } },
  { base: 'Nettle', variants: ['Stinging', 'Dead', 'Wood', 'White'], cat: 'herb', sub: 'wild_edible', biomes: ['temperate_forest', 'wetland', 'river_bank', 'boreal_forest'], size: 'small', rarity: 1, heightRange: [0, 5], props: { edible: true, foodLevel: 2, medicinal: true, healLevel: 1, fiber: true, thorns: true, thornDamage: 1 } },
  { base: 'Wild Leek', variants: ['Ramp', 'Broadleaf', 'Canadian', 'Alpine'], cat: 'herb', sub: 'wild_edible', biomes: ['temperate_forest', 'boreal_forest'], size: 'tiny', rarity: 4, heightRange: [2, 6], props: { edible: true, foodLevel: 2 } },
  { base: 'Watercress', variants: ['Common', 'One-row', 'Wild', 'Upland'], cat: 'herb', sub: 'wild_edible', biomes: ['river_bank', 'wetland', 'lake_shore'], size: 'tiny', rarity: 2, heightRange: [0, 3], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1, waterContent: 2 } },
  { base: 'Burdock', variants: ['Common', 'Great', 'Lesser', 'Woolly'], cat: 'herb', sub: 'wild_edible', biomes: ['temperate_forest', 'grassland', 'river_bank'], size: 'medium', rarity: 2, heightRange: [0, 4], props: { edible: true, foodLevel: 2, medicinal: true, healLevel: 1 } },

  // Poisonous herbs
  { base: 'Hemlock Herb', variants: ['Poison', 'Water', 'Western', 'Spotted'], cat: 'herb', sub: 'poisonous', biomes: ['wetland', 'river_bank', 'grassland', 'temperate_forest'], size: 'medium', rarity: 3, heightRange: [0, 4], props: { poisonous: true, poisonLevel: 5 } },
  { base: 'Nightshade', variants: ['Deadly', 'Black', 'Enchanter', 'Bittersweet', 'Hairy'], cat: 'herb', sub: 'poisonous', biomes: ['temperate_forest', 'scrubland', 'grassland'], size: 'small', rarity: 3, heightRange: [1, 5], props: { poisonous: true, poisonLevel: 5, dye: true, dyeColor: 'purple', fruit: true, fruitSeason: 'autumn' } },
  { base: 'Monkshood', variants: ['Common', 'Wolf', 'Northern', 'Climbing'], cat: 'herb', sub: 'poisonous', biomes: ['temperate_forest', 'alpine', 'boreal_forest'], size: 'small', rarity: 5, heightRange: [3, 8], props: { poisonous: true, poisonLevel: 5 } },
  { base: 'Wolfsbane', variants: ['Yellow', 'Blue', 'Mountain', 'Arctic'], cat: 'herb', sub: 'poisonous', biomes: ['alpine', 'boreal_forest', 'temperate_forest'], size: 'small', rarity: 5, heightRange: [3, 8], props: { poisonous: true, poisonLevel: 5, medicinal: true, healLevel: 1 } },
  { base: 'Jimsonweed', variants: ['Common', 'Desert', 'Sacred', 'Downy'], cat: 'herb', sub: 'poisonous', biomes: ['grassland', 'desert', 'scrubland', 'prairie'], size: 'medium', rarity: 3, heightRange: [0, 4], props: { poisonous: true, poisonLevel: 4, medicinal: true, healLevel: 1, seeds: true } },
  { base: 'Castor Bean', variants: ['Common', 'Red', 'Zanzibar', 'Dwarf'], cat: 'herb', sub: 'poisonous', biomes: ['tropical_dry_forest', 'tropical_rainforest', 'savanna'], size: 'medium', rarity: 4, heightRange: [0, 3], props: { poisonous: true, poisonLevel: 5, oil: true, seeds: true } },
];

// -------------------------------------------------------------------------
// FLOWER TEMPLATES
// -------------------------------------------------------------------------

const FLOWER_TEMPLATES = [
  { base: 'Calendula', variants: ['Field', 'Pot', 'Golden', 'Rain'], cat: 'flower', sub: 'medicinal_flower', biomes: ['grassland', 'temperate_forest', 'prairie'], size: 'tiny', rarity: 3, heightRange: [0, 4], props: { medicinal: true, healLevel: 2, edible: true, foodLevel: 1, dye: true, dyeColor: 'yellow' } },
  { base: 'Sunflower', variants: ['Common', 'Giant', 'Dwarf', 'Woodland', 'Beach'], cat: 'flower', sub: 'wildflower', biomes: ['grassland', 'prairie', 'scrubland'], size: 'medium', rarity: 2, heightRange: [0, 4], props: { edible: true, foodLevel: 2, seeds: true, oil: true, dye: true, dyeColor: 'yellow' } },
  { base: 'Hibiscus', variants: ['Roselle', 'Rose Mallow', 'Scarlet', 'Sea', 'Swamp'], cat: 'flower', sub: 'medicinal_flower', biomes: ['tropical_rainforest', 'tropical_dry_forest', 'wetland'], size: 'small', rarity: 3, heightRange: [0, 3], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1, dye: true, dyeColor: 'red', fiber: true } },
  { base: 'Yarrow', variants: ['Common', 'Mountain', 'Golden', 'Western'], cat: 'flower', sub: 'medicinal_flower', biomes: ['grassland', 'prairie', 'alpine', 'temperate_forest'], size: 'small', rarity: 2, heightRange: [0, 6], props: { medicinal: true, healLevel: 2, edible: true, foodLevel: 1 } },
  { base: 'Comfrey', variants: ['Common', 'Russian', 'Tuberous', 'Wild'], cat: 'flower', sub: 'medicinal_flower', biomes: ['temperate_forest', 'wetland', 'river_bank'], size: 'small', rarity: 3, heightRange: [0, 4], props: { medicinal: true, healLevel: 3, poisonous: true, poisonLevel: 1 } },
  { base: 'Foxglove', variants: ['Common', 'Yellow', 'Rusty', 'Woolly', 'Straw'], cat: 'flower', sub: 'poisonous_flower', biomes: ['temperate_forest', 'grassland', 'scrubland'], size: 'medium', rarity: 3, heightRange: [1, 5], props: { poisonous: true, poisonLevel: 5, medicinal: true, healLevel: 2 } },
  { base: 'Lily of the Valley', variants: ['Common', 'Pink', 'Giant', 'Wild'], cat: 'flower', sub: 'poisonous_flower', biomes: ['temperate_forest', 'boreal_forest'], size: 'tiny', rarity: 4, heightRange: [1, 5], props: { poisonous: true, poisonLevel: 4 } },
  { base: 'Orchid', variants: ['Ghost', 'Lady Slipper', 'Bee', 'Vanilla', 'Moth', 'Spider', 'Monkey Face'], cat: 'flower', sub: 'ornamental_flower', biomes: ['tropical_rainforest', 'cloud_forest', 'temperate_forest', 'wetland'], size: 'tiny', rarity: 7, heightRange: [0, 6], props: { medicinal: true, healLevel: 1 } },
  { base: 'Rose', variants: ['Wild', 'Dog', 'Prairie', 'Swamp', 'Musk', 'Cherokee'], cat: 'flower', sub: 'wildflower', biomes: ['temperate_forest', 'grassland', 'scrubland', 'prairie'], size: 'small', rarity: 3, heightRange: [0, 5], props: { thorns: true, thornDamage: 1, fruit: true, fruitSeason: 'autumn', edible: true, foodLevel: 1, medicinal: true, healLevel: 1, oil: true } },
  { base: 'Marigold', variants: ['Marsh', 'Desert', 'Corn', 'French'], cat: 'flower', sub: 'wildflower', biomes: ['grassland', 'wetland', 'temperate_forest', 'prairie'], size: 'tiny', rarity: 2, heightRange: [0, 4], props: { dye: true, dyeColor: 'orange', edible: true, foodLevel: 1, medicinal: true, healLevel: 1 } },
  { base: 'Poppy', variants: ['California', 'Oriental', 'Opium', 'Corn', 'Arctic', 'Blue', 'Welsh'], cat: 'flower', sub: 'wildflower', biomes: ['grassland', 'alpine', 'prairie', 'scrubland'], size: 'tiny', rarity: 3, heightRange: [0, 6], props: { medicinal: true, healLevel: 2, poisonous: true, poisonLevel: 2, dye: true, dyeColor: 'red', seeds: true } },
  { base: 'Violet', variants: ['Common', 'Sweet', 'Dog', 'Marsh', 'African'], cat: 'flower', sub: 'wildflower', biomes: ['temperate_forest', 'grassland', 'wetland'], size: 'tiny', rarity: 2, heightRange: [0, 4], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1, dye: true, dyeColor: 'purple' } },
  { base: 'Lotus', variants: ['Sacred', 'American', 'Blue', 'White', 'Pink'], cat: 'flower', sub: 'ornamental_flower', biomes: ['wetland', 'river_bank', 'lake_shore'], size: 'small', rarity: 5, heightRange: [0, 1], props: { edible: true, foodLevel: 2, seeds: true, medicinal: true, healLevel: 1 } },
  { base: 'Daisy', variants: ['Oxeye', 'Shasta', 'Michaelmas', 'Painted', 'Seaside'], cat: 'flower', sub: 'wildflower', biomes: ['grassland', 'prairie', 'temperate_forest', 'alpine'], size: 'tiny', rarity: 1, heightRange: [0, 5], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1 } },
  { base: 'Iris', variants: ['Blue Flag', 'Yellow Flag', 'Bearded', 'Siberian', 'Crested'], cat: 'flower', sub: 'wildflower', biomes: ['wetland', 'temperate_forest', 'grassland', 'river_bank'], size: 'small', rarity: 3, heightRange: [0, 4], props: { dye: true, dyeColor: 'purple', poisonous: true, poisonLevel: 2 } },
  { base: 'Jasmine', variants: ['Common', 'Star', 'Arabian', 'Winter', 'Wild'], cat: 'flower', sub: 'ornamental_flower', biomes: ['tropical_rainforest', 'tropical_dry_forest', 'scrubland'], size: 'small', rarity: 4, heightRange: [0, 3], props: { oil: true, medicinal: true, healLevel: 1, edible: true, foodLevel: 1 } },
  { base: 'Buttercup', variants: ['Meadow', 'Bulbous', 'Creeping', 'Tall', 'Water'], cat: 'flower', sub: 'wildflower', biomes: ['grassland', 'wetland', 'temperate_forest', 'prairie'], size: 'tiny', rarity: 1, heightRange: [0, 4], props: { poisonous: true, poisonLevel: 2, dye: true, dyeColor: 'yellow' } },
  { base: 'Edelweiss', variants: ['Alpine', 'Siberian', 'Himalayan'], cat: 'flower', sub: 'wildflower', biomes: ['alpine', 'tundra'], size: 'tiny', rarity: 8, heightRange: [6, 10], props: { medicinal: true, healLevel: 1 } },
  { base: 'Hellebore', variants: ['Black', 'Green', 'Stinking', 'Corsican'], cat: 'flower', sub: 'poisonous_flower', biomes: ['temperate_forest', 'alpine'], size: 'small', rarity: 5, heightRange: [2, 6], props: { poisonous: true, poisonLevel: 4, medicinal: true, healLevel: 1 } },
  { base: 'Primrose', variants: ['Common', 'Evening', 'Drumstick', 'Japonica'], cat: 'flower', sub: 'wildflower', biomes: ['temperate_forest', 'grassland', 'wetland'], size: 'tiny', rarity: 3, heightRange: [0, 4], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1, oil: true } },
  { base: 'Columbine', variants: ['Wild', 'Rocky Mountain', 'European', 'Fan'], cat: 'flower', sub: 'wildflower', biomes: ['temperate_forest', 'alpine', 'grassland'], size: 'small', rarity: 4, heightRange: [2, 7], props: { poisonous: true, poisonLevel: 2 } },
  { base: 'Gentian', variants: ['Spring', 'Trumpet', 'Autumn', 'Yellow', 'Fringed'], cat: 'flower', sub: 'wildflower', biomes: ['alpine', 'grassland', 'tundra', 'boreal_forest'], size: 'tiny', rarity: 5, heightRange: [4, 9], props: { medicinal: true, healLevel: 2, dye: true, dyeColor: 'blue' } },
  { base: 'Bleeding Heart', variants: ['Common', 'Pacific', 'Fringed', 'Gold'], cat: 'flower', sub: 'ornamental_flower', biomes: ['temperate_forest', 'temperate_rainforest'], size: 'small', rarity: 5, heightRange: [2, 5], props: { poisonous: true, poisonLevel: 2 } },
  { base: 'Larkspur', variants: ['Rocket', 'Field', 'Dwarf', 'Giant'], cat: 'flower', sub: 'poisonous_flower', biomes: ['grassland', 'prairie', 'alpine'], size: 'medium', rarity: 4, heightRange: [1, 6], props: { poisonous: true, poisonLevel: 4, dye: true, dyeColor: 'blue' } },
  { base: 'Lupine', variants: ['Wild', 'Bigleaf', 'Silvery', 'Arctic', 'Riverbank'], cat: 'flower', sub: 'wildflower', biomes: ['grassland', 'prairie', 'alpine', 'boreal_forest'], size: 'small', rarity: 3, heightRange: [1, 7], props: { poisonous: true, poisonLevel: 2, seeds: true } },
];

// -------------------------------------------------------------------------
// GRASS & REED TEMPLATES
// -------------------------------------------------------------------------

const GRASS_TEMPLATES = [
  { base: 'Wild Wheat', variants: ['Einkorn', 'Emmer', 'Spelt', 'Goatgrass'], cat: 'grass', sub: 'grain', biomes: ['grassland', 'prairie', 'steppe'], size: 'small', rarity: 3, heightRange: [1, 5], props: { edible: true, foodLevel: 2, seeds: true, tinder: true, fiber: true } },
  { base: 'Wild Rice', variants: ['Northern', 'Texas', 'Manchurian'], cat: 'grass', sub: 'grain', biomes: ['wetland', 'lake_shore', 'river_bank'], size: 'small', rarity: 4, heightRange: [0, 3], props: { edible: true, foodLevel: 3, seeds: true } },
  { base: 'Wild Oat', variants: ['Common', 'Slender', 'Animated', 'Winter'], cat: 'grass', sub: 'grain', biomes: ['grassland', 'prairie', 'temperate_forest'], size: 'small', rarity: 2, heightRange: [0, 5], props: { edible: true, foodLevel: 2, seeds: true, tinder: true } },
  { base: 'Wild Barley', variants: ['Wall', 'Meadow', 'Foxtail', 'Sea'], cat: 'grass', sub: 'grain', biomes: ['grassland', 'steppe', 'prairie', 'ocean_coast'], size: 'small', rarity: 3, heightRange: [0, 5], props: { edible: true, foodLevel: 2, seeds: true, tinder: true } },
  { base: 'Bamboo', variants: ['Giant', 'Golden', 'Black', 'Arrow', 'Clumping', 'Running', 'Timber', 'Lucky'], cat: 'grass', sub: 'bamboo', biomes: ['tropical_rainforest', 'bamboo_forest', 'cloud_forest', 'tropical_dry_forest'], size: 'large', rarity: 2, heightRange: [0, 4], props: { wood: true, woodHardness: 3, fuel: true, fuelDuration: 2, edible: true, foodLevel: 1, fiber: true, waterContent: 1 } },
  { base: 'Sugarcane', variants: ['Wild', 'Noble', 'Indian', 'New Guinea'], cat: 'grass', sub: 'tropical_grass', biomes: ['tropical_rainforest', 'tropical_dry_forest', 'river_bank', 'wetland'], size: 'medium', rarity: 4, heightRange: [0, 2], props: { edible: true, foodLevel: 2, waterContent: 2, fiber: true } },
  { base: 'Lemongrass', variants: ['East Indian', 'West Indian', 'Citronella', 'Wild'], cat: 'grass', sub: 'tropical_grass', biomes: ['tropical_rainforest', 'tropical_dry_forest', 'savanna'], size: 'small', rarity: 3, heightRange: [0, 3], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1, oil: true, tinder: true } },
  { base: 'Pampas Grass', variants: ['White', 'Pink', 'Dwarf', 'Purple'], cat: 'grass', sub: 'prairie', biomes: ['grassland', 'prairie', 'steppe'], size: 'medium', rarity: 3, heightRange: [1, 4], props: { fiber: true, tinder: true } },
  { base: 'Switchgrass', variants: ['Upland', 'Lowland', 'Alamo', 'Cave-in-Rock'], cat: 'grass', sub: 'prairie', biomes: ['prairie', 'grassland', 'wetland'], size: 'medium', rarity: 2, heightRange: [0, 4], props: { tinder: true, fuel: true, fuelDuration: 1, fiber: true } },
  { base: 'Bluestem', variants: ['Big', 'Little', 'Sand', 'Bushy'], cat: 'grass', sub: 'prairie', biomes: ['prairie', 'grassland', 'savanna'], size: 'medium', rarity: 2, heightRange: [0, 4], props: { tinder: true, fuel: true, fuelDuration: 1 } },
  { base: 'Marram Grass', variants: ['European', 'American', 'Cape'], cat: 'grass', sub: 'prairie', biomes: ['ocean_coast', 'desert'], size: 'small', rarity: 3, heightRange: [0, 2], props: { fiber: true, tinder: true } },
  { base: 'Esparto Grass', variants: ['Common', 'Alfa', 'Needle'], cat: 'grass', sub: 'prairie', biomes: ['scrubland', 'steppe', 'chaparral'], size: 'small', rarity: 3, heightRange: [1, 5], props: { fiber: true, tinder: true } },
  { base: 'Buffalo Grass', variants: ['Common', 'Legacy', 'Prairie', 'Bison'], cat: 'grass', sub: 'prairie', biomes: ['prairie', 'grassland', 'steppe'], size: 'tiny', rarity: 1, heightRange: [0, 4], props: { tinder: true } },
  { base: 'Timothy Grass', variants: ['Common', 'Alpine', 'Mountain'], cat: 'grass', sub: 'prairie', biomes: ['grassland', 'alpine', 'temperate_forest'], size: 'small', rarity: 1, heightRange: [1, 6], props: { tinder: true, seeds: true } },
  { base: 'Fountain Grass', variants: ['Purple', 'Chinese', 'African', 'Crimson'], cat: 'grass', sub: 'prairie', biomes: ['savanna', 'scrubland', 'grassland'], size: 'small', rarity: 2, heightRange: [0, 3], props: { tinder: true, fiber: true } },
];

const REED_TEMPLATES = [
  { base: 'Bulrush', variants: ['Common', 'Hardstem', 'Softstem', 'Giant'], cat: 'reed', sub: 'tall_reed', biomes: ['wetland', 'swamp', 'lake_shore', 'river_bank'], size: 'medium', rarity: 1, heightRange: [0, 2], props: { fiber: true, tinder: true, edible: true, foodLevel: 1 } },
  { base: 'Reed', variants: ['Common', 'Giant', 'Bur', 'Feather'], cat: 'reed', sub: 'tall_reed', biomes: ['wetland', 'swamp', 'lake_shore', 'river_bank'], size: 'medium', rarity: 1, heightRange: [0, 2], props: { fiber: true, tinder: true, fuel: true, fuelDuration: 1 } },
  { base: 'Sedge', variants: ['Common', 'Tussock', 'Fox', 'Star', 'Palm'], cat: 'reed', sub: 'sedge', biomes: ['wetland', 'swamp', 'river_bank', 'lake_shore', 'boreal_forest'], size: 'small', rarity: 1, heightRange: [0, 3], props: { fiber: true, tinder: true } },
  { base: 'Papyrus', variants: ['Egyptian', 'Dwarf', 'Giant', 'Mexican'], cat: 'reed', sub: 'tall_reed', biomes: ['wetland', 'swamp', 'river_bank', 'tropical_rainforest'], size: 'medium', rarity: 4, heightRange: [0, 2], props: { fiber: true, tinder: true, edible: true, foodLevel: 1 } },
  { base: 'Rush', variants: ['Soft', 'Hard', 'Jointed', 'Baltic', 'Compact'], cat: 'reed', sub: 'rush', biomes: ['wetland', 'lake_shore', 'river_bank'], size: 'small', rarity: 2, heightRange: [0, 3], props: { fiber: true, tinder: true } },
  { base: 'Horsetail', variants: ['Field', 'Giant', 'Water', 'Marsh', 'Wood'], cat: 'reed', sub: 'rush', biomes: ['wetland', 'river_bank', 'temperate_forest', 'boreal_forest'], size: 'small', rarity: 2, heightRange: [0, 4], props: { medicinal: true, healLevel: 1, fiber: true } },
];

// -------------------------------------------------------------------------
// MOSS, FERN & LICHEN TEMPLATES
// -------------------------------------------------------------------------

const MOSS_TEMPLATES = [
  { base: 'Sphagnum', variants: ['Common', 'Red', 'Acute', 'Girgensohn', 'Magellan'], cat: 'moss', sub: 'peat', biomes: ['wetland', 'swamp', 'boreal_forest', 'tundra'], size: 'tiny', rarity: 1, heightRange: [0, 5], props: { tinder: true, medicinal: true, healLevel: 1, waterContent: 2 } },
  { base: 'Peat Moss', variants: ['Pale', 'Brown', 'Green', 'Dark'], cat: 'moss', sub: 'peat', biomes: ['wetland', 'swamp', 'boreal_forest'], size: 'tiny', rarity: 2, heightRange: [0, 4], props: { tinder: true, fuel: true, fuelDuration: 2, waterContent: 1 } },
  { base: 'Sheet Moss', variants: ['Flat', 'Feather', 'Broom', 'Hair'], cat: 'moss', sub: 'sheet', biomes: ['temperate_forest', 'boreal_forest', 'temperate_rainforest', 'cloud_forest'], size: 'tiny', rarity: 1, heightRange: [0, 5], props: { tinder: true, waterContent: 1 } },
  { base: 'Cushion Moss', variants: ['White', 'Pincushion', 'Juniper', 'Mountain'], cat: 'moss', sub: 'cushion', biomes: ['alpine', 'tundra', 'boreal_forest', 'temperate_forest'], size: 'tiny', rarity: 2, heightRange: [2, 8], props: { tinder: true, waterContent: 1 } },
  { base: 'Spanish Moss', variants: ['Common', 'Ball', 'Silver'], cat: 'moss', sub: 'hanging', biomes: ['swamp', 'tropical_dry_forest', 'temperate_forest'], size: 'small', rarity: 3, heightRange: [0, 3], props: { tinder: true, fiber: true } },
  { base: 'Club Moss', variants: ['Running', 'Stiff', 'Fir', 'Ground Pine'], cat: 'moss', sub: 'cushion', biomes: ['temperate_forest', 'boreal_forest'], size: 'tiny', rarity: 3, heightRange: [1, 6], props: { tinder: true } },
  { base: 'Rock Moss', variants: ['Gray', 'Black', 'Silver', 'Grimmia'], cat: 'moss', sub: 'cushion', biomes: ['alpine', 'tundra', 'cave', 'volcanic'], size: 'tiny', rarity: 2, heightRange: [3, 9], props: { tinder: true } },
  { base: 'Bog Moss', variants: ['Floating', 'Swamp', 'Fen', 'Quaking'], cat: 'moss', sub: 'peat', biomes: ['wetland', 'swamp', 'boreal_forest'], size: 'tiny', rarity: 2, heightRange: [0, 3], props: { tinder: true, waterContent: 2 } },
];

const FERN_TEMPLATES = [
  { base: 'Bracken', variants: ['Common', 'Western', 'Eastern', 'Northern'], cat: 'fern', sub: 'woodland', biomes: ['temperate_forest', 'boreal_forest', 'scrubland'], size: 'medium', rarity: 1, heightRange: [0, 5], props: { poisonous: true, poisonLevel: 1, tinder: true } },
  { base: 'Maidenhair Fern', variants: ['Northern', 'Southern', 'Western', 'Himalayan', 'Giant'], cat: 'fern', sub: 'woodland', biomes: ['temperate_forest', 'temperate_rainforest', 'cave'], size: 'small', rarity: 4, heightRange: [1, 5], props: { medicinal: true, healLevel: 1 } },
  { base: 'Ostrich Fern', variants: ['Common', 'Giant', 'Dwarf'], cat: 'fern', sub: 'woodland', biomes: ['temperate_forest', 'wetland', 'river_bank'], size: 'medium', rarity: 3, heightRange: [0, 4], props: { edible: true, foodLevel: 2 } },
  { base: 'Fiddlehead Fern', variants: ['Cinnamon', 'Royal', 'Lady', 'Japanese'], cat: 'fern', sub: 'woodland', biomes: ['temperate_forest', 'wetland', 'boreal_forest'], size: 'small', rarity: 3, heightRange: [0, 4], props: { edible: true, foodLevel: 2 } },
  { base: 'Sword Fern', variants: ['Western', 'Giant', 'Christmas', 'Holly'], cat: 'fern', sub: 'woodland', biomes: ['temperate_rainforest', 'temperate_forest', 'cloud_forest'], size: 'medium', rarity: 2, heightRange: [0, 4], props: { fiber: true } },
  { base: 'Tree Fern', variants: ['Silver', 'Black', 'Rough', 'Slender', 'King'], cat: 'fern', sub: 'tree_fern', biomes: ['tropical_rainforest', 'cloud_forest', 'temperate_rainforest'], size: 'large', rarity: 4, heightRange: [0, 4], props: { fiber: true, shade: true, wood: true, woodHardness: 1 } },
  { base: 'Staghorn Fern', variants: ['Common', 'Giant', 'Ridley', 'Elkhorn'], cat: 'fern', sub: 'tropical_fern', biomes: ['tropical_rainforest', 'cloud_forest'], size: 'medium', rarity: 5, heightRange: [0, 3], props: {} },
  { base: 'Bird Nest Fern', variants: ['Common', 'Crispy', 'Giant', 'Japanese'], cat: 'fern', sub: 'tropical_fern', biomes: ['tropical_rainforest', 'cloud_forest'], size: 'small', rarity: 4, heightRange: [0, 3], props: {} },
  { base: 'Cinnamon Fern', variants: ['Common', 'Royal', 'Interrupted'], cat: 'fern', sub: 'woodland', biomes: ['wetland', 'swamp', 'temperate_forest'], size: 'medium', rarity: 3, heightRange: [0, 4], props: { fiber: true, tinder: true } },
  { base: 'Water Fern', variants: ['Mosquito', 'Floating', 'Fairy', 'Duckweed'], cat: 'fern', sub: 'aquatic_fern', biomes: ['wetland', 'lake_shore', 'river_bank'], size: 'tiny', rarity: 3, heightRange: [0, 2], props: {} },
];

const LICHEN_TEMPLATES = [
  { base: 'Reindeer Lichen', variants: ['Gray', 'Green', 'Star', 'Rangiferina'], cat: 'lichen', sub: 'fruticose', biomes: ['tundra', 'boreal_forest', 'alpine', 'arctic'], size: 'tiny', rarity: 2, heightRange: [4, 10], props: { edible: true, foodLevel: 1, tinder: true } },
  { base: 'Beard Lichen', variants: ['Old Man', 'Witches Hair', 'Methuselah', 'Horsehair'], cat: 'lichen', sub: 'fruticose', biomes: ['boreal_forest', 'temperate_rainforest', 'cloud_forest', 'temperate_forest'], size: 'tiny', rarity: 3, heightRange: [1, 7], props: { tinder: true, medicinal: true, healLevel: 1, dye: true, dyeColor: 'yellow' } },
  { base: 'Map Lichen', variants: ['Arctic', 'Alpine', 'Rock', 'Yellow'], cat: 'lichen', sub: 'crustose', biomes: ['alpine', 'tundra', 'arctic'], size: 'tiny', rarity: 3, heightRange: [5, 10], props: { dye: true, dyeColor: 'yellow' } },
  { base: 'Shield Lichen', variants: ['Common', 'Green', 'Hammered', 'Powdered'], cat: 'lichen', sub: 'foliose', biomes: ['temperate_forest', 'boreal_forest', 'alpine'], size: 'tiny', rarity: 2, heightRange: [1, 7], props: { dye: true, dyeColor: 'brown' } },
  { base: 'Lung Lichen', variants: ['Tree', 'Dog', 'Smooth', 'Antler'], cat: 'lichen', sub: 'foliose', biomes: ['temperate_rainforest', 'boreal_forest', 'temperate_forest'], size: 'tiny', rarity: 4, heightRange: [1, 5], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1 } },
  { base: 'Rock Tripe', variants: ['Common', 'Smooth', 'Blistered', 'Frosted'], cat: 'lichen', sub: 'foliose', biomes: ['alpine', 'tundra', 'arctic', 'boreal_forest'], size: 'tiny', rarity: 3, heightRange: [4, 10], props: { edible: true, foodLevel: 1 } },
  { base: 'Cup Lichen', variants: ['Pixie Cup', 'Trumpet', 'Red Cap', 'British Soldiers'], cat: 'lichen', sub: 'fruticose', biomes: ['boreal_forest', 'temperate_forest', 'tundra'], size: 'tiny', rarity: 3, heightRange: [1, 6], props: { dye: true, dyeColor: 'red' } },
  { base: 'Sunburst Lichen', variants: ['Common', 'Orange', 'Maritime', 'Elegant'], cat: 'lichen', sub: 'crustose', biomes: ['ocean_coast', 'alpine', 'scrubland'], size: 'tiny', rarity: 2, heightRange: [0, 7], props: { dye: true, dyeColor: 'orange' } },
];

// -------------------------------------------------------------------------
// VINE TEMPLATES
// -------------------------------------------------------------------------

const VINE_TEMPLATES = [
  { base: 'Grape', variants: ['Wild', 'Fox', 'Muscadine', 'Frost', 'Riverbank', 'Canyon'], cat: 'vine', sub: 'fruiting', biomes: ['temperate_forest', 'river_bank', 'scrubland'], size: 'medium', rarity: 3, heightRange: [0, 4], props: { fruit: true, fruitSeason: 'autumn', edible: true, foodLevel: 2, fiber: true, dye: true, dyeColor: 'purple' } },
  { base: 'Ivy', variants: ['English', 'Boston', 'Algerian', 'Persian', 'Japanese'], cat: 'vine', sub: 'climbing', biomes: ['temperate_forest', 'temperate_rainforest', 'scrubland'], size: 'medium', rarity: 1, heightRange: [0, 5], props: { poisonous: true, poisonLevel: 2 } },
  { base: 'Kudzu', variants: ['Japanese', 'Tropical', 'Chinese'], cat: 'vine', sub: 'climbing', biomes: ['temperate_forest', 'tropical_dry_forest', 'grassland'], size: 'large', rarity: 2, heightRange: [0, 3], props: { edible: true, foodLevel: 1, fiber: true } },
  { base: 'Morning Glory', variants: ['Common', 'Beach', 'Japanese', 'Moonflower', 'Cardinal'], cat: 'vine', sub: 'ornamental', biomes: ['grassland', 'scrubland', 'temperate_forest', 'tropical_dry_forest'], size: 'small', rarity: 3, heightRange: [0, 4], props: { poisonous: true, poisonLevel: 2, seeds: true } },
  { base: 'Passion Fruit Vine', variants: ['Purple', 'Yellow', 'Giant', 'Sweet', 'Wild'], cat: 'vine', sub: 'fruiting', biomes: ['tropical_rainforest', 'tropical_dry_forest', 'cloud_forest'], size: 'medium', rarity: 4, heightRange: [0, 3], props: { fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 2, medicinal: true, healLevel: 1 } },
  { base: 'Kiwi Vine', variants: ['Common', 'Hardy', 'Arctic', 'Silver'], cat: 'vine', sub: 'fruiting', biomes: ['temperate_forest', 'cloud_forest'], size: 'medium', rarity: 4, heightRange: [1, 4], props: { fruit: true, fruitSeason: 'autumn', edible: true, foodLevel: 2, fiber: true } },
  { base: 'Liana', variants: ['Monkey Ladder', 'Strangler', 'Twisted', 'Giant', 'Snake', 'Water'], cat: 'vine', sub: 'jungle', biomes: ['tropical_rainforest', 'cloud_forest', 'mangrove'], size: 'large', rarity: 2, heightRange: [0, 2], props: { fiber: true, wood: true, woodHardness: 2, waterContent: 1 } },
  { base: 'Rattan', variants: ['Common', 'Large', 'Small', 'Climbing', 'Thorny'], cat: 'vine', sub: 'jungle', biomes: ['tropical_rainforest', 'tropical_dry_forest'], size: 'large', rarity: 3, heightRange: [0, 2], props: { fiber: true, wood: true, woodHardness: 2, thorns: true, thornDamage: 1 } },
  { base: 'Virginia Creeper', variants: ['Common', 'False', 'Woodbine'], cat: 'vine', sub: 'climbing', biomes: ['temperate_forest', 'river_bank', 'grassland'], size: 'medium', rarity: 2, heightRange: [0, 4], props: { poisonous: true, poisonLevel: 1, dye: true, dyeColor: 'red' } },
  { base: 'Honeysuckle', variants: ['Japanese', 'Coral', 'Trumpet', 'Amur', 'Wild'], cat: 'vine', sub: 'climbing', biomes: ['temperate_forest', 'scrubland', 'river_bank'], size: 'small', rarity: 2, heightRange: [0, 4], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1 } },
  { base: 'Wisteria', variants: ['Chinese', 'Japanese', 'American', 'Silky'], cat: 'vine', sub: 'ornamental', biomes: ['temperate_forest', 'tropical_dry_forest'], size: 'medium', rarity: 4, heightRange: [0, 3], props: { poisonous: true, poisonLevel: 2 } },
  { base: 'Clematis', variants: ['Virgin Bower', 'Leather Flower', 'Old Man Beard', 'Sweet Autumn'], cat: 'vine', sub: 'climbing', biomes: ['temperate_forest', 'scrubland'], size: 'small', rarity: 3, heightRange: [1, 5], props: { poisonous: true, poisonLevel: 1, fiber: true } },
];

// -------------------------------------------------------------------------
// CACTUS & SUCCULENT TEMPLATES
// -------------------------------------------------------------------------

const CACTUS_TEMPLATES = [
  { base: 'Prickly Pear', variants: ['Eastern', 'Western', 'Purple', 'Engelmann', 'Coastal', 'Beavertail'], cat: 'cactus', sub: 'prickly_pear', biomes: ['desert', 'scrubland', 'chaparral'], size: 'medium', rarity: 2, heightRange: [0, 4], props: { thorns: true, thornDamage: 2, fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 2, waterContent: 2 } },
  { base: 'Saguaro', variants: ['Common', 'Giant', 'Crested', 'Branching'], cat: 'cactus', sub: 'columnar', biomes: ['desert'], size: 'huge', rarity: 4, heightRange: [0, 3], props: { thorns: true, thornDamage: 2, fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 2, waterContent: 3, wood: true, woodHardness: 1 } },
  { base: 'Barrel Cactus', variants: ['Fishhook', 'Golden', 'Compass', 'California', 'Coville'], cat: 'cactus', sub: 'barrel', biomes: ['desert', 'scrubland'], size: 'medium', rarity: 3, heightRange: [0, 3], props: { thorns: true, thornDamage: 2, waterContent: 3, edible: true, foodLevel: 1 } },
  { base: 'Agave', variants: ['Blue', 'Century', 'Desert', 'Foxtail', 'Parry', 'Queen Victoria'], cat: 'cactus', sub: 'succulent', biomes: ['desert', 'scrubland', 'chaparral'], size: 'medium', rarity: 3, heightRange: [0, 4], props: { edible: true, foodLevel: 2, fiber: true, waterContent: 1, thorns: true, thornDamage: 1 } },
  { base: 'Cholla', variants: ['Jumping', 'Teddy Bear', 'Chain Fruit', 'Staghorn', 'Pencil'], cat: 'cactus', sub: 'columnar', biomes: ['desert', 'scrubland'], size: 'medium', rarity: 3, heightRange: [0, 3], props: { thorns: true, thornDamage: 3, fuel: true, fuelDuration: 2, wood: true, woodHardness: 1 } },
  { base: 'Hedgehog Cactus', variants: ['Scarlet', 'Strawberry', 'Engelmann', 'Purple Torch'], cat: 'cactus', sub: 'barrel', biomes: ['desert', 'scrubland'], size: 'small', rarity: 3, heightRange: [0, 4], props: { thorns: true, thornDamage: 2, fruit: true, fruitSeason: 'spring', edible: true, foodLevel: 1, waterContent: 1 } },
  { base: 'Organ Pipe Cactus', variants: ['Common', 'Senita', 'Stenocereus'], cat: 'cactus', sub: 'columnar', biomes: ['desert'], size: 'large', rarity: 5, heightRange: [0, 2], props: { thorns: true, thornDamage: 2, fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 2, waterContent: 2 } },
  { base: 'Aloe Succulent', variants: ['Spiral', 'Fan', 'Tiger', 'Lace', 'Climbing'], cat: 'cactus', sub: 'succulent', biomes: ['desert', 'scrubland', 'savanna'], size: 'small', rarity: 3, heightRange: [0, 3], props: { medicinal: true, healLevel: 2, waterContent: 2, latex: true } },
  { base: 'Jade Plant', variants: ['Common', 'Giant', 'Silver', 'Hobbit'], cat: 'cactus', sub: 'succulent', biomes: ['scrubland', 'desert'], size: 'small', rarity: 4, heightRange: [0, 3], props: { waterContent: 1 } },
  { base: 'Stonecrop', variants: ['Biting', 'White', 'Reflexed', 'Mossy', 'Thick-leaved'], cat: 'cactus', sub: 'succulent', biomes: ['alpine', 'scrubland', 'desert', 'chaparral'], size: 'tiny', rarity: 2, heightRange: [1, 7], props: { edible: true, foodLevel: 1, waterContent: 1 } },
  { base: 'Peyote', variants: ['Common', 'Star', 'Desert'], cat: 'cactus', sub: 'barrel', biomes: ['desert'], size: 'tiny', rarity: 7, heightRange: [0, 3], props: { poisonous: true, poisonLevel: 3, medicinal: true, healLevel: 2 } },
  { base: 'Night Blooming Cereus', variants: ['Queen of Night', 'Desert', 'Peruvian'], cat: 'cactus', sub: 'columnar', biomes: ['desert', 'scrubland'], size: 'medium', rarity: 6, heightRange: [0, 3], props: { thorns: true, thornDamage: 1, fruit: true, fruitSeason: 'summer', edible: true, foodLevel: 1, waterContent: 1, medicinal: true, healLevel: 1 } },
];

// -------------------------------------------------------------------------
// AQUATIC PLANT TEMPLATES
// -------------------------------------------------------------------------

const AQUATIC_TEMPLATES = [
  { base: 'Water Lily', variants: ['White', 'Yellow', 'Blue', 'Giant', 'Fragrant', 'Pygmy'], cat: 'aquatic_plant', sub: 'floating', biomes: ['wetland', 'lake_shore', 'river_bank'], size: 'small', rarity: 3, heightRange: [0, 2], props: { edible: true, foodLevel: 1, seeds: true, medicinal: true, healLevel: 1 } },
  { base: 'Duckweed', variants: ['Common', 'Giant', 'Star', 'Spirodela'], cat: 'aquatic_plant', sub: 'floating', biomes: ['wetland', 'lake_shore', 'swamp', 'river_bank'], size: 'tiny', rarity: 1, heightRange: [0, 2], props: { edible: true, foodLevel: 1 } },
  { base: 'Seaweed', variants: ['Kelp', 'Bladderwrack', 'Irish Moss', 'Dulse', 'Nori', 'Wakame', 'Sea Lettuce'], cat: 'aquatic_plant', sub: 'seaweed', biomes: ['ocean_coast', 'coral_reef', 'deep_ocean'], size: 'medium', rarity: 2, heightRange: [0, 1], props: { edible: true, foodLevel: 2, fiber: true, medicinal: true, healLevel: 1, waterContent: 1 } },
  { base: 'Kelp', variants: ['Giant', 'Bull', 'Sugar', 'Feather Boa', 'Sea Palm'], cat: 'aquatic_plant', sub: 'seaweed', biomes: ['ocean_coast', 'deep_ocean', 'coral_reef'], size: 'large', rarity: 2, heightRange: [0, 1], props: { edible: true, foodLevel: 2, fiber: true } },
  { base: 'Water Hyacinth', variants: ['Common', 'Anchored', 'Giant', 'Blue'], cat: 'aquatic_plant', sub: 'floating', biomes: ['wetland', 'river_bank', 'lake_shore', 'tropical_rainforest'], size: 'small', rarity: 2, heightRange: [0, 2], props: { fiber: true, waterContent: 2 } },
  { base: 'Pondweed', variants: ['Curly', 'Floating', 'Broadleaf', 'Horned'], cat: 'aquatic_plant', sub: 'submerged', biomes: ['wetland', 'lake_shore', 'river_bank'], size: 'small', rarity: 2, heightRange: [0, 2], props: {} },
  { base: 'Water Chestnut', variants: ['Chinese', 'European', 'Horn'], cat: 'aquatic_plant', sub: 'emergent', biomes: ['wetland', 'lake_shore', 'river_bank'], size: 'small', rarity: 4, heightRange: [0, 2], props: { edible: true, foodLevel: 3, seeds: true } },
  { base: 'Water Shield', variants: ['Common', 'Purple', 'Fanwort'], cat: 'aquatic_plant', sub: 'floating', biomes: ['wetland', 'lake_shore'], size: 'tiny', rarity: 4, heightRange: [0, 2], props: { edible: true, foodLevel: 1 } },
  { base: 'Eelgrass', variants: ['Common', 'Dwarf', 'Wide-leaf', 'Japanese'], cat: 'aquatic_plant', sub: 'submerged', biomes: ['ocean_coast', 'coral_reef'], size: 'small', rarity: 3, heightRange: [0, 1], props: { fiber: true } },
  { base: 'Sargassum', variants: ['Common', 'Gulf', 'Fluitans', 'Japanese'], cat: 'aquatic_plant', sub: 'floating', biomes: ['ocean_coast', 'deep_ocean'], size: 'medium', rarity: 3, heightRange: [0, 1], props: { fiber: true, edible: true, foodLevel: 1 } },
  { base: 'Water Cress', variants: ['Swamp', 'Lake', 'Yellow', 'Nasturtium'], cat: 'aquatic_plant', sub: 'emergent', biomes: ['river_bank', 'wetland', 'lake_shore'], size: 'tiny', rarity: 3, heightRange: [0, 2], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1, waterContent: 2 } },
  { base: 'Arrowhead Plant', variants: ['Common', 'Broadleaf', 'Grass-leaved', 'Delta'], cat: 'aquatic_plant', sub: 'emergent', biomes: ['wetland', 'river_bank', 'lake_shore', 'swamp'], size: 'small', rarity: 3, heightRange: [0, 2], props: { edible: true, foodLevel: 2, seeds: true } },
];

const ALGAE_TEMPLATES = [
  { base: 'Spirulina', variants: ['Common', 'Hawaiian', 'African', 'Wild'], cat: 'algae', sub: 'freshwater_algae', biomes: ['wetland', 'lake_shore'], size: 'tiny', rarity: 4, heightRange: [0, 2], props: { edible: true, foodLevel: 2, medicinal: true, healLevel: 1 } },
  { base: 'Chlorella', variants: ['Common', 'Lake', 'Pyrenoidosa'], cat: 'algae', sub: 'freshwater_algae', biomes: ['wetland', 'lake_shore', 'river_bank'], size: 'tiny', rarity: 4, heightRange: [0, 2], props: { edible: true, foodLevel: 2, medicinal: true, healLevel: 1 } },
  { base: 'Pond Algae', variants: ['Green', 'Blue-green', 'Brown', 'Red', 'Hair'], cat: 'algae', sub: 'pond_scum', biomes: ['wetland', 'lake_shore', 'swamp', 'river_bank'], size: 'tiny', rarity: 1, heightRange: [0, 2], props: { poisonous: true, poisonLevel: 1 } },
  { base: 'Sea Algae', variants: ['Coralline', 'Calcareous', 'Green', 'Brown', 'Red', 'Golden'], cat: 'algae', sub: 'marine_algae', biomes: ['ocean_coast', 'coral_reef', 'deep_ocean'], size: 'tiny', rarity: 2, heightRange: [0, 1], props: { edible: true, foodLevel: 1 } },
];

// -------------------------------------------------------------------------
// FUNGUS TEMPLATES
// -------------------------------------------------------------------------

const FUNGUS_TEMPLATES = [
  // Edible mushrooms
  { base: 'Chanterelle', variants: ['Golden', 'Cinnabar', 'White', 'Black Trumpet', 'Pacific', 'Funnel', 'Smooth'], sub: 'edible_mushroom', biomes: ['temperate_forest', 'boreal_forest', 'temperate_rainforest'], size: 'small', rarity: 4, heightRange: [1, 5], props: { edible: true, foodLevel: 3 } },
  { base: 'Morel', variants: ['Black', 'Yellow', 'Half-Free', 'Giant', 'Blonde', 'Fire'], sub: 'edible_mushroom', biomes: ['temperate_forest', 'boreal_forest', 'river_bank'], size: 'small', rarity: 5, heightRange: [1, 5], props: { edible: true, foodLevel: 3 } },
  { base: 'Porcini', variants: ['King', 'Summer', 'Pine', 'Birch', 'Dark'], sub: 'edible_mushroom', biomes: ['temperate_forest', 'boreal_forest', 'alpine'], size: 'medium', rarity: 5, heightRange: [1, 6], props: { edible: true, foodLevel: 3 } },
  { base: 'Oyster Mushroom', variants: ['Pearl', 'Blue', 'Pink', 'Golden', 'King', 'Elm', 'Aspen'], sub: 'edible_mushroom', biomes: ['temperate_forest', 'boreal_forest', 'temperate_rainforest', 'tropical_rainforest'], size: 'small', rarity: 3, heightRange: [0, 5], props: { edible: true, foodLevel: 2 } },
  { base: 'Shiitake', variants: ['Wild', 'Forest', 'Mountain', 'Winter'], sub: 'edible_mushroom', biomes: ['temperate_forest', 'bamboo_forest'], size: 'small', rarity: 4, heightRange: [1, 4], props: { edible: true, foodLevel: 3, medicinal: true, healLevel: 1 } },
  { base: 'Matsutake', variants: ['Japanese', 'American', 'Nordic', 'Korean'], sub: 'edible_mushroom', biomes: ['boreal_forest', 'temperate_forest', 'alpine'], size: 'medium', rarity: 8, heightRange: [2, 6], props: { edible: true, foodLevel: 4 } },
  { base: 'Button Mushroom', variants: ['White', 'Brown', 'Cremini', 'Portobello', 'Field'], sub: 'edible_mushroom', biomes: ['grassland', 'temperate_forest', 'prairie'], size: 'small', rarity: 2, heightRange: [0, 4], props: { edible: true, foodLevel: 2 } },
  { base: 'Chicken of the Woods', variants: ['Sulfur Shelf', 'White Pored', 'Pacific'], sub: 'edible_mushroom', biomes: ['temperate_forest', 'temperate_rainforest'], size: 'medium', rarity: 4, heightRange: [1, 4], props: { edible: true, foodLevel: 3, dye: true, dyeColor: 'orange' } },
  { base: 'Hen of the Woods', variants: ['Common', 'Giant', 'Black Staining'], sub: 'edible_mushroom', biomes: ['temperate_forest'], size: 'medium', rarity: 4, heightRange: [1, 4], props: { edible: true, foodLevel: 3, medicinal: true, healLevel: 1 } },
  { base: 'Shaggy Mane', variants: ['Common', 'Magpie', 'Scaly'], sub: 'edible_mushroom', biomes: ['grassland', 'temperate_forest', 'prairie'], size: 'small', rarity: 3, heightRange: [0, 4], props: { edible: true, foodLevel: 2 } },
  { base: 'Hedgehog Mushroom', variants: ['Sweet Tooth', 'Depressed', 'Scaly', 'Terracotta'], sub: 'edible_mushroom', biomes: ['temperate_forest', 'boreal_forest'], size: 'small', rarity: 4, heightRange: [1, 5], props: { edible: true, foodLevel: 2 } },
  { base: 'Boletus', variants: ['Admirable', 'Bitter', 'Red Cap', 'Lurid', 'Bay', 'Chestnut'], sub: 'edible_mushroom', biomes: ['temperate_forest', 'boreal_forest'], size: 'medium', rarity: 3, heightRange: [1, 5], props: { edible: true, foodLevel: 2 } },
  { base: 'Enoki', variants: ['Wild', 'Golden', 'Winter', 'Velvet Foot'], sub: 'edible_mushroom', biomes: ['temperate_forest', 'boreal_forest'], size: 'tiny', rarity: 4, heightRange: [1, 5], props: { edible: true, foodLevel: 2, medicinal: true, healLevel: 1 } },
  { base: 'Russula', variants: ['Green', 'Charcoal', 'Sickener', 'Yellow', 'Shrimp'], sub: 'edible_mushroom', biomes: ['temperate_forest', 'boreal_forest'], size: 'small', rarity: 2, heightRange: [1, 5], props: { edible: true, foodLevel: 1, poisonous: true, poisonLevel: 1 } },
  { base: 'Milk Cap', variants: ['Saffron', 'Indigo', 'Woolly', 'Peppery', 'Coconut'], sub: 'edible_mushroom', biomes: ['temperate_forest', 'boreal_forest'], size: 'small', rarity: 3, heightRange: [1, 5], props: { edible: true, foodLevel: 2, dye: true, dyeColor: 'indigo', latex: true } },
  { base: 'Puffball', variants: ['Giant', 'Common', 'Spiny', 'Pear-shaped', 'Gem-studded'], sub: 'edible_mushroom', biomes: ['grassland', 'temperate_forest', 'prairie'], size: 'medium', rarity: 3, heightRange: [0, 4], props: { edible: true, foodLevel: 2 } },
  { base: 'Wood Ear', variants: ['Common', 'Cloud', 'Silver', 'Judas'], sub: 'edible_mushroom', biomes: ['temperate_forest', 'tropical_rainforest', 'boreal_forest'], size: 'small', rarity: 3, heightRange: [0, 4], props: { edible: true, foodLevel: 1, medicinal: true, healLevel: 1 } },

  // Poisonous mushrooms
  { base: 'Death Cap', variants: ['Common', 'Pale', 'Spring', 'Citrine'], sub: 'poisonous_mushroom', biomes: ['temperate_forest', 'grassland'], size: 'small', rarity: 4, heightRange: [1, 4], props: { poisonous: true, poisonLevel: 5 } },
  { base: 'Destroying Angel', variants: ['Eastern', 'Western', 'European', 'Fool'], sub: 'poisonous_mushroom', biomes: ['temperate_forest', 'boreal_forest'], size: 'small', rarity: 4, heightRange: [1, 5], props: { poisonous: true, poisonLevel: 5 } },
  { base: 'Fly Agaric', variants: ['Red', 'Yellow', 'Brown', 'White', 'Guessowii'], sub: 'poisonous_mushroom', biomes: ['boreal_forest', 'temperate_forest', 'alpine'], size: 'medium', rarity: 3, heightRange: [1, 6], props: { poisonous: true, poisonLevel: 3, medicinal: true, healLevel: 1, dye: true, dyeColor: 'red' } },
  { base: 'Panther Cap', variants: ['Common', 'Gray', 'Brown', 'Eastern'], sub: 'poisonous_mushroom', biomes: ['temperate_forest', 'boreal_forest'], size: 'small', rarity: 4, heightRange: [1, 5], props: { poisonous: true, poisonLevel: 4 } },
  { base: 'Jack O Lantern', variants: ['Eastern', 'Western', 'European'], sub: 'poisonous_mushroom', biomes: ['temperate_forest'], size: 'medium', rarity: 4, heightRange: [1, 4], props: { poisonous: true, poisonLevel: 3, dye: true, dyeColor: 'orange' } },
  { base: 'False Morel', variants: ['Common', 'Conifer', 'Hooded', 'Carolina'], sub: 'poisonous_mushroom', biomes: ['temperate_forest', 'boreal_forest'], size: 'small', rarity: 4, heightRange: [1, 5], props: { poisonous: true, poisonLevel: 4 } },
  { base: 'Deadly Webcap', variants: ['Fool', 'Splendid', 'Orellanus'], sub: 'poisonous_mushroom', biomes: ['temperate_forest', 'boreal_forest'], size: 'small', rarity: 5, heightRange: [1, 5], props: { poisonous: true, poisonLevel: 5 } },
  { base: 'Poison Pie', variants: ['Common', 'Ringed', 'Mealy'], sub: 'poisonous_mushroom', biomes: ['temperate_forest', 'grassland'], size: 'small', rarity: 3, heightRange: [0, 4], props: { poisonous: true, poisonLevel: 2 } },
  { base: 'Stinkhorn', variants: ['Common', 'Dog', 'Devils Finger', 'Lattice', 'Elegant'], sub: 'poisonous_mushroom', biomes: ['temperate_forest', 'tropical_rainforest'], size: 'small', rarity: 3, heightRange: [0, 4], props: { poisonous: true, poisonLevel: 1 } },
  { base: 'Satan Bolete', variants: ['Common', 'Lilac', 'Purple'], sub: 'poisonous_mushroom', biomes: ['temperate_forest'], size: 'medium', rarity: 5, heightRange: [1, 4], props: { poisonous: true, poisonLevel: 3 } },

  // Medicinal fungi
  { base: 'Reishi', variants: ['Red', 'Black', 'Purple', 'Yellow', 'White', 'Blue'], sub: 'medicinal_fungus', biomes: ['temperate_forest', 'tropical_rainforest', 'boreal_forest'], size: 'small', rarity: 5, heightRange: [1, 4], props: { medicinal: true, healLevel: 3 } },
  { base: 'Turkey Tail', variants: ['Common', 'False', 'Violet', 'Hairy'], sub: 'medicinal_fungus', biomes: ['temperate_forest', 'boreal_forest', 'temperate_rainforest'], size: 'tiny', rarity: 2, heightRange: [0, 5], props: { medicinal: true, healLevel: 2 } },
  { base: 'Chaga', variants: ['Birch', 'Alder', 'Common', 'Siberian'], sub: 'medicinal_fungus', biomes: ['boreal_forest', 'temperate_forest', 'tundra'], size: 'medium', rarity: 5, heightRange: [2, 7], props: { medicinal: true, healLevel: 3, tinder: true } },
  { base: 'Lions Mane', variants: ['Common', 'Bear Tooth', 'Coral Tooth', 'Comb Tooth'], sub: 'medicinal_fungus', biomes: ['temperate_forest', 'boreal_forest'], size: 'medium', rarity: 5, heightRange: [1, 5], props: { edible: true, foodLevel: 2, medicinal: true, healLevel: 3 } },
  { base: 'Cordyceps', variants: ['Militaris', 'Sinensis', 'Ophioglossoides', 'Capitata'], sub: 'medicinal_fungus', biomes: ['alpine', 'boreal_forest', 'cloud_forest', 'tropical_rainforest'], size: 'tiny', rarity: 8, heightRange: [2, 8], props: { medicinal: true, healLevel: 3 } },
  { base: 'Birch Polypore', variants: ['Common', 'Red-belted', 'Artists', 'Tinder'], sub: 'medicinal_fungus', biomes: ['boreal_forest', 'temperate_forest'], size: 'small', rarity: 3, heightRange: [1, 5], props: { medicinal: true, healLevel: 2, tinder: true } },
  { base: 'Maitake', variants: ['Common', 'White', 'Black', 'Ram Head'], sub: 'medicinal_fungus', biomes: ['temperate_forest'], size: 'medium', rarity: 5, heightRange: [1, 4], props: { edible: true, foodLevel: 3, medicinal: true, healLevel: 2 } },

  // Molds
  { base: 'Bread Mold', variants: ['Black', 'White', 'Green', 'Pin'], sub: 'mold', biomes: ['cave', 'temperate_forest', 'wetland', 'swamp'], size: 'tiny', rarity: 1, heightRange: [0, 3], props: { poisonous: true, poisonLevel: 1, medicinal: true, healLevel: 1 } },
  { base: 'Slime Mold', variants: ['Scrambled Egg', 'Chocolate Tube', 'Wolf Milk', 'Carnival Candy', 'Dog Vomit'], sub: 'mold', biomes: ['temperate_forest', 'tropical_rainforest', 'swamp', 'cave'], size: 'tiny', rarity: 3, heightRange: [0, 4], props: {} },

  // Bracket fungi
  { base: 'Shelf Fungus', variants: ['Red Belt', 'Dryads Saddle', 'Beefsteak', 'Hoof', 'Lacquered'], sub: 'bracket', biomes: ['temperate_forest', 'boreal_forest', 'temperate_rainforest'], size: 'small', rarity: 2, heightRange: [0, 5], props: { tinder: true } },
  { base: 'Conk', variants: ['Artists', 'Hemlock', 'Red Ring', 'Fomitopsis'], sub: 'bracket', biomes: ['temperate_forest', 'boreal_forest'], size: 'small', rarity: 3, heightRange: [0, 5], props: { tinder: true, fuel: true, fuelDuration: 1 } },

  // Truffles
  { base: 'Truffle', variants: ['Black', 'White', 'Burgundy', 'Summer', 'Oregon', 'Desert', 'Pecan'], sub: 'truffle', biomes: ['temperate_forest', 'grassland'], size: 'tiny', rarity: 9, heightRange: [1, 5], props: { edible: true, foodLevel: 4 } },

  // Bioluminescent
  { base: 'Ghost Mushroom', variants: ['Common', 'Jack O Lantern', 'Foxfire', 'Eternal Light'], sub: 'bioluminescent', biomes: ['temperate_forest', 'tropical_rainforest', 'cave'], size: 'small', rarity: 6, heightRange: [0, 4], props: { poisonous: true, poisonLevel: 2 } },
  { base: 'Glowing Mycena', variants: ['Green', 'Blue', 'Orange', 'Violet', 'Chlorophos'], sub: 'bioluminescent', biomes: ['tropical_rainforest', 'temperate_forest', 'cave', 'cloud_forest'], size: 'tiny', rarity: 7, heightRange: [0, 4], props: {} },
  { base: 'Bitter Oyster', variants: ['Luminescent', 'Cave', 'Forest'], sub: 'bioluminescent', biomes: ['temperate_forest', 'cave'], size: 'tiny', rarity: 6, heightRange: [0, 4], props: { poisonous: true, poisonLevel: 1 } },
];

// ============================================================================
// Generation Logic
// ============================================================================

function makeId(category, base, variant) {
  const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  return `${clean(category)}_${clean(base)}_${clean(variant)}`;
}

function makeName(variant, base) {
  return `${variant} ${base}`;
}

function generateFromTemplates(templates, categoryOverride, rng, results) {
  for (const tpl of templates) {
    const cat = categoryOverride || tpl.cat || categoryOverride;
    const sub = tpl.sub;

    for (const variant of tpl.variants) {
      const id = makeId(cat, tpl.base, variant);
      const name = makeName(variant, tpl.base);
      const props = { ...defaultProps(), ...tpl.props };

      // Determine place properties
      let isPlace = tpl.isPlace || false;
      let placeType = tpl.placeType || null;
      let climbDifficulty = 0;

      if (cat === 'tree') {
        isPlace = true;
        placeType = 'climbable_tree';
        climbDifficulty = rng.nextInt(1, 4);
        if (tpl.size === 'huge') climbDifficulty = Math.min(5, climbDifficulty + 1);
        if (sub === 'tropical') climbDifficulty = Math.min(5, climbDifficulty + 1);
      }

      // Add seasonal variation for deciduous trees and many herbs/flowers
      const seasonal = (sub === 'deciduous') || cat === 'flower' ||
        (cat === 'herb' && rng.chance(0.6)) ||
        (props.fruit && props.fruitSeason !== 'all' && props.fruitSeason !== 'none');

      const plant = {
        id,
        name,
        category: cat,
        subcategory: sub,
        biomes: [...tpl.biomes],
        rarity: tpl.rarity,
        size: tpl.size,
        heightRange: [...tpl.heightRange],
        properties: props,
        isPlace,
        placeType,
        climbDifficulty,
        description: generateDescription(name, cat, sub, props, tpl.biomes, tpl.size, rng),
        seasonal,
      };

      results.set(id, plant);
    }
  }
}

function generateDescription(name, category, subcategory, props, biomes, size, rng) {
  const sizeDesc = { tiny: 'a tiny', small: 'a small', medium: 'a medium-sized', large: 'a large', huge: 'a massive' };
  const catDesc = {
    tree: 'tree', shrub: 'shrub', herb: 'herb', grass: 'grass', moss: 'moss',
    fern: 'fern', vine: 'vine', cactus: 'cactus', aquatic_plant: 'aquatic plant',
    fungus: 'fungus', flower: 'flowering plant', reed: 'reed', algae: 'algae', lichen: 'lichen',
  };

  let desc = `${name} is ${sizeDesc[size] || 'a'} ${catDesc[category] || category}`;

  const traits = [];
  if (props.edible && !props.poisonous) traits.push('edible');
  if (props.poisonous) traits.push('poisonous');
  if (props.medicinal) traits.push('has medicinal properties');
  if (props.wood) traits.push('provides wood');
  if (props.fiber) traits.push('yields useful fiber');
  if (props.tinder) traits.push('useful as tinder');
  if (props.fruit) traits.push('bears fruit');
  if (props.thorns) traits.push('covered in thorns');
  if (props.waterContent >= 2) traits.push('rich in water');
  if (props.resin) traits.push('produces resin');
  if (props.oil) traits.push('contains aromatic oils');

  if (traits.length > 0) {
    const shuffled = [...traits];
    // Pick up to 3 traits for description
    const picked = shuffled.slice(0, Math.min(3, shuffled.length));
    desc += '. It is ' + picked.join(', and ');
  }

  desc += '.';
  return desc;
}

/**
 * Generate extra flavor variants from existing templates to reach 1000+.
 * Uses prefixes to create variants like "Mountain White Oak", "Frost Chanterelle"
 */
function generateFlavorVariants(rng, results, targetCount) {
  // Gather all template groups for re-expansion
  const allTemplateGroups = [
    { templates: TREE_TEMPLATES, cat: 'tree' },
    { templates: SHRUB_TEMPLATES, cat: 'shrub' },
    { templates: HERB_TEMPLATES, cat: null },
    { templates: FLOWER_TEMPLATES, cat: null },
    { templates: GRASS_TEMPLATES, cat: null },
    { templates: REED_TEMPLATES, cat: null },
    { templates: MOSS_TEMPLATES, cat: null },
    { templates: FERN_TEMPLATES, cat: null },
    { templates: LICHEN_TEMPLATES, cat: null },
    { templates: VINE_TEMPLATES, cat: null },
    { templates: CACTUS_TEMPLATES, cat: null },
    { templates: AQUATIC_TEMPLATES, cat: null },
    { templates: ALGAE_TEMPLATES, cat: null },
    { templates: FUNGUS_TEMPLATES, cat: 'fungus' },
  ];

  // Flatten all templates
  const flatTemplates = [];
  for (const group of allTemplateGroups) {
    for (const tpl of group.templates) {
      flatTemplates.push({ tpl, cat: group.cat || tpl.cat });
    }
  }

  let attempts = 0;
  while (results.size < targetCount && attempts < 5000) {
    attempts++;
    const { tpl, cat } = rng.pick(flatTemplates);
    const prefix = rng.pick(FLAVOR_PREFIXES);
    const baseVariant = rng.pick(tpl.variants);
    const flavorName = `${prefix} ${baseVariant} ${tpl.base}`;
    const flavorId = makeId(cat, tpl.base, `${prefix}_${baseVariant}`);

    if (results.has(flavorId)) continue;

    const props = { ...defaultProps(), ...tpl.props };

    // Slightly vary properties for flavor variants
    if (props.edible && rng.chance(0.15)) {
      props.foodLevel = Math.max(0, Math.min(5, props.foodLevel + rng.nextInt(-1, 1)));
    }
    if (props.poisonous && rng.chance(0.15)) {
      props.poisonLevel = Math.max(1, Math.min(5, props.poisonLevel + rng.nextInt(-1, 1)));
    }
    if (props.medicinal && rng.chance(0.1)) {
      props.healLevel = Math.max(0, Math.min(3, props.healLevel + rng.nextInt(-1, 1)));
    }

    // Slightly vary rarity
    let rarity = tpl.rarity + rng.nextInt(-1, 2);
    rarity = Math.max(1, Math.min(10, rarity));

    // Potentially add/shift biomes
    const biomes = [...tpl.biomes];
    if (rng.chance(0.3) && biomes.length < 5) {
      biomes.push(rng.pick(BIOMES));
    }

    // Vary height range slightly
    const hr = [...tpl.heightRange];
    hr[0] = Math.max(0, Math.min(9, hr[0] + rng.nextInt(-1, 1)));
    hr[1] = Math.max(hr[0] + 1, Math.min(10, hr[1] + rng.nextInt(-1, 1)));

    let isPlace = tpl.isPlace || false;
    let placeType = tpl.placeType || null;
    let climbDifficulty = 0;
    if (cat === 'tree') {
      isPlace = true;
      placeType = 'climbable_tree';
      climbDifficulty = rng.nextInt(1, 5);
    }

    const seasonal = (tpl.sub === 'deciduous') || cat === 'flower' ||
      (cat === 'herb' && rng.chance(0.5)) ||
      (props.fruit && props.fruitSeason !== 'all' && props.fruitSeason !== 'none');

    const plant = {
      id: flavorId,
      name: flavorName,
      category: cat,
      subcategory: tpl.sub,
      biomes,
      rarity,
      size: tpl.size,
      heightRange: hr,
      properties: props,
      isPlace,
      placeType,
      climbDifficulty,
      description: generateDescription(flavorName, cat, tpl.sub, props, biomes, tpl.size, rng),
      seasonal,
    };

    results.set(flavorId, plant);
  }
}

// ============================================================================
// Public API
// ============================================================================

/**
 * Generate all plants from templates using a seeded RNG.
 * @param {number} seed - Integer seed for deterministic generation
 * @returns {Map<string, object>} Map of plant id -> plant object
 */
export function generatePlants(seed = 42) {
  const rng = createRng(seed);
  const plants = new Map();

  // Generate base variants from all template groups
  generateFromTemplates(TREE_TEMPLATES, 'tree', rng, plants);
  generateFromTemplates(SHRUB_TEMPLATES, 'shrub', rng, plants);
  generateFromTemplates(HERB_TEMPLATES, null, rng, plants);
  generateFromTemplates(FLOWER_TEMPLATES, null, rng, plants);
  generateFromTemplates(GRASS_TEMPLATES, null, rng, plants);
  generateFromTemplates(REED_TEMPLATES, null, rng, plants);
  generateFromTemplates(MOSS_TEMPLATES, null, rng, plants);
  generateFromTemplates(FERN_TEMPLATES, null, rng, plants);
  generateFromTemplates(LICHEN_TEMPLATES, null, rng, plants);
  generateFromTemplates(VINE_TEMPLATES, null, rng, plants);
  generateFromTemplates(CACTUS_TEMPLATES, null, rng, plants);
  generateFromTemplates(AQUATIC_TEMPLATES, null, rng, plants);
  generateFromTemplates(ALGAE_TEMPLATES, null, rng, plants);
  generateFromTemplates(FUNGUS_TEMPLATES, 'fungus', rng, plants);

  // Generate flavor variants to reach 1000+
  generateFlavorVariants(rng, plants, 1050);

  return plants;
}

/**
 * Filter plants by biome ID.
 * @param {Map<string, object>} plants - The plants map from generatePlants()
 * @param {string} biomeId - Biome identifier to filter by
 * @returns {object[]} Array of plant objects found in the given biome
 */
export function getPlantsForBiome(plants, biomeId) {
  const result = [];
  for (const plant of plants.values()) {
    if (plant.biomes.includes(biomeId)) {
      result.push(plant);
    }
  }
  return result;
}

// Generate default plant set at module load time
export const defaultPlants = generatePlants(42);
