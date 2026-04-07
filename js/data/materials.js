// =============================================================================
// Aftermath - Raw Materials & Crafted Items
// =============================================================================

// Helper to create raw material with defaults
function raw(id, name, category, props, rarity, biomes, gatherMethod, gatherDifficulty, description, stackSize) {
  return { id, name, category, properties: { sharp:false, spark:false, tinder:false, fuel:false, fuelDuration:0, hard:false, hardness:0, flexible:false, waterproof:false, insulating:false, adhesive:false, abrasive:false, magnetic:false, conductive:false, poisonous:false, edible:false, medicinal:false, dyeable:false, floats:false, weight:1.0, ...props }, rarity, biomes, gatherMethod, gatherDifficulty, description, stackSize };
}

// Helper to create crafted item with defaults
function craft(id, name, category, slot, twoHanded, props, description, techTier) {
  return { id, name, category, slot, twoHanded, techTier, properties: { attackLevel:0, defenseLevel:0, warmth:0, sharpness:0, durability:20, toolType:null, containerSize:0, waterContainer:false, waterCapacity:0, lightSource:false, lightRadius:0, cookingTool:false, antidote:false, healAmount:0, weight:0.5, ...props }, description };
}

// ---------------------------------------------------------------------------
// RAW MATERIALS (~160)
// ---------------------------------------------------------------------------
export const RAW_MATERIALS = {
  // ---- STONES & MINERALS ----
  flint:        raw('flint','Flint','stone',{sharp:true,spark:true,hard:true,hardness:7,waterproof:true,weight:0.4},2,['river_delta','alpine_rocky','grassland','temperate_forest'],'hand',1,'Hard sedimentary stone that fractures into razor-sharp edges and produces sparks.',20),
  granite:      raw('granite','Granite','stone',{hard:true,hardness:7,waterproof:true,insulating:true,abrasive:true,weight:1.2},1,['alpine_rocky','grassland','river_delta','temperate_forest'],'hand',1,'Common igneous rock, extremely hard and durable.',10),
  basalt:       raw('basalt','Basalt','stone',{hard:true,hardness:8,waterproof:true,insulating:true,abrasive:true,weight:1.5},2,['alpine_rocky','volcanic','coastal_beach'],'hand',2,'Dense volcanic rock. Heavy but extremely hard.',10),
  limestone:    raw('limestone','Limestone','stone',{hard:true,hardness:4,dyeable:true,weight:1.0},2,['river_delta','coastal_beach','cave_system','grassland'],'hand',1,'Soft sedimentary rock. Can be ground into powder for mortar.',15),
  slate:        raw('slate','Slate','stone',{sharp:true,hard:true,hardness:5,waterproof:true,weight:0.8},2,['alpine_rocky','river_delta','cave_system'],'hand',1,'Flat layered rock that splits into thin, sharp sheets.',15),
  marble:       raw('marble','Marble','stone',{hard:true,hardness:4,insulating:true,dyeable:true,weight:1.3},4,['alpine_rocky','cave_system'],'pickaxe',3,'Beautiful metamorphic rock, polishable.',8),
  sandstone:    raw('sandstone','Sandstone','stone',{hard:true,hardness:3,abrasive:true,weight:0.9},1,['desert_hot','desert_cold','river_delta','savanna'],'hand',1,'Grainy sedimentary rock. Good for grinding.',15),
  obsidian:     raw('obsidian','Obsidian','stone',{sharp:true,hard:true,hardness:6,waterproof:true,weight:0.6},4,['volcanic','alpine_rocky'],'hand',2,'Volcanic glass. Fractures into incredibly sharp edges.',10),
  pumice:       raw('pumice','Pumice','stone',{hard:false,hardness:2,abrasive:true,floats:true,weight:0.3},2,['volcanic','coastal_beach'],'hand',1,'Lightweight volcanic stone that floats. Great abrasive.',20),
  cobblestone:  raw('cobblestone','Cobblestone','stone',{hard:true,hardness:5,weight:0.8},1,['river_delta','grassland','temperate_forest','coastal_beach'],'hand',1,'Rounded river stones. Common building material.',15),
  chalk:        raw('chalk','Chalk','stone',{hardness:1,dyeable:true,weight:0.3},2,['coastal_beach','grassland','cave_system'],'hand',1,'Soft white stone. Useful for marking and as mild abrasive.',25),
  quartz:       raw('quartz','Quartz','mineral',{sharp:true,spark:true,hard:true,hardness:7,weight:0.5},3,['alpine_rocky','cave_system','river_delta'],'hand',2,'Crystalline mineral. Can produce sparks and sharp edges.',15),
  mica:         raw('mica','Mica','mineral',{flexible:true,insulating:true,weight:0.2},3,['alpine_rocky','cave_system'],'hand',1,'Flexible mineral sheets. Transparent and insulating.',20),
  sulfur:       raw('sulfur','Mineral',{fuel:true,fuelDuration:1,poisonous:true,weight:0.3},4,['volcanic','cave_system'],'hand',2,'Yellow mineral. Flammable, with strong odor.',15),
  salt:         raw('salt','Salt','mineral',{edible:true,weight:0.2},2,['coastal_beach','desert_hot','cave_system','shallow_ocean'],'hand',1,'Essential mineral for preservation and seasoning.',30),
  ochre:        raw('ochre','Ochre','mineral',{dyeable:true,weight:0.4},2,['cave_system','river_delta','savanna'],'hand',1,'Iron-rich clay pigment. Red, yellow, or brown.',20),
  magnetite:    raw('magnetite','Magnetite','mineral',{hard:true,hardness:6,magnetic:true,weight:1.0},4,['alpine_rocky','cave_system','volcanic'],'pickaxe',2,'Magnetic iron oxide. Points north when suspended.',10),
  soapstone:    raw('soapstone','Soapstone','stone',{hardness:2,insulating:true,weight:0.8},3,['alpine_rocky','cave_system'],'hand',1,'Very soft stone, easy to carve. Holds heat well.',15),
  shale:        raw('shale','Shale','stone',{sharp:true,hard:true,hardness:3,weight:0.7},2,['river_delta','cave_system','bog'],'hand',1,'Layered sedimentary rock that splits into flat pieces.',15),
  quartzite:    raw('quartzite','Quartzite','stone',{hard:true,hardness:8,abrasive:true,weight:1.1},3,['alpine_rocky','river_delta'],'pickaxe',2,'Extremely hard metamorphic sandstone.',10),
  jade:         raw('jade','Jade','mineral',{hard:true,hardness:7,weight:0.8},7,['alpine_rocky','river_delta'],'pickaxe',3,'Rare green mineral. Beautiful and extremely tough.',5),
  feldspar:     raw('feldspar','Feldspar','mineral',{hard:true,hardness:6,weight:0.7},2,['alpine_rocky','grassland','temperate_forest'],'hand',1,'Common mineral used in ceramics.',15),
  pyrite:       raw('pyrite','Pyrite','mineral',{spark:true,hard:true,hardness:6,weight:0.8},3,['cave_system','alpine_rocky'],'hand',2,"Iron sulfide - fool's gold. Produces excellent sparks.",12),
  hematite:     raw('hematite','Hematite','mineral',{hard:true,hardness:6,dyeable:true,weight:1.2},3,['cave_system','alpine_rocky','volcanic'],'pickaxe',2,'Iron oxide mineral. Rich red pigment source.',10),
  calcite:      raw('calcite','Calcite','mineral',{hardness:3,weight:0.5},2,['cave_system','coastal_beach','limestone'],'hand',1,'Calcium carbonate crystals. Common in caves.',15),
  agate:        raw('agate','Agate','mineral',{hard:true,hardness:7,weight:0.4},5,['river_delta','desert_hot','volcanic'],'hand',2,'Banded chalcedony. Beautiful semiprecious stone.',8),
  turquoise:    raw('turquoise','Turquoise','mineral',{hardness:5,dyeable:true,weight:0.3},7,['desert_hot','alpine_rocky'],'pickaxe',3,'Blue-green mineral. Rare and prized.',5),
  graphite:     raw('graphite','Graphite','mineral',{hardness:1,conductive:true,weight:0.4},4,['cave_system','alpine_rocky'],'hand',1,'Soft carbon mineral. Writes on surfaces, conducts electricity.',15),
  talc:         raw('talc','Talc','mineral',{hardness:1,weight:0.3},2,['alpine_rocky','cave_system'],'hand',1,'Softest mineral. Silky texture, used as lubricant.',20),
  lapis_lazuli: raw('lapis_lazuli','Lapis Lazuli','mineral',{hard:true,hardness:5,dyeable:true,weight:0.5},8,['alpine_rocky','cave_system'],'pickaxe',3,'Deep blue metamorphic stone. Extremely rare pigment.',3),
  saltpeter:    raw('saltpeter','Saltpeter','mineral',{weight:0.3},6,['cave_system','desert_hot'],'dig',3,'Potassium nitrate crystals. Key ingredient for explosives.',10),

  // ---- METAL ORES ----
  iron_ore:     raw('iron_ore','Iron Ore','metal_ore',{hard:true,hardness:5,weight:2.0},3,['alpine_rocky','cave_system','volcanic'],'pickaxe',3,'Reddish-brown ore containing iron.',8),
  copper_ore:   raw('copper_ore','Copper Ore','metal_ore',{hard:true,hardness:4,conductive:true,weight:1.8},3,['alpine_rocky','cave_system','river_delta'],'pickaxe',2,'Greenish ore containing copper.',8),
  tin_ore:      raw('tin_ore','Tin Ore','metal_ore',{hard:true,hardness:3,weight:1.5},4,['alpine_rocky','cave_system','river_delta'],'pickaxe',2,'Dark ore containing tin. Essential for bronze.',8),
  gold_ore:     raw('gold_ore','Gold Ore','metal_ore',{hard:true,hardness:3,conductive:true,weight:3.0},7,['alpine_rocky','cave_system','river_delta'],'pickaxe',4,'Gleaming ore with gold veins. Very rare.',3),
  silver_ore:   raw('silver_ore','Silver Ore','metal_ore',{hard:true,hardness:3,conductive:true,weight:2.5},6,['alpine_rocky','cave_system'],'pickaxe',3,'Ore containing silver. Rare.',4),
  lead_ore:     raw('lead_ore','Lead Ore','metal_ore',{hard:true,hardness:3,poisonous:true,weight:2.5},4,['cave_system','alpine_rocky'],'pickaxe',3,'Heavy ore containing lead. Toxic if ingested.',6),
  zinc_ore:     raw('zinc_ore','Zinc Ore','metal_ore',{hard:true,hardness:4,weight:1.8},5,['cave_system','alpine_rocky'],'pickaxe',3,'Ore containing zinc. Used in alloys.',6),
  coal:         raw('coal','Coal','mineral',{fuel:true,fuelDuration:5,hard:true,hardness:3,weight:0.8},2,['cave_system','alpine_rocky','swamp'],'pickaxe',2,'Combustible sedimentary rock. Excellent fuel.',15),
  nickel_ore:   raw('nickel_ore','Nickel Ore','metal_ore',{hard:true,hardness:5,magnetic:true,weight:2.0},6,['cave_system','volcanic'],'pickaxe',4,'Metallic ore. Used in advanced alloys.',4),
  chromite:     raw('chromite','Chromite','metal_ore',{hard:true,hardness:6,weight:2.2},7,['volcanic','cave_system'],'pickaxe',4,'Chrome-bearing ore. For stainless alloys.',3),
  bauxite:      raw('bauxite','Bauxite','metal_ore',{hardness:3,weight:1.5},5,['tropical_rainforest','savanna'],'pickaxe',3,'Aluminum ore. Lightweight metal source.',6),
  tungsten_ore: raw('tungsten_ore','Tungsten Ore','metal_ore',{hard:true,hardness:9,weight:3.5},9,['cave_system','alpine_rocky'],'pickaxe',5,'Extremely dense and hard ore. Very rare.',2),

  // ---- WOOD ----
  oak_wood:     raw('oak_wood','Oak Wood','wood',{hard:true,hardness:5,fuel:true,fuelDuration:3,weight:1.5},1,['temperate_forest','mediterranean'],'tool',2,'Dense hardwood. Strong and durable.',8),
  pine_wood:    raw('pine_wood','Pine Wood','wood',{fuel:true,fuelDuration:2,weight:1.0},1,['boreal_forest','taiga','alpine_meadow'],'tool',1,'Softwood with resin. Easy to work.',10),
  birch_wood:   raw('birch_wood','Birch Wood','wood',{fuel:true,fuelDuration:2,weight:0.9},1,['boreal_forest','temperate_forest'],'tool',1,'Light wood with papery bark.',10),
  bamboo:       raw('bamboo','Bamboo','wood',{hard:true,hardness:4,flexible:true,fuel:true,fuelDuration:1,weight:0.6},1,['tropical_rainforest','bamboo_forest','cloud_forest'],'tool',1,'Strong, flexible grass-wood. Incredibly versatile.',12),
  willow_wood:  raw('willow_wood','Willow Wood','wood',{flexible:true,fuel:true,fuelDuration:1,medicinal:true,weight:0.7},2,['swamp','marsh','river_delta','lake_shore'],'tool',1,'Flexible wood. Bark has pain-relieving properties.',10),
  driftwood:    raw('driftwood','Driftwood','wood',{fuel:true,fuelDuration:2,waterproof:true,weight:0.8},1,['coastal_beach','river_delta','estuary'],'hand',0,'Seasoned wood from water. Already dried.',12),
  hardwood_branch: raw('hardwood_branch','Hardwood Branch','wood',{hard:true,hardness:4,fuel:true,fuelDuration:2,weight:1.0},1,['temperate_forest','tropical_rainforest','mediterranean'],'hand',0,'A sturdy branch. Useful for many purposes.',10),
  wooden_stick: raw('wooden_stick','Wooden Stick','wood',{fuel:true,fuelDuration:1,weight:0.3},1,['temperate_forest','boreal_forest','savanna','grassland','tropical_rainforest'],'hand',0,'A simple stick. The most basic material.',20),
  yew_wood:     raw('yew_wood','Yew Wood','wood',{hard:true,hardness:5,flexible:true,fuel:true,fuelDuration:2,weight:1.0},3,['temperate_forest','mediterranean'],'tool',2,'Dense, flexible wood. Ideal for bows.',8),
  cedar_wood:   raw('cedar_wood','Cedar Wood','wood',{fuel:true,fuelDuration:3,insulating:true,waterproof:true,weight:0.8},2,['boreal_forest','temperate_forest','alpine_meadow'],'tool',2,'Aromatic wood. Naturally rot-resistant.',8),
  mahogany:     raw('mahogany','Mahogany','wood',{hard:true,hardness:6,fuel:true,fuelDuration:3,weight:1.4},4,['tropical_rainforest','tropical_dry_forest'],'tool',3,'Dense tropical hardwood. Beautiful grain.',6),
  teak:         raw('teak','Teak','wood',{hard:true,hardness:6,fuel:true,fuelDuration:3,waterproof:true,weight:1.3},4,['tropical_rainforest','tropical_dry_forest'],'tool',3,'Extremely durable tropical hardwood. Naturally waterproof.',6),
  ebony:        raw('ebony','Ebony','wood',{hard:true,hardness:8,fuel:true,fuelDuration:2,weight:1.8},7,['tropical_rainforest'],'tool',4,'Extremely dense black hardwood. Sinks in water.',4),
  balsa:        raw('balsa','Balsa Wood','wood',{fuel:true,fuelDuration:1,floats:true,weight:0.2},3,['tropical_rainforest'],'tool',1,'Incredibly lightweight wood. Floats easily.',12),
  ash_wood:     raw('ash_wood','Ash Wood','wood',{hard:true,hardness:5,flexible:true,fuel:true,fuelDuration:2,weight:1.0},2,['temperate_forest'],'tool',2,'Strong, flexible hardwood. Excellent for tool handles.',8),
  elm_wood:     raw('elm_wood','Elm Wood','wood',{hard:true,hardness:4,waterproof:true,fuel:true,fuelDuration:2,weight:1.1},2,['temperate_forest','river_delta'],'tool',2,'Tough, water-resistant wood.',8),

  // ---- FIBER & PLANT ----
  plant_fiber:  raw('plant_fiber','Plant Fiber','fiber',{tinder:true,flexible:true,weight:0.1},1,['grassland','savanna','temperate_forest','tropical_rainforest','swamp','marsh','prairie'],'hand',0,'Stringy plant fibers. Basis for rope and cloth.',30),
  vine:         raw('vine','Vine','fiber',{flexible:true,weight:0.3},1,['tropical_rainforest','swamp','temperate_forest','cloud_forest'],'hand',0,'Natural vine. Strong and flexible binding.',20),
  sinew:        raw('sinew','Sinew','fiber',{flexible:true,weight:0.1},3,['grassland','savanna','tundra'],'tool',1,'Animal tendon. Incredibly strong fiber.',15),
  bark_strip:   raw('bark_strip','Bark Strip','fiber',{tinder:true,flexible:true,fuel:true,fuelDuration:1,weight:0.1},1,['temperate_forest','boreal_forest','tropical_rainforest'],'hand',0,'Strips of tree bark. Multiple uses.',25),
  cotton_fiber: raw('cotton_fiber','Cotton Fiber','fiber',{tinder:true,flexible:true,insulating:true,weight:0.05},3,['savanna','tropical_dry_forest','grassland'],'hand',1,'Soft white fiber. Excellent for cloth.',25),
  reed:         raw('reed','Reed','fiber',{tinder:true,flexible:true,fuel:true,fuelDuration:1,weight:0.2},1,['marsh','swamp','lake_shore','river_delta','wetland'],'hand',0,'Tall aquatic plant stem. Weaving material.',25),
  hemp_fiber:   raw('hemp_fiber','Hemp Fiber','fiber',{flexible:true,weight:0.1},2,['grassland','temperate_forest','prairie'],'tool',1,'Strong plant fiber. Excellent for rope.',25),
  flax_fiber:   raw('flax_fiber','Flax Fiber','fiber',{flexible:true,weight:0.05},3,['grassland','temperate_forest','mediterranean'],'tool',1,'Fine plant fiber. Spins into linen thread.',25),
  spider_silk:  raw('spider_silk','Spider Silk','fiber',{flexible:true,weight:0.02},7,['tropical_rainforest','cave_system','temperate_forest'],'hand',2,'Incredibly strong silk from spiders. Very rare.',10),
  jute:         raw('jute','Jute','fiber',{flexible:true,weight:0.1},2,['tropical_rainforest','tropical_dry_forest','marsh'],'tool',1,'Coarse plant fiber. Good for sacking.',25),
  sisal:        raw('sisal','Sisal','fiber',{flexible:true,hard:true,weight:0.1},2,['savanna','desert_hot','scrubland'],'tool',1,'Strong agave fiber. Makes durable rope.',25),
  kapok:        raw('kapok','Kapok','fiber',{floats:true,insulating:true,tinder:true,weight:0.02},3,['tropical_rainforest'],'hand',1,'Silky seed fiber. Floats and insulates incredibly well.',20),
  nettle_fiber: raw('nettle_fiber','Nettle Fiber','fiber',{flexible:true,weight:0.05},2,['temperate_forest','grassland','wetland'],'hand',1,'Fiber from stinging nettles. Surprisingly strong.',20),
  seagrass:     raw('seagrass','Seagrass','fiber',{flexible:true,weight:0.2},1,['shallow_ocean','coastal_beach','estuary'],'hand',0,'Underwater grass. Useful for weaving.',25),
  raffia:       raw('raffia','Raffia','fiber',{flexible:true,weight:0.1},2,['tropical_rainforest','savanna'],'hand',1,'Palm leaf fiber. Excellent for weaving.',20),
  cork:         raw('cork','Cork','wood',{floats:true,insulating:true,waterproof:true,flexible:true,weight:0.1},3,['mediterranean','temperate_forest'],'tool',1,'Lightweight bark material. Waterproof and insulating.',15),

  // ---- BONE, SHELL, ANIMAL ----
  animal_bone:  raw('animal_bone','Animal Bone','bone',{hard:true,hardness:4,weight:0.3},2,['grassland','savanna','temperate_forest','tundra','steppe'],'hand',0,'Sturdy bone. Tool and weapon material.',15),
  antler:       raw('antler','Antler','bone',{hard:true,hardness:5,weight:0.5},3,['boreal_forest','temperate_forest','tundra','taiga'],'hand',0,'Shed deer antler. Hard and workable.',10),
  animal_teeth: raw('animal_teeth','Animal Teeth','bone',{sharp:true,hard:true,hardness:5,weight:0.1},3,['savanna','grassland','temperate_forest'],'tool',1,'Sharp teeth from predators. Decoration or tools.',15),
  ivory:        raw('ivory','Ivory','bone',{hard:true,hardness:3,weight:0.8},8,['savanna','tropical_dry_forest'],'tool',3,'Dense tusk material. Extremely rare.',3),
  clam_shell:   raw('clam_shell','Clam Shell','shell',{hard:true,hardness:3,sharp:true,weight:0.2},1,['coastal_beach','shallow_ocean','estuary'],'hand',0,'Hard shell with sharp edges.',20),
  conch_shell:  raw('conch_shell','Conch Shell','shell',{hard:true,hardness:4,weight:0.5},3,['coastal_beach','shallow_ocean','coral_reef'],'hand',1,'Large spiral shell. Can be used as horn.',10),
  turtle_shell: raw('turtle_shell','Turtle Shell','shell',{hard:true,hardness:5,waterproof:true,weight:1.0},4,['marsh','swamp','coastal_beach','river_delta'],'tool',2,'Hard protective shell. Natural bowl or shield.',5),
  horn:         raw('horn','Animal Horn','bone',{hard:true,hardness:5,weight:0.4},3,['savanna','grassland','alpine_meadow','steppe'],'tool',1,'Tough keratin horn. Versatile material.',10),
  animal_hide:  raw('animal_hide','Animal Hide','hide',{flexible:true,insulating:true,waterproof:true,weight:1.5},2,['grassland','temperate_forest','savanna','boreal_forest'],'tool',1,'Raw animal skin. Needs tanning.',8),
  fur_hide:     raw('fur_hide','Fur Hide','hide',{flexible:true,insulating:true,weight:1.8},2,['boreal_forest','tundra','taiga','alpine_meadow'],'tool',1,'Animal skin with fur. Very warm.',8),
  snake_skin:   raw('snake_skin','Snake Skin','hide',{flexible:true,waterproof:true,weight:0.3},3,['desert_hot','tropical_rainforest','savanna','swamp'],'tool',1,'Supple reptile skin. Decorative.',10),
  feather:      raw('feather','Feather','feather',{flexible:true,insulating:true,floats:true,weight:0.02},1,['grassland','temperate_forest','coastal_beach','lake_shore'],'hand',0,'Bird feather. Insulation and fletching.',30),
  large_feather: raw('large_feather','Large Feather','feather',{flexible:true,insulating:true,floats:true,weight:0.05},3,['savanna','grassland','coastal_beach'],'hand',0,'Large flight feather. Perfect for arrow fletching.',15),
  fish_bone:    raw('fish_bone','Fish Bone','bone',{sharp:true,hard:true,hardness:2,weight:0.05},1,['river_delta','lake_shore','coastal_beach','shallow_ocean'],'hand',0,'Thin flexible fish bone. Hook material.',20),
  snail_shell:  raw('snail_shell','Snail Shell','shell',{hard:true,hardness:2,weight:0.1},1,['temperate_forest','tropical_rainforest','marsh'],'hand',0,'Small spiral shell.',20),
  venom_sac:    raw('venom_sac','Venom Sac','organic',{poisonous:true,weight:0.1},5,['tropical_rainforest','desert_hot','swamp'],'tool',2,'Extracted venom gland. Handle with care.',5),
  chitin:       raw('chitin','Chitin','organic',{hard:true,hardness:3,weight:0.2},3,['tropical_rainforest','swamp','temperate_forest'],'tool',1,'Insect exoskeleton material. Light armor component.',12),
  keratin:      raw('keratin','Keratin','organic',{hard:true,hardness:4,weight:0.2},3,['savanna','grassland'],'tool',1,'Horn and hoof material. Tough and workable.',10),
  whale_bone:   raw('whale_bone','Whale Bone','bone',{hard:true,hardness:4,flexible:true,weight:1.0},6,['coastal_beach','shallow_ocean'],'tool',2,'Baleen or whale rib. Flexible and strong.',5),
  gut:          raw('gut','Animal Gut','organic',{flexible:true,waterproof:true,weight:0.1},2,['grassland','temperate_forest','savanna'],'tool',1,'Cleaned intestine. Strings and containers.',12),

  // ---- CLAY, EARTH, SAND ----
  clay:         raw('clay','Clay','clay',{weight:1.5},1,['river_delta','lake_shore','marsh','swamp','wetland'],'dig',1,'Moldable earth. Essential for pottery.',15),
  kaolin:       raw('kaolin','Kaolin','clay',{weight:1.2},4,['river_delta','tropical_rainforest'],'dig',2,'Fine white clay. For high-quality ceramics.',10),
  sand:         raw('sand','Sand','sand',{abrasive:true,weight:1.0},1,['coastal_beach','desert_hot','river_delta','desert_cold'],'hand',0,'Fine granular material. Glass and mortar ingredient.',20),
  volcanic_sand: raw('volcanic_sand','Volcanic Sand','sand',{abrasive:true,weight:1.2},3,['volcanic','coastal_beach'],'hand',1,'Dark mineral-rich sand from volcanoes.',15),
  volcanic_ash: raw('volcanic_ash','Volcanic Ash','sand',{abrasive:true,weight:0.6},3,['volcanic'],'hand',1,'Fine volcanic powder. Cement ingredient.',15),
  peat:         raw('peat','Peat','soil',{fuel:true,fuelDuration:3,tinder:true,weight:0.8},2,['bog','marsh','tundra','wetland'],'dig',1,'Compressed plant matter. Burns slowly.',15),
  soil:         raw('soil','Soil','soil',{weight:1.0},1,['grassland','temperate_forest','savanna','prairie'],'dig',0,'Rich earth. For planting and construction.',20),
  loam:         raw('loam','Loam','soil',{weight:1.0},2,['grassland','temperate_forest','river_delta'],'dig',1,'Fertile soil mix. Best for growing.',15),
  diatomaceous_earth: raw('diatomaceous_earth','Diatomaceous Earth','soil',{abrasive:true,weight:0.5},5,['lake_shore','marsh'],'dig',2,'Microscopic fossil shells. Abrasive filter medium.',8),

  // ---- TINDER & FUEL ----
  dry_grass:    raw('dry_grass','Dry Grass','organic',{tinder:true,fuel:true,fuelDuration:1,weight:0.1},1,['grassland','savanna','steppe','desert_hot','prairie','scrubland'],'hand',0,'Dried grass. Easy tinder.',30),
  bark_shavings: raw('bark_shavings','Bark Shavings','organic',{tinder:true,fuel:true,fuelDuration:1,weight:0.05},1,['temperate_forest','boreal_forest'],'tool',0,'Fine bark shavings. Great tinder.',30),
  moss:         raw('moss','Moss','organic',{tinder:true,insulating:true,medicinal:true,weight:0.1},1,['boreal_forest','swamp','cave_system','bog'],'hand',0,'Sphagnum moss. Absorbent, insulating tinder.',25),
  resin:        raw('resin','Tree Resin','organic',{adhesive:true,fuel:true,fuelDuration:2,waterproof:true,weight:0.2},2,['boreal_forest','temperate_forest','tropical_rainforest'],'tool',1,'Sticky tree sap. Adhesive, waterproofing, fuel.',15),
  tar:          raw('tar','Natural Tar','organic',{adhesive:true,fuel:true,fuelDuration:3,waterproof:true,weight:0.5},4,['boreal_forest','swamp','bog'],'special',2,'Thick dark substance. Powerful adhesive and sealant.',8),
  beeswax:      raw('beeswax','Beeswax','organic',{adhesive:true,fuel:true,fuelDuration:2,waterproof:true,weight:0.2},3,['temperate_forest','grassland','savanna','mediterranean'],'special',2,'Wax from beehives. Sealing and candle-making.',10),
  charcoal:     raw('charcoal','Charcoal','organic',{fuel:true,fuelDuration:4,abrasive:true,weight:0.3},2,['temperate_forest','boreal_forest'],'special',1,'Carbon from burned wood. High-heat fuel essential for metalwork.',15),
  tinder_fungus: raw('tinder_fungus','Tinder Fungus','organic',{tinder:true,fuel:true,fuelDuration:2,weight:0.1},3,['temperate_forest','boreal_forest'],'hand',1,'Bracket fungus that catches sparks easily.',10),
  pine_resin:   raw('pine_resin','Pine Resin','organic',{adhesive:true,fuel:true,fuelDuration:2,waterproof:true,weight:0.2},2,['boreal_forest','taiga','alpine_meadow'],'tool',1,'Aromatic pine sap. Burns well.',15),

  // ---- EDIBLE / ORGANIC ----
  honey:        raw('honey','Honey','organic',{edible:true,medicinal:true,adhesive:true,weight:0.3},3,['temperate_forest','grassland','savanna','tropical_rainforest','mediterranean'],'special',2,'Sweet bee product. Food and medicine.',10),
  mushroom:     raw('mushroom','Edible Mushroom','organic',{edible:true,weight:0.1},1,['temperate_forest','boreal_forest','cave_system','swamp'],'hand',0,'Various edible fungi.',15),
  poisonous_mushroom: raw('poisonous_mushroom','Suspicious Mushroom','organic',{poisonous:true,weight:0.1},2,['temperate_forest','boreal_forest','tropical_rainforest'],'hand',0,'Potentially deadly fungus. Handle carefully.',10),
  medicinal_herb: raw('medicinal_herb','Medicinal Herb','organic',{medicinal:true,weight:0.1},2,['grassland','temperate_forest','tropical_rainforest','alpine_meadow'],'hand',0,'Healing plant. Reduces pain and infection.',12),
  aloe_vera:    raw('aloe_vera','Aloe Vera','organic',{medicinal:true,edible:true,weight:0.2},3,['desert_hot','scrubland','savanna'],'hand',1,'Succulent with healing gel. Soothes burns.',10),
  willow_bark:  raw('willow_bark','Willow Bark','organic',{medicinal:true,tinder:true,weight:0.1},2,['swamp','marsh','river_delta','lake_shore'],'tool',1,'Natural pain reliever. Contains salicin.',12),
  seaweed:      raw('seaweed','Seaweed','organic',{edible:true,weight:0.2},1,['coastal_beach','shallow_ocean','coral_reef','kelp_forest'],'hand',0,'Marine algae. Edible and nutritious.',20),
  berry:        raw('berry','Wild Berry','organic',{edible:true,weight:0.1},1,['temperate_forest','boreal_forest','grassland','alpine_meadow'],'hand',0,'Assorted wild berries. Nutritious.',15),
  poisonous_berry: raw('poisonous_berry','Unknown Berry','organic',{poisonous:true,weight:0.1},2,['temperate_forest','tropical_rainforest'],'hand',0,'Berries of uncertain safety. Could be deadly.',10),
  raw_meat:     raw('raw_meat','Raw Meat','organic',{edible:true,weight:0.5},2,['grassland','savanna','temperate_forest'],'tool',1,'Uncooked animal flesh. Better cooked.',10),
  raw_fish:     raw('raw_fish','Raw Fish','organic',{edible:true,weight:0.4},2,['river_delta','lake_shore','coastal_beach','shallow_ocean'],'tool',1,'Fresh caught fish. Can be eaten raw or cooked.',10),
  bird_egg:     raw('bird_egg','Bird Egg','organic',{edible:true,weight:0.2},2,['grassland','temperate_forest','coastal_beach','savanna'],'hand',1,'Fresh egg. Nutritious.',10),
  insect_larva: raw('insect_larva','Insect Larva','organic',{edible:true,weight:0.05},1,['tropical_rainforest','temperate_forest','swamp'],'hand',0,'Edible grubs. High in protein.',20),
  tuber:        raw('tuber','Wild Tuber','organic',{edible:true,weight:0.3},2,['grassland','temperate_forest','savanna','prairie'],'dig',1,'Starchy root vegetable. Filling when cooked.',12),
  wild_grain:   raw('wild_grain','Wild Grain','organic',{edible:true,weight:0.1},2,['grassland','prairie','steppe','savanna'],'hand',1,'Wild wheat or barley. Can be ground to flour.',15),
  coconut:      raw('coconut','Coconut','organic',{edible:true,weight:0.8},2,['tropical_rainforest','coastal_beach','mangrove'],'hand',1,'Tropical fruit with water inside. Food and fiber.',8),
  nuts:         raw('nuts','Wild Nuts','organic',{edible:true,weight:0.2},2,['temperate_forest','mediterranean','tropical_dry_forest'],'hand',1,'Various wild nuts. Calorie-dense.',12),

  // ---- FLUIDS ----
  fresh_water:  raw('fresh_water','Fresh Water','fluid',{edible:true,weight:0.5},1,['river_delta','lake_shore','marsh','swamp','alpine_meadow','wetland'],'hand',0,'Clean drinking water.',10),
  salt_water:   raw('salt_water','Salt Water','fluid',{weight:0.5},1,['coastal_beach','shallow_ocean','deep_ocean','coral_reef'],'hand',0,'Ocean water. Must be purified to drink.',10),
  animal_fat:   raw('animal_fat','Animal Fat','organic',{fuel:true,fuelDuration:2,edible:true,weight:0.3},2,['grassland','tundra','boreal_forest','savanna'],'tool',1,'Rendered fat. Fuel, food, and waterproofing.',10),
  plant_oil:    raw('plant_oil','Plant Oil','fluid',{fuel:true,fuelDuration:2,edible:true,weight:0.3},3,['tropical_rainforest','mediterranean','savanna'],'tool',2,'Pressed plant oil. Fuel and cooking.',8),
  tree_sap:     raw('tree_sap','Tree Sap','fluid',{edible:true,adhesive:true,weight:0.2},2,['temperate_forest','boreal_forest'],'tool',1,'Fresh sap from tree tapping.',12),
  birch_sap:    raw('birch_sap','Birch Sap','fluid',{edible:true,weight:0.3},3,['boreal_forest','temperate_forest'],'tool',1,'Sweet drinkable sap. Seasonal.',8),
  maple_sap:    raw('maple_sap','Maple Sap','fluid',{edible:true,weight:0.3},3,['temperate_forest'],'tool',1,'Sweet sap for syrup.',8),
  pine_pitch:   raw('pine_pitch','Pine Pitch','fluid',{adhesive:true,waterproof:true,fuel:true,fuelDuration:2,weight:0.3},3,['boreal_forest','taiga'],'special',2,'Processed pine resin. Superior adhesive.',8),
  latex_fluid:  raw('latex_fluid','Latex','fluid',{flexible:true,waterproof:true,adhesive:true,weight:0.3},4,['tropical_rainforest'],'tool',2,'Rubber tree sap. Waterproofing.',8),
  natural_rubber: raw('natural_rubber','Natural Rubber','organic',{flexible:true,waterproof:true,weight:0.4},4,['tropical_rainforest'],'special',2,'Processed latex. Elastic and waterproof.',8),
  tallow:       raw('tallow','Tallow','organic',{fuel:true,fuelDuration:2,waterproof:true,weight:0.4},2,['grassland','temperate_forest','savanna'],'special',1,'Rendered hard fat. Candles and soap.',10),
  lanolin:      raw('lanolin','Lanolin','organic',{waterproof:true,medicinal:true,weight:0.2},4,['grassland','alpine_meadow'],'special',2,'Wool grease. Natural waterproofer.',8),
  guano:        raw('guano','Guano','organic',{weight:0.5},3,['cave_system','coastal_beach'],'hand',1,'Bat or bird droppings. Rich fertilizer.',10),
  amber:        raw('amber','Amber','organic',{hard:true,hardness:2,weight:0.2},6,['coastal_beach','boreal_forest'],'hand',2,'Fossilized tree resin. Beautiful and rare.',5),
  pearl:        raw('pearl','Pearl','organic',{hard:true,hardness:3,weight:0.1},8,['shallow_ocean','coral_reef','coastal_beach'],'special',3,'Lustrous gem from mollusks.',3),
  coral:        raw('coral','Coral','organic',{hard:true,hardness:3,weight:0.4},3,['coral_reef','shallow_ocean'],'hand',1,'Hard marine organism skeleton.',10),
  ambergris:    raw('ambergris','Ambergris','organic',{weight:0.3},9,['coastal_beach','shallow_ocean'],'hand',3,'Rare whale secretion. Extremely valuable.',2),
  wool:         raw('wool','Wool','fiber',{insulating:true,flexible:true,weight:0.2},2,['grassland','alpine_meadow','steppe'],'tool',1,'Animal wool. Warm fiber.',15),
  volcanic_glass: raw('volcanic_glass','Volcanic Glass','stone',{sharp:true,hard:true,hardness:6,weight:0.5},3,['volcanic'],'hand',2,'Natural glass from lava. Similar to obsidian.',10),
  clay_ite:     raw('clay_ite','Fire Clay','clay',{hard:true,hardness:2,insulating:true,weight:1.3},3,['river_delta','cave_system'],'dig',2,'Heat-resistant clay. For kilns and forges.',10),
  copper_nugget: raw('copper_nugget','Native Copper','metal_ore',{conductive:true,hard:true,hardness:3,weight:0.5},5,['river_delta','alpine_rocky'],'hand',1,'Pure copper nugget found naturally.',6),
};

// ---------------------------------------------------------------------------
// CRAFTED ITEMS - Core hand-written items + procedurally generated variants
// ---------------------------------------------------------------------------

// Base crafted items organized by tech tier
const CRAFTED_ITEMS_BASE = {
  // ========== TIER 1 - PRIMITIVE (no tools needed) ==========
  sharp_stone:    craft('sharp_stone','Sharp Stone','tool','rightHand',false,{attackLevel:1,sharpness:2,durability:15,toolType:'cutting',weight:0.3},'Crude cutting tool from smashing rocks together.',1),
  wooden_club:    craft('wooden_club','Wooden Club','weapon','rightHand',false,{attackLevel:2,durability:20,weight:0.8},'Heavy stick for bashing.',1),
  wooden_stick_crafted: craft('wooden_stick_crafted','Carved Stick','tool','rightHand',false,{attackLevel:0,durability:10,weight:0.2},'A stick broken to size.',1),
  pointed_stick:  craft('pointed_stick','Pointed Stick','weapon','rightHand',false,{attackLevel:1,sharpness:1,durability:10,weight:0.3},'Fire-hardened sharp tip.',1),
  throwing_rock:  craft('throwing_rock','Throwing Rock','weapon','rightHand',false,{attackLevel:1,durability:5,weight:0.4},'Rounded stone sized for throwing.',1),
  tinder_bundle:  craft('tinder_bundle','Tinder Bundle','fire',null,false,{durability:1,weight:0.1},'Dry material ready to catch a spark.',1),
  grass_mat:      craft('grass_mat','Grass Mat','shelter',null,false,{warmth:1,durability:5,weight:0.3},'Woven grass for sitting or sleeping.',1),
  leaf_cup:       craft('leaf_cup','Leaf Cup','container',null,false,{waterContainer:true,waterCapacity:1,durability:3,weight:0.05},'Folded leaf holding a little water.',1),
  grass_bundle:   craft('grass_bundle','Grass Bundle','fire',null,false,{durability:1,weight:0.2},'Bundle of dry grass for fuel.',1),
  bark_tray:      craft('bark_tray','Bark Tray','container',null,false,{containerSize:3,durability:5,weight:0.2},'Curved bark holding small items.',1),
  pebble_sling:   craft('pebble_sling','Pebble Sling','weapon','rightHand',false,{attackLevel:2,durability:15,weight:0.2},'Braided fiber sling for throwing stones.',1),
  reed_bundle:    craft('reed_bundle','Reed Bundle','fire',null,false,{durability:1,weight:0.3},'Bound reeds for fuel or building.',1),
  moss_bandage:   craft('moss_bandage','Moss Bandage','medicine',null,false,{healAmount:1,durability:1,weight:0.05},'Antiseptic sphagnum moss compress.',1),
  clay_lump:      craft('clay_lump','Clay Lump','tool',null,false,{durability:3,weight:0.5},'Shaped raw clay. Needs firing.',1),
  vine_rope:      craft('vine_rope','Vine Rope','rope',null,false,{durability:8,weight:0.3},'Twisted vines. Crude but functional binding.',1),
  stone_weight:   craft('stone_weight','Stone Weight','tool',null,false,{durability:50,weight:1.0},'Heavy stone for anchoring or weighting.',1),
  digging_stick:  craft('digging_stick','Digging Stick','tool','rightHand',false,{durability:15,toolType:'digging',weight:0.4},'Hardened stick for digging roots.',1),
  leaf_wrap:      craft('leaf_wrap','Leaf Wrap','container',null,false,{containerSize:2,durability:2,weight:0.05},'Large leaves wrapping items.',1),
  bark_strip_crafted: craft('bark_strip_crafted','Bark Strips','rope',null,false,{durability:5,weight:0.1},'Peeled bark strips for binding.',1),
  mud_brick:      craft('mud_brick','Mud Brick','structure',null,false,{durability:10,weight:2.0},'Sun-dried mud block.',1),

  // ========== TIER 2 - STONE AGE ==========
  stone_knife:    craft('stone_knife','Stone Knife','tool','rightHand',false,{attackLevel:2,sharpness:3,durability:30,toolType:'cutting',weight:0.5},'Sharp stone bound to a handle.',2),
  stone_axe:      craft('stone_axe','Stone Axe','tool','rightHand',true,{attackLevel:3,sharpness:2,durability:40,toolType:'chopping',weight:1.5},'Stone head on wooden handle. For chopping.',2),
  stone_pickaxe:  craft('stone_pickaxe','Stone Pickaxe','tool','rightHand',true,{attackLevel:2,durability:35,toolType:'mining',weight:1.8},'Pointed stone on handle. For mining.',2),
  stone_hammer:   craft('stone_hammer','Stone Hammer','tool','rightHand',false,{attackLevel:2,durability:45,toolType:'hammering',weight:1.2},'Round stone on handle. For hammering.',2),
  stone_chisel:   craft('stone_chisel','Stone Chisel','tool','rightHand',false,{sharpness:2,durability:25,toolType:'carving',weight:0.4},'Narrow flint for precise shaping.',2),
  stone_scraper:  craft('stone_scraper','Stone Scraper','tool','rightHand',false,{sharpness:2,durability:20,toolType:'scraping',weight:0.3},'Flat stone for scraping hides.',2),
  stone_awl:      craft('stone_awl','Stone Awl','tool','rightHand',false,{sharpness:1,durability:20,toolType:'piercing',weight:0.2},'Sharp point for punching holes.',2),
  stone_mortar:   craft('stone_mortar','Stone Mortar','tool',null,false,{durability:100,toolType:'grinding',weight:3.0},'Bowl-shaped stone for grinding.',2),
  stone_pestle:   craft('stone_pestle','Stone Pestle','tool','rightHand',false,{durability:80,weight:0.8},'Hand stone for mortar grinding.',2),
  grinding_stone: craft('grinding_stone','Grinding Stone','tool',null,false,{durability:100,toolType:'grinding',weight:4.0},'Flat stone for milling grain.',2),
  stone_sickle:   craft('stone_sickle','Stone Sickle','tool','rightHand',false,{sharpness:2,durability:25,toolType:'cutting',weight:0.6},'Curved blade for harvesting.',2),
  stone_hoe:      craft('stone_hoe','Stone Hoe','tool','rightHand',true,{durability:30,toolType:'digging',weight:1.3},'Flat stone on stick for tilling.',2),
  stone_spear:    craft('stone_spear','Stone Spear','weapon','rightHand',true,{attackLevel:3,sharpness:2,durability:25,weight:1.2},'Spear with stone tip.',2),
  fire_plow:      craft('fire_plow','Fire Plow','tool','rightHand',true,{durability:5,toolType:'fire_starting',weight:0.6},'Stick rubbed in groove to start fire.',2),
  fire_drill_kit: craft('fire_drill_kit','Fire Drill Kit','tool',null,false,{durability:10,toolType:'fire_starting',weight:0.5},'Spindle and board fire starter.',2),
  fire_pit:       craft('fire_pit','Fire Pit','fire',null,false,{durability:50,lightSource:true,lightRadius:3,cookingTool:true,warmth:3,weight:5.0},'Ring of stones containing a fire.',2),
  torch:          craft('torch','Torch','tool','leftHand',false,{durability:10,lightSource:true,lightRadius:2,warmth:1,weight:0.4},'Resin-soaked stick. Light and warmth.',2),
  bark_container: craft('bark_container','Bark Container','container',null,false,{containerSize:5,durability:10,weight:0.3},'Folded bark box for storage.',2),
  grass_rope:     craft('grass_rope','Grass Rope','rope',null,false,{durability:10,weight:0.2},'Twisted plant fiber rope.',2),
  bark_rope:      craft('bark_rope','Bark Rope','rope',null,false,{durability:12,weight:0.3},'Braided bark strips.',2),
  simple_net:     craft('simple_net','Simple Net','tool',null,false,{durability:10,weight:0.4},'Basic rope net for fishing or trapping.',2),
  drying_rack:    craft('drying_rack','Drying Rack','structure',null,false,{durability:30,weight:2.0},'Frame for drying meat and fish.',2),
  smoking_rack:   craft('smoking_rack','Smoking Rack','structure',null,false,{durability:30,weight:2.5},'Frame above fire for smoking food.',2),
  stone_lamp:     craft('stone_lamp','Stone Lamp','tool',null,false,{durability:40,lightSource:true,lightRadius:2,weight:0.8},'Soapstone bowl with burning fat.',2),
  woven_mat:      craft('woven_mat','Woven Mat','shelter',null,false,{warmth:1,durability:15,weight:0.5},'Tightly woven reed mat.',2),
  headband:       craft('headband','Headband','clothing','head',false,{defenseLevel:0,warmth:0,durability:10,weight:0.05},'Simple fiber headband.',2),
  arm_wraps:      craft('arm_wraps','Arm Wraps','clothing','leftArm',false,{defenseLevel:1,warmth:1,durability:10,weight:0.1},'Wrapped fiber arm protection.',2),
  leg_wraps:      craft('leg_wraps','Leg Wraps','clothing','leftLeg',false,{defenseLevel:1,warmth:1,durability:10,weight:0.15},'Wrapped fiber leg protection.',2),
  woven_sandals:  craft('woven_sandals','Woven Sandals','clothing','leftLeg',false,{defenseLevel:0,warmth:0,durability:8,weight:0.2},'Simple grass sandals.',2),
  grass_skirt:    craft('grass_skirt','Grass Skirt','clothing','torso',false,{defenseLevel:0,warmth:0,durability:8,weight:0.2},'Woven grass covering.',2),
  sand_filter:    craft('sand_filter','Sand Filter','tool',null,false,{durability:20,weight:1.5},'Sand in bark. Purifies water.',2),
  ash_paste:      craft('ash_paste','Ash Paste','medicine',null,false,{healAmount:1,durability:1,weight:0.1},'Wood ash antiseptic paste.',2),
  herbal_poultice: craft('herbal_poultice','Herbal Poultice','medicine',null,false,{healAmount:2,durability:1,weight:0.1},'Crushed herbs bound to wound.',2),
  dried_meat:     craft('dried_meat','Dried Meat','food_prepared',null,false,{healAmount:2,durability:1,weight:0.3},'Sun-dried meat strips. Keeps well.',2),
  dried_fish:     craft('dried_fish','Dried Fish','food_prepared',null,false,{healAmount:2,durability:1,weight:0.2},'Air-dried fish. Preserved food.',2),
  cooked_meat:    craft('cooked_meat','Cooked Meat','food_prepared',null,false,{healAmount:3,durability:1,weight:0.4},'Fire-roasted meat. Nutritious.',2),
  cooked_fish:    craft('cooked_fish','Cooked Fish','food_prepared',null,false,{healAmount:3,durability:1,weight:0.3},'Fire-roasted fish.',2),
  roasted_roots:  craft('roasted_roots','Roasted Roots','food_prepared',null,false,{healAmount:2,durability:1,weight:0.3},'Fire-roasted tubers.',2),
  herb_tea:       craft('herb_tea','Herb Tea','food_prepared',null,false,{healAmount:1,medicinal:true,durability:1,weight:0.3},'Hot herbal infusion.',2),
  boiled_egg:     craft('boiled_egg','Boiled Egg','food_prepared',null,false,{healAmount:2,durability:1,weight:0.2},'Hard-boiled egg.',2),
  berry_mash:     craft('berry_mash','Berry Mash','food_prepared',null,false,{healAmount:1,durability:1,weight:0.2},'Crushed berries. Quick energy.',2),
  nut_butter:     craft('nut_butter','Nut Butter','food_prepared',null,false,{healAmount:2,durability:1,weight:0.2},'Ground nuts paste. Calorie-dense.',2),
  flatbread:      craft('flatbread','Flatbread','food_prepared',null,false,{healAmount:2,durability:1,weight:0.2},'Simple flour and water bread.',2),
  scraped_hide:   craft('scraped_hide','Scraped Hide','material',null,false,{durability:1,weight:1.0},'De-fleshed animal skin.',2),
  sun_dried_hide: craft('sun_dried_hide','Sun-Dried Hide','material',null,false,{durability:1,weight:0.8},'Partially preserved hide.',2),
  bark_hat:       craft('bark_hat','Bark Hat','clothing','head',false,{defenseLevel:1,warmth:0,durability:10,weight:0.2},'Simple bark sun hat.',2),
  fur_wrap:       craft('fur_wrap','Fur Wrap','clothing','torso',false,{defenseLevel:1,warmth:3,durability:15,weight:1.0},'Draped animal fur. Very warm.',2),
  stone_bowl:     craft('stone_bowl','Stone Bowl','container',null,false,{containerSize:3,waterContainer:true,waterCapacity:2,durability:50,weight:1.0},'Carved stone bowl.',2),
  sling:          craft('sling','Sling','weapon','rightHand',false,{attackLevel:2,durability:15,weight:0.2},'Braided cord for hurling stones.',2),
  stone_adze:     craft('stone_adze','Stone Adze','tool','rightHand',false,{sharpness:2,durability:30,toolType:'chopping',weight:1.0},'Angled stone blade for woodworking.',2),
  fire_bow:       craft('fire_bow','Fire Bow','tool',null,false,{durability:15,toolType:'fire_starting',weight:0.4},'Improved fire-starting bow drill.',2),
  fish_oil:       craft('fish_oil','Fish Oil','food_prepared',null,false,{healAmount:1,durability:1,weight:0.2},'Rendered fish fat. Fuel and nutrition.',2),
  smoked_meat:    craft('smoked_meat','Smoked Meat','food_prepared',null,false,{healAmount:3,durability:1,weight:0.3},'Smoke-preserved meat. Long lasting.',2),
  smoked_fish:    craft('smoked_fish','Smoked Fish','food_prepared',null,false,{healAmount:2,durability:1,weight:0.2},'Smoke-preserved fish.',2),
  bone_broth:     craft('bone_broth','Bone Broth','food_prepared',null,false,{healAmount:2,durability:1,weight:0.4},'Nutritious broth from boiled bones.',2),
  ground_grain:   craft('ground_grain','Ground Grain','food_prepared',null,false,{healAmount:1,durability:1,weight:0.2},'Milled wild grain flour.',2),

  // ========== TIER 3 - CRAFTSMAN ==========
  bone_knife:     craft('bone_knife','Bone Knife','tool','rightHand',false,{attackLevel:2,sharpness:3,durability:25,toolType:'cutting',weight:0.3},'Sharpened bone blade.',3),
  bone_needle:    craft('bone_needle','Bone Needle','tool',null,false,{sharpness:1,durability:15,toolType:'sewing',weight:0.02},'Fine bone needle for stitching.',3),
  bone_fishhook:  craft('bone_fishhook','Bone Fishhook','tool',null,false,{durability:10,toolType:'fishing',weight:0.02},'Curved bone hook for fishing.',3),
  bone_awl:       craft('bone_awl','Bone Awl','tool','rightHand',false,{sharpness:1,durability:20,toolType:'piercing',weight:0.1},'Bone point for leather work.',3),
  bone_comb:      craft('bone_comb','Bone Comb','tool',null,false,{durability:20,weight:0.05},'Carved bone comb.',3),
  antler_pick:    craft('antler_pick','Antler Pick','tool','rightHand',true,{attackLevel:2,durability:30,toolType:'mining',weight:1.0},'Antler point for mining and digging.',3),
  composite_glue: craft('composite_glue','Composite Glue','material',null,false,{durability:1,weight:0.1},'Resin and charcoal adhesive.',3),
  waterproof_glue: craft('waterproof_glue','Waterproof Glue','material',null,false,{durability:1,weight:0.1},'Pine pitch and beeswax sealant.',3),
  sinew_thread:   craft('sinew_thread','Sinew Thread','rope',null,false,{durability:20,weight:0.05},'Strong thread from animal tendons.',3),
  gut_string:     craft('gut_string','Gut String','rope',null,false,{durability:15,weight:0.05},'Flexible string from cleaned intestine.',3),
  braided_rope:   craft('braided_rope','Braided Rope','rope',null,false,{durability:25,weight:0.4},'Multi-strand braided rope. Very strong.',3),
  rope:           craft('rope','Rope','rope',null,false,{durability:20,weight:0.3},'Standard plant fiber rope.',3),
  twine:          craft('twine','Twine','rope',null,false,{durability:15,weight:0.1},'Thin twisted cord.',3),
  strong_rope:    craft('strong_rope','Strong Rope','rope',null,false,{durability:30,weight:0.5},'Heavy-duty hemp or sisal rope.',3),
  woven_basket:   craft('woven_basket','Woven Basket','container',null,false,{containerSize:8,durability:20,weight:0.4},'Tightly woven reed basket.',3),
  clay_pot:       craft('clay_pot','Clay Pot','container',null,false,{containerSize:5,waterContainer:true,waterCapacity:3,durability:15,cookingTool:true,weight:1.0},'Fired clay vessel. Cooking and storage.',3),
  clay_bowl:      craft('clay_bowl','Clay Bowl','container',null,false,{containerSize:3,waterContainer:true,waterCapacity:1,durability:15,weight:0.5},'Small fired clay bowl.',3),
  clay_jug:       craft('clay_jug','Clay Jug','container',null,false,{waterContainer:true,waterCapacity:4,durability:15,weight:0.8},'Clay water jug with narrow neck.',3),
  clay_plate:     craft('clay_plate','Clay Plate','container',null,false,{containerSize:2,durability:10,weight:0.4},'Flat clay plate for food.',3),
  clay_oven:      craft('clay_oven','Clay Oven','fire',null,false,{durability:60,cookingTool:true,lightSource:true,lightRadius:2,warmth:3,weight:15.0},'Enclosed clay baking oven.',3),
  clay_kiln:      craft('clay_kiln','Clay Kiln','fire',null,false,{durability:80,warmth:4,weight:20.0},'High-temperature firing kiln.',3),
  fish_trap:      craft('fish_trap','Fish Trap','trap',null,false,{durability:15,weight:1.0},'Woven cage trap for fish.',3),
  bird_snare:     craft('bird_snare','Bird Snare','trap',null,false,{durability:8,weight:0.3},'Loop snare for catching birds.',3),
  snare_trap:     craft('snare_trap','Snare Trap','trap',null,false,{durability:10,weight:0.5},'Noose trap for small animals.',3),
  deadfall_trap:  craft('deadfall_trap','Deadfall Trap','trap',null,false,{durability:10,weight:2.0},'Heavy stone trap for larger animals.',3),
  pit_trap:       craft('pit_trap','Pit Trap','trap',null,false,{durability:15,weight:0.5},'Concealed pit with stakes.',3),
  short_bow:      craft('short_bow','Short Bow','weapon','rightHand',true,{attackLevel:3,durability:30,weight:0.6},'Simple wooden bow.',3),
  simple_bow:     craft('simple_bow','Simple Bow','weapon','rightHand',true,{attackLevel:3,durability:25,weight:0.5},'Basic self bow.',3),
  arrows_stone:   craft('arrows_stone','Stone Arrows','weapon',null,false,{attackLevel:2,durability:5,weight:0.1},'Arrows with stone heads.',3),
  arrow:          craft('arrow','Arrow','weapon',null,false,{attackLevel:2,durability:5,weight:0.1},'Basic wooden arrow.',3),
  stone_arrowhead: craft('stone_arrowhead','Stone Arrowhead','material',null,false,{sharpness:2,durability:1,weight:0.05},'Knapped stone point for arrows.',3),
  bone_arrowhead: craft('bone_arrowhead','Bone Arrowhead','material',null,false,{sharpness:2,durability:1,weight:0.03},'Sharpened bone point.',3),
  quiver:         craft('quiver','Quiver','container','torso',false,{containerSize:10,durability:25,weight:0.3},'Leather arrow holder.',3),
  atlatl:         craft('atlatl','Atlatl','weapon','rightHand',false,{attackLevel:4,durability:20,weight:0.4},'Spear-throwing lever. Greatly extends range.',3),
  throwing_dart:  craft('throwing_dart','Throwing Dart','weapon',null,false,{attackLevel:3,durability:5,weight:0.2},'Lightweight dart for atlatl.',3),
  wooden_spear:   craft('wooden_spear','Wooden Spear','weapon','rightHand',true,{attackLevel:2,sharpness:1,durability:20,weight:1.0},'Fire-hardened wooden spear.',3),
  bone_spear:     craft('bone_spear','Bone Spear','weapon','rightHand',true,{attackLevel:3,sharpness:2,durability:20,weight:0.9},'Spear with bone tip.',3),
  fishing_spear:  craft('fishing_spear','Fishing Spear','tool','rightHand',true,{attackLevel:2,sharpness:2,durability:20,toolType:'fishing',weight:0.8},'Pronged spear for fish.',3),
  fishing_hook:   craft('fishing_hook','Fishing Hook','tool',null,false,{durability:15,toolType:'fishing',weight:0.02},'Bone hook with sinew line.',3),
  leather:        craft('leather','Leather','material',null,false,{durability:1,weight:0.6},'Tanned animal hide. Durable material.',3),
  cured_hide:     craft('cured_hide','Cured Hide','material',null,false,{durability:1,weight:0.7},'Salt-cured animal hide.',3),
  rawhide_strip:  craft('rawhide_strip','Rawhide Strip','rope',null,false,{durability:15,weight:0.1},'Dried hide strip for lashing.',3),
  leather_satchel: craft('leather_satchel','Leather Satchel','container',null,false,{containerSize:10,durability:30,weight:0.5},'Leather carry bag.',3),
  leather_belt:   craft('leather_belt','Leather Belt','clothing','torso',false,{durability:25,weight:0.2},'Leather belt for hanging tools.',3),
  leather_bracers: craft('leather_bracers','Leather Bracers','armor','leftArm',false,{defenseLevel:2,durability:25,weight:0.3},'Forearm leather guards.',3),
  leather_greaves: craft('leather_greaves','Leather Greaves','armor','leftLeg',false,{defenseLevel:2,durability:25,weight:0.5},'Shin leather guards.',3),
  fur_boots:      craft('fur_boots','Fur Boots','clothing','leftLeg',false,{defenseLevel:1,warmth:3,durability:20,weight:0.6},'Fur-lined boots. Very warm.',3),
  fur_hat:        craft('fur_hat','Fur Hat','clothing','head',false,{defenseLevel:1,warmth:3,durability:20,weight:0.3},'Fur cap. Keeps head warm.',3),
  hide_tunic:     craft('hide_tunic','Hide Tunic','clothing','torso',false,{defenseLevel:2,warmth:2,durability:25,weight:1.0},'Animal skin shirt.',3),
  hide_hat:       craft('hide_hat','Hide Hat','clothing','head',false,{defenseLevel:1,warmth:1,durability:15,weight:0.2},'Simple hide hat.',3),
  rain_cloak:     craft('rain_cloak','Rain Cloak','clothing','torso',false,{defenseLevel:0,warmth:1,durability:15,weight:0.8},'Resin-treated hide rain cover.',3),
  bark_shoes:     craft('bark_shoes','Bark Shoes','clothing','leftLeg',false,{defenseLevel:0,warmth:0,durability:8,weight:0.3},'Crude bark footwear.',3),
  hide_blanket:   craft('hide_blanket','Hide Blanket','shelter',null,false,{warmth:3,durability:20,weight:1.5},'Animal hide blanket.',3),
  sleeping_mat_hide: craft('sleeping_mat_hide','Sleeping Mat','shelter',null,false,{warmth:2,durability:25,weight:1.0},'Padded sleeping surface.',3),
  lean_to:        craft('lean_to','Lean-To','shelter',null,false,{warmth:2,durability:30,weight:5.0},'Simple angled shelter.',3),
  windbreak:      craft('windbreak','Windbreak','shelter',null,false,{warmth:1,durability:20,weight:3.0},'Wall blocking wind.',3),
  debris_hut:     craft('debris_hut','Debris Hut','shelter',null,false,{warmth:3,durability:40,weight:10.0},'Insulated forest debris shelter.',3),
  fire_reflector: craft('fire_reflector','Fire Reflector','structure',null,false,{warmth:1,durability:25,weight:3.0},'Log wall reflecting fire heat.',3),
  oil_lamp:       craft('oil_lamp','Oil Lamp','tool',null,false,{durability:30,lightSource:true,lightRadius:2,warmth:1,weight:0.3},'Clay lamp burning animal fat.',3),
  candle:         craft('candle','Candle','tool',null,false,{durability:15,lightSource:true,lightRadius:1,weight:0.1},'Beeswax candle with fiber wick.',3),
  wooden_bowl:    craft('wooden_bowl','Wooden Bowl','container',null,false,{containerSize:3,waterContainer:true,waterCapacity:1,durability:20,weight:0.3},'Carved wooden bowl.',3),
  wooden_spoon:   craft('wooden_spoon','Wooden Spoon','tool',null,false,{durability:15,weight:0.05},'Carved wooden eating utensil.',3),
  wooden_shield:  craft('wooden_shield','Wooden Shield','armor','leftHand',false,{defenseLevel:3,durability:25,weight:2.0},'Round wooden shield.',3),
  bark_armor:     craft('bark_armor','Bark Armor','armor','torso',false,{defenseLevel:2,durability:15,weight:1.5},'Layered bark chest protection.',3),
  hide_armor:     craft('hide_armor','Hide Armor','armor','torso',false,{defenseLevel:3,warmth:1,durability:25,weight:2.0},'Thick hide chest protection.',3),
  bone_armor:     craft('bone_armor','Bone Armor','armor','torso',false,{defenseLevel:3,durability:20,weight:2.5},'Bone plates laced together.',3),
  leather_armor:  craft('leather_armor','Leather Armor','armor','torso',false,{defenseLevel:4,warmth:1,durability:35,weight:2.5},'Hardened leather chest piece.',3),
  leather_gloves: craft('leather_gloves','Leather Gloves','clothing','leftHand',false,{defenseLevel:1,warmth:1,durability:20,weight:0.2},'Stitched leather hand covers.',3),
  bandage:        craft('bandage','Bandage','medicine',null,false,{healAmount:2,durability:1,weight:0.05},'Clean cloth bandage.',3),
  poultice:       craft('poultice','Poultice','medicine',null,false,{healAmount:3,durability:1,weight:0.1},'Herb and clay healing wrap.',3),
  antidote:       craft('antidote','Antidote','medicine',null,false,{antidote:true,healAmount:1,durability:1,weight:0.1},'Herbal poison counteragent.',3),
  splint:         craft('splint','Splint','medicine',null,false,{healAmount:2,durability:1,weight:0.3},'Stick and cloth bone support.',3),
  pain_tea:       craft('pain_tea','Pain Tea','medicine',null,false,{healAmount:2,durability:1,weight:0.2},'Willow bark tea. Pain relief.',3),
  healing_salve:  craft('healing_salve','Healing Salve','medicine',null,false,{healAmount:3,durability:1,weight:0.1},'Herb and fat wound ointment.',3),
  antivenom:      craft('antivenom','Antivenom','medicine',null,false,{antidote:true,healAmount:2,durability:1,weight:0.1},'Processed venom counteragent.',3),
  pine_pitch_crafted: craft('pine_pitch_crafted','Pine Pitch','material',null,false,{durability:1,weight:0.2},'Processed pine resin adhesive.',3),
  birch_tar_glue: craft('birch_tar_glue','Birch Tar Glue','material',null,false,{durability:1,weight:0.2},'Strong birch bark adhesive.',3),
  waterskin:      craft('waterskin','Waterskin','container',null,false,{waterContainer:true,waterCapacity:4,durability:25,weight:0.3},'Stitched hide water carrier.',3),
  leather_pouch:  craft('leather_pouch','Leather Pouch','container',null,false,{containerSize:5,durability:20,weight:0.2},'Small leather bag.',3),
  tanning_rack:   craft('tanning_rack','Tanning Rack','structure',null,false,{durability:30,weight:3.0},'Frame for stretching and tanning hides.',3),
  stew:           craft('stew','Stew','food_prepared',null,false,{healAmount:4,durability:1,weight:0.5},'Hearty meat and plant stew.',3),
  seed_cake:      craft('seed_cake','Seed Cake','food_prepared',null,false,{healAmount:2,durability:1,weight:0.2},'Pressed seed and nut cake.',3),
  medicinal_tea:  craft('medicinal_tea','Medicinal Tea','medicine',null,false,{healAmount:2,medicinal:true,durability:1,weight:0.2},'Strong medicinal herb brew.',3),
  poison_arrow:   craft('poison_arrow','Poison Arrow','weapon',null,false,{attackLevel:4,durability:3,weight:0.1},'Arrow coated in venom.',3),
  bola:           craft('bola','Bola','weapon','rightHand',false,{attackLevel:1,durability:10,weight:0.5},'Weighted throwing weapon to entangle.',3),
  war_club:       craft('war_club','War Club','weapon','rightHand',false,{attackLevel:3,durability:25,weight:1.2},'Heavy club with stone insert.',3),
  reed_hat:       craft('reed_hat','Reed Hat','clothing','head',false,{defenseLevel:0,warmth:0,durability:10,weight:0.1},'Woven reed sun hat.',3),

  // ========== TIER 4 - BUILDER ==========
  plank:          craft('plank','Wooden Plank','material',null,false,{durability:1,weight:2.0},'Flat-hewn wood board.',4),
  wooden_beam:    craft('wooden_beam','Wooden Beam','material',null,false,{durability:1,weight:5.0},'Structural timber.',4),
  wooden_door:    craft('wooden_door','Wooden Door','structure',null,false,{durability:40,weight:8.0},'Hinged wooden door.',4),
  stone_wall:     craft('stone_wall','Stone Wall','structure',null,false,{defenseLevel:5,durability:100,weight:30.0},'Mortared stone wall section.',4),
  mortar:         craft('mortar','Mortar','material',null,false,{durability:1,weight:2.0},'Limestone and sand binding paste.',4),
  thatch_roof:    craft('thatch_roof','Thatch Roof','structure',null,false,{warmth:2,durability:25,weight:5.0},'Bundled reed roofing.',4),
  wooden_floor:   craft('wooden_floor','Wooden Floor','structure',null,false,{durability:40,weight:10.0},'Plank flooring section.',4),
  hut:            craft('hut','Hut','shelter',null,false,{warmth:4,durability:60,weight:25.0},'Walled shelter with roof.',4),
  log_cabin:      craft('log_cabin','Log Cabin','shelter',null,false,{warmth:5,durability:100,weight:50.0},'Sturdy log structure.',4),
  well:           craft('well','Well','structure',null,false,{durability:80,waterContainer:true,waterCapacity:10,weight:40.0},'Dug well with stone lining.',4),
  rain_collector: craft('rain_collector','Rain Collector','structure',null,false,{durability:20,waterContainer:true,waterCapacity:5,weight:3.0},'Hide funnel collecting rainwater.',4),
  charcoal_kiln:  craft('charcoal_kiln','Charcoal Kiln','fire',null,false,{durability:50,weight:15.0},'Mound kiln for making charcoal.',4),
  bellows:        craft('bellows','Bellows','tool',null,false,{durability:30,weight:1.5},'Hide and wood air pump.',4),
  forge_basic:    craft('forge_basic','Basic Forge','fire',null,false,{durability:60,cookingTool:true,warmth:4,weight:25.0},'Stone forge with bellows.',4),
  anvil_stone:    craft('anvil_stone','Stone Anvil','tool',null,false,{durability:100,toolType:'hammering',weight:15.0},'Large flat stone for metalwork.',4),
  saw:            craft('saw','Saw','tool','rightHand',true,{sharpness:3,durability:35,toolType:'cutting',weight:1.0},'Toothed blade for cutting wood.',4),
  loom_basic:     craft('loom_basic','Basic Loom','tool',null,false,{durability:50,weight:5.0},'Frame for weaving cloth.',4),
  spinning_wheel: craft('spinning_wheel','Spinning Wheel','tool',null,false,{durability:50,weight:4.0},'Wheel for spinning fiber into thread.',4),
  cloth:          craft('cloth','Woven Cloth','material',null,false,{durability:1,weight:0.3},'Woven fiber fabric.',4),
  dyed_cloth:     craft('dyed_cloth','Dyed Cloth','material',null,false,{durability:1,weight:0.3},'Colored woven fabric.',4),
  sailcloth:      craft('sailcloth','Sailcloth','material',null,false,{durability:1,weight:0.5},'Heavy woven canvas.',4),
  raft:           craft('raft','Raft','structure',null,false,{durability:30,weight:20.0},'Log raft for water crossing.',4),
  large_raft:     craft('large_raft','Large Raft','structure',null,false,{durability:40,containerSize:10,weight:35.0},'Bigger raft with cargo space.',4),
  outrigger_canoe: craft('outrigger_canoe','Outrigger Canoe','structure',null,false,{durability:50,containerSize:5,weight:25.0},'Stable boat with side float.',4),
  paddle:         craft('paddle','Paddle','tool','rightHand',true,{attackLevel:1,durability:25,weight:1.0},'Wooden boat paddle.',4),
  canoe:          craft('canoe','Canoe','structure',null,false,{durability:60,containerSize:10,weight:40.0},'Hollowed log boat.',4),
  fishing_net_large: craft('fishing_net_large','Large Fishing Net','tool',null,false,{durability:20,weight:2.0},'Wide rope net.',4),
  fishing_rod:    craft('fishing_rod','Fishing Rod','tool','rightHand',true,{durability:25,toolType:'fishing',weight:0.5},'Rod, line, and hook.',4),
  backpack:       craft('backpack','Backpack','container','torso',false,{containerSize:15,durability:30,weight:0.8},'Large leather carrying pack.',4),
  sleeping_mat:   craft('sleeping_mat','Improved Sleeping Mat','shelter',null,false,{warmth:2,durability:30,weight:1.0},'Padded sleeping surface.',4),
  fur_bedding:    craft('fur_bedding','Fur Bedding','shelter',null,false,{warmth:4,durability:35,weight:2.0},'Luxurious fur bed.',4),
  campfire:       craft('campfire','Campfire','fire',null,false,{durability:30,lightSource:true,lightRadius:3,cookingTool:true,warmth:3,weight:3.0},'Larger sustained fire.',4),
  kiln:           craft('kiln','Improved Kiln','fire',null,false,{durability:80,warmth:4,weight:25.0},'Higher temperature kiln.',4),
  fence_section:  craft('fence_section','Fence Section','structure',null,false,{durability:30,weight:5.0},'Wooden fence panel.',4),
  door:           craft('door','Door','structure',null,false,{durability:35,weight:6.0},'Hinged wooden door.',4),
  ladder:         craft('ladder','Ladder','tool',null,false,{durability:25,weight:3.0},'Climbing aid.',4),
  workbench:      craft('workbench','Workbench','tool',null,false,{durability:60,toolType:'crafting',weight:10.0},'Sturdy crafting surface.',4),
  sled:           craft('sled','Sled','tool',null,false,{containerSize:10,durability:25,weight:5.0},'Dragged transport platform.',4),
  wheelbarrow:    craft('wheelbarrow','Wheelbarrow','tool',null,false,{containerSize:12,durability:30,weight:6.0},'Single-wheel cart.',4),
  plow_basic:     craft('plow_basic','Basic Plow','tool',null,true,{durability:30,toolType:'digging',weight:5.0},'Wooden plow for farming.',4),
  seed_bed:       craft('seed_bed','Seed Bed','structure',null,false,{durability:20,weight:5.0},'Prepared soil for planting.',4),
  compost_bin:    craft('compost_bin','Compost Bin','structure',null,false,{durability:30,weight:5.0},'Organic waste decomposer.',4),
  stone_shovel:   craft('stone_shovel','Stone Shovel','tool','rightHand',true,{durability:30,toolType:'digging',weight:1.5},'Flat stone on handle.',4),
  composite_bow:  craft('composite_bow','Composite Bow','weapon','rightHand',true,{attackLevel:5,durability:40,weight:0.7},'Multi-material bow. Powerful.',4),
  stone_tipped_arrow: craft('stone_tipped_arrow','Stone-Tipped Arrow','weapon',null,false,{attackLevel:3,durability:5,weight:0.1},'Arrow with knapped stone head.',4),
  bowstring:      craft('bowstring','Bowstring','material',null,false,{durability:1,weight:0.05},'Strong sinew or gut string.',4),
  fur_coat:       craft('fur_coat','Fur Coat','clothing','torso',false,{defenseLevel:2,warmth:4,durability:30,weight:2.0},'Full fur coat. Maximum warmth.',4),
  leather_boots:  craft('leather_boots','Leather Boots','clothing','leftLeg',false,{defenseLevel:2,warmth:2,durability:30,weight:0.8},'Stitched leather footwear.',4),
  leg_guards:     craft('leg_guards','Leg Guards','armor','leftLeg',false,{defenseLevel:3,durability:30,weight:1.0},'Hardened leather shin guards.',4),
  woven_mat_large: craft('woven_mat_large','Large Woven Mat','shelter',null,false,{warmth:1,durability:20,weight:1.0},'Room-sized floor covering.',4),
  drum:           craft('drum','Drum','tool',null,false,{durability:25,weight:1.0},'Hide-covered wood drum.',4),
  flute_bone:     craft('flute_bone','Bone Flute','tool',null,false,{durability:20,weight:0.1},'Musical bone tube.',4),
  signal_fire:    craft('signal_fire','Signal Fire','fire',null,false,{durability:5,lightSource:true,lightRadius:5,weight:5.0},'Smoky fire visible from far away.',4),
  smoke_signal:   craft('smoke_signal','Smoke Signal','fire',null,false,{durability:3,weight:2.0},'Controlled smoke for messaging.',4),
  travois:        craft('travois','Travois','tool',null,false,{containerSize:15,durability:20,weight:4.0},'Drag frame for heavy loads.',4),

  // ========== TIER 5 - METALLURGY ==========
  copper_ingot:   craft('copper_ingot','Copper Ingot','material',null,false,{durability:1,weight:1.0},'Smelted copper bar.',5),
  tin_ingot:      craft('tin_ingot','Tin Ingot','material',null,false,{durability:1,weight:0.8},'Smelted tin bar.',5),
  bronze_ingot:   craft('bronze_ingot','Bronze Ingot','material',null,false,{durability:1,weight:1.0},'Copper-tin alloy bar.',5),
  gold_refined:   craft('gold_refined','Refined Gold','material',null,false,{durability:1,weight:1.5},'Pure gold nugget.',5),
  silver_ingot:   craft('silver_ingot','Silver Ingot','material',null,false,{durability:1,weight:1.2},'Smelted silver bar.',5),
  lead_ingot:     craft('lead_ingot','Lead Ingot','material',null,false,{durability:1,weight:2.0},'Smelted lead bar. Toxic.',5),
  crucible:       craft('crucible','Crucible','tool',null,false,{durability:30,cookingTool:true,weight:2.0},'High-heat resistant clay vessel.',5),
  mold_blade:     craft('mold_blade','Blade Mold','tool',null,false,{durability:20,weight:3.0},'Clay mold for casting blades.',5),
  mold_axehead:   craft('mold_axehead','Axe Head Mold','tool',null,false,{durability:20,weight:3.0},'Clay mold for axe heads.',5),
  copper_wire:    craft('copper_wire','Copper Wire','material',null,false,{durability:1,weight:0.1},'Thin drawn copper strand.',5),
  metal_nails:    craft('metal_nails','Metal Nails','material',null,false,{durability:1,weight:0.2},'Forged metal fasteners.',5),
  metal_hinges:   craft('metal_hinges','Metal Hinges','material',null,false,{durability:1,weight:0.3},'Forged pivoting hardware.',5),
  chain_links:    craft('chain_links','Chain Links','material',null,false,{durability:1,weight:0.5},'Interlocking metal rings.',5),
  forge_improved: craft('forge_improved','Improved Forge','fire',null,false,{durability:100,cookingTool:true,warmth:5,weight:35.0},'Larger forge with better airflow.',5),
  kiln_improved:  craft('kiln_improved','Improved Kiln','fire',null,false,{durability:100,warmth:5,weight:30.0},'Higher temperature ceramics kiln.',5),
  bellows_improved: craft('bellows_improved','Improved Bellows','tool',null,false,{durability:50,weight:2.0},'Double-action bellows.',5),
  metal_tongs:    craft('metal_tongs','Metal Tongs','tool','rightHand',false,{durability:50,weight:0.8},'Forged gripping tool for hot metal.',5),
  metal_file:     craft('metal_file','Metal File','tool','rightHand',false,{durability:40,toolType:'grinding',weight:0.3},'Rough metal filing tool.',5),
  gold_ring:      craft('gold_ring','Gold Ring','tool',null,false,{durability:50,weight:0.05},'Precious gold ring.',5),
  gold_amulet:    craft('gold_amulet','Gold Amulet','clothing','head',false,{durability:50,weight:0.1},'Ornate gold pendant.',5),
  silver_ring:    craft('silver_ring','Silver Ring','tool',null,false,{durability:40,weight:0.05},'Silver ring.',5),
  copper_bracelet: craft('copper_bracelet','Copper Bracelet','clothing','leftArm',false,{durability:30,weight:0.1},'Hammered copper band.',5),
  pewter_cup:     craft('pewter_cup','Pewter Cup','container',null,false,{waterContainer:true,waterCapacity:1,durability:30,weight:0.3},'Tin alloy drinking cup.',5),
  solder:         craft('solder','Solder','material',null,false,{durability:1,weight:0.2},'Tin-lead joining alloy.',5),

  // ========== TIER 6 - IRON AGE ==========
  iron_ingot:     craft('iron_ingot','Iron Ingot','material',null,false,{durability:1,weight:1.2},'Smelted iron bar.',6),
  steel_ingot:    craft('steel_ingot','Steel Ingot','material',null,false,{durability:1,weight:1.0},'Carbon-hardened iron bar.',6),
  iron_nails:     craft('iron_nails','Iron Nails','material',null,false,{durability:1,weight:0.3},'Forged iron fasteners.',6),
  iron_pot:       craft('iron_pot','Iron Pot','container',null,false,{containerSize:5,waterContainer:true,waterCapacity:3,cookingTool:true,durability:60,weight:2.0},'Cast iron cooking vessel.',6),
  iron_cauldron:  craft('iron_cauldron','Iron Cauldron','container',null,false,{containerSize:10,waterContainer:true,waterCapacity:8,cookingTool:true,durability:80,weight:5.0},'Large iron cooking pot.',6),
  iron_plow:      craft('iron_plow','Iron Plow','tool',null,true,{durability:60,toolType:'digging',weight:8.0},'Iron-tipped plow. Breaks hard soil.',6),
  iron_anvil:     craft('iron_anvil','Iron Anvil','tool',null,false,{durability:200,toolType:'hammering',weight:30.0},'Proper iron anvil for smithing.',6),
  iron_lantern:   craft('iron_lantern','Iron Lantern','tool',null,false,{durability:50,lightSource:true,lightRadius:3,weight:1.0},'Enclosed metal lamp.',6),
  metal_chain:    craft('metal_chain','Metal Chain','rope',null,false,{durability:80,weight:2.0},'Strong iron chain.',6),
  metal_bucket:   craft('metal_bucket','Metal Bucket','container',null,false,{containerSize:8,waterContainer:true,waterCapacity:5,durability:50,weight:1.5},'Iron water bucket.',6),
  grappling_hook: craft('grappling_hook','Grappling Hook','tool','rightHand',false,{durability:40,weight:1.5},'Hooked iron on rope. For climbing.',6),
  block_and_tackle: craft('block_and_tackle','Block and Tackle','tool',null,false,{durability:40,weight:2.0},'Pulley system for heavy lifting.',6),
  scale_armor:    craft('scale_armor','Scale Armor','armor','torso',false,{defenseLevel:6,durability:50,weight:6.0},'Overlapping metal scales.',6),
  crossbow:       craft('crossbow','Crossbow','weapon','rightHand',true,{attackLevel:7,durability:45,weight:2.5},'Mechanical bow. Very powerful.',6),
  crossbow_bolt:  craft('crossbow_bolt','Crossbow Bolt','weapon',null,false,{attackLevel:5,durability:5,weight:0.1},'Short heavy arrow for crossbow.',6),
  longbow:        craft('longbow','Longbow','weapon','rightHand',true,{attackLevel:6,durability:40,weight:0.8},'Tall powerful bow. Great range.',6),

  // ========== TIER 7 - ENGINEERING ==========
  gear_wooden:    craft('gear_wooden','Wooden Gear','material',null,false,{durability:1,weight:0.5},'Toothed wooden wheel.',7),
  gear_metal:     craft('gear_metal','Metal Gear','material',null,false,{durability:1,weight:0.8},'Precision iron gear.',7),
  pulley_system:  craft('pulley_system','Pulley System','tool',null,false,{durability:50,weight:2.0},'Multi-pulley mechanical advantage.',7),
  mechanical_bellows: craft('mechanical_bellows','Mechanical Bellows','tool',null,false,{durability:80,weight:5.0},'Gear-driven air pump.',7),
  blast_furnace:  craft('blast_furnace','Blast Furnace','fire',null,false,{durability:150,warmth:5,weight:50.0},'High-temperature smelting furnace.',7),
  tempered_steel_blade: craft('tempered_steel_blade','Tempered Steel Blade','material',null,false,{durability:1,weight:0.8},'Heat-treated steel. Superior edge.',7),
  glass_lens:     craft('glass_lens','Glass Lens','material',null,false,{durability:5,weight:0.1},'Ground glass optic.',7),
  glass_bottle:   craft('glass_bottle','Glass Bottle','container',null,false,{waterContainer:true,waterCapacity:2,durability:5,weight:0.2},'Blown glass container.',7),
  glass_pane:     craft('glass_pane','Glass Pane','material',null,false,{durability:3,weight:0.5},'Flat glass sheet.',7),
  telescope_basic: craft('telescope_basic','Telescope','tool','rightHand',false,{durability:20,weight:0.5},'Far-seeing tube with lenses.',7),
  ceramic_tile:   craft('ceramic_tile','Ceramic Tile','material',null,false,{durability:1,weight:0.5},'Fired glazed clay tile.',7),
  distillery:     craft('distillery','Distillery','tool',null,false,{durability:40,weight:5.0},'Liquid purification apparatus.',7),
  alembic:        craft('alembic','Alembic','tool',null,false,{durability:30,weight:2.0},'Chemical distillation vessel.',7),
  soap:           craft('soap','Soap','medicine',null,false,{healAmount:1,durability:5,weight:0.2},'Lye and fat cleanser.',7),
  paper:          craft('paper','Paper','material',null,false,{durability:1,weight:0.02},'Thin writing sheet.',7),
  ink:            craft('ink','Ink','material',null,false,{durability:1,weight:0.1},'Writing fluid from soot and oil.',7),
  compass_improved: craft('compass_improved','Compass','tool',null,false,{durability:40,weight:0.1},'Magnetite needle compass.',7),
  hourglass:      craft('hourglass','Hourglass','tool',null,false,{durability:10,weight:0.3},'Sand timer.',7),
  balance_scale:  craft('balance_scale','Balance Scale','tool',null,false,{durability:30,weight:0.5},'Precision weighing device.',7),
  measuring_rope: craft('measuring_rope','Measuring Rope','tool',null,false,{durability:15,weight:0.2},'Knotted distance measure.',7),
  blueprint_table: craft('blueprint_table','Blueprint Table','tool',null,false,{durability:40,weight:8.0},'Drafting and planning surface.',7),
  full_plate_armor: craft('full_plate_armor','Full Plate Armor','armor','torso',false,{defenseLevel:9,durability:80,weight:15.0},'Complete metal body armor.',7),
  tower_shield:   craft('tower_shield','Tower Shield','armor','leftHand',false,{defenseLevel:7,durability:60,weight:5.0},'Full-body tall shield.',7),
  war_hammer:     craft('war_hammer','War Hammer','weapon','rightHand',true,{attackLevel:7,durability:50,weight:3.0},'Heavy metal striking weapon.',7),
  halberd:        craft('halberd','Halberd','weapon','rightHand',true,{attackLevel:8,durability:45,weight:3.5},'Axe-spear polearm.',7),
  pike:           craft('pike','Pike','weapon','rightHand',true,{attackLevel:6,durability:35,weight:2.5},'Long thrusting spear.',7),
  sundial:        craft('sundial','Sundial','tool',null,false,{durability:100,weight:2.0},'Solar time-telling device.',7),
  water_pump:     craft('water_pump','Water Pump','structure',null,false,{durability:40,waterContainer:true,waterCapacity:10,weight:10.0},'Mechanical water lifting device.',7),
  aqueduct_section: craft('aqueduct_section','Aqueduct Section','structure',null,false,{durability:60,weight:20.0},'Stone water channel.',7),
  crane_small:    craft('crane_small','Small Crane','tool',null,false,{durability:40,weight:15.0},'Lifting device for construction.',7),
  book_blank:     craft('book_blank','Blank Book','tool',null,false,{durability:15,weight:0.3},'Bound pages for writing.',7),

  // ========== TIER 8 - ADVANCED ==========
  gunpowder:      craft('gunpowder','Gunpowder','material',null,false,{durability:1,weight:0.2},'Explosive powder mixture.',8),
  flare:          craft('flare','Flare','tool',null,false,{durability:1,lightSource:true,lightRadius:5,weight:0.1},'Bright emergency signal.',8),
  smoke_bomb:     craft('smoke_bomb','Smoke Bomb','tool',null,false,{durability:1,weight:0.2},'Concealing smoke device.',8),
  explosive_charge: craft('explosive_charge','Explosive Charge','weapon',null,false,{attackLevel:10,durability:1,weight:0.5},'Devastating explosive.',8),
  musket_basic:   craft('musket_basic','Musket','weapon','rightHand',true,{attackLevel:9,durability:30,weight:3.5},'Primitive firearm.',8),
  musket_ball:    craft('musket_ball','Musket Ball','weapon',null,false,{attackLevel:7,durability:1,weight:0.05},'Lead projectile.',8),
  advanced_telescope: craft('advanced_telescope','Advanced Telescope','tool','rightHand',false,{durability:30,weight:1.0},'Multi-lens far-seer.',8),
  printing_press: craft('printing_press','Printing Press','tool',null,false,{durability:60,weight:30.0},'Mechanical text reproduction.',8),
  advanced_forge: craft('advanced_forge','Advanced Forge','fire',null,false,{durability:200,cookingTool:true,warmth:5,weight:60.0},'Maximum temperature metalwork.',8),
  alloy_steel:    craft('alloy_steel','Alloy Steel','material',null,false,{durability:1,weight:1.0},'Advanced metal alloy.',8),
  concrete:       craft('concrete','Concrete','material',null,false,{durability:1,weight:3.0},'Volcanic ash cement mixture.',8),
  advanced_plate_armor: craft('advanced_plate_armor','Advanced Plate Armor','armor','torso',false,{defenseLevel:10,durability:100,weight:12.0},'Masterwork metal armor.',8),
  precision_tools: craft('precision_tools','Precision Tools','tool',null,false,{durability:60,toolType:'crafting',weight:2.0},'Set of fine instruments.',8),
  clockwork_mechanism: craft('clockwork_mechanism','Clockwork Mechanism','material',null,false,{durability:1,weight:0.5},'Intricate gear assembly.',8),
  surgical_tools: craft('surgical_tools','Surgical Tools','tool',null,false,{durability:40,healAmount:5,weight:1.0},'Medical precision instruments.',8),
  antiseptic:     craft('antiseptic','Antiseptic','medicine',null,false,{healAmount:4,durability:5,weight:0.2},'Distilled disinfectant.',8),
  porcelain:      craft('porcelain','Porcelain','material',null,false,{durability:1,weight:0.5},'Fine white ceramic.',8),
  advanced_compass: craft('advanced_compass','Advanced Compass','tool',null,false,{durability:60,weight:0.2},'Precision navigation instrument.',8),
  encyclopedia_tome: craft('encyclopedia_tome','Encyclopedia','tool',null,false,{durability:20,weight:1.0},'Comprehensive knowledge volume.',8),
  medicine_advanced: craft('medicine_advanced','Advanced Medicine','medicine',null,false,{healAmount:5,antidote:true,durability:3,weight:0.1},'Scientifically prepared treatment.',8),
  spyglass:       craft('spyglass','Spyglass','tool','rightHand',false,{durability:25,weight:0.3},'Compact telescope.',8),
  sextant:        craft('sextant','Sextant','tool',null,false,{durability:40,weight:0.5},'Celestial navigation tool.',8),
  barometer:      craft('barometer','Barometer','tool',null,false,{durability:20,weight:0.5},'Atmospheric pressure gauge.',8),
  thermometer:    craft('thermometer','Thermometer','tool',null,false,{durability:10,weight:0.1},'Temperature measuring device.',8),
  water_clock:    craft('water_clock','Water Clock','tool',null,false,{durability:30,weight:2.0},'Time measurement by water flow.',8),
  mechanical_lock: craft('mechanical_lock','Mechanical Lock','tool',null,false,{durability:50,weight:0.5},'Key-operated security device.',8),
  lighthouse:     craft('lighthouse','Lighthouse','structure',null,false,{durability:100,lightSource:true,lightRadius:10,weight:100.0},'Tall coastal light tower.',8),
  fortified_wall: craft('fortified_wall','Fortified Wall','structure',null,false,{defenseLevel:8,durability:150,weight:50.0},'Reinforced stone wall.',8),
  advanced_loom:  craft('advanced_loom','Advanced Loom','tool',null,false,{durability:60,weight:8.0},'Complex pattern weaving device.',8),
  cannon_small:   craft('cannon_small','Small Cannon','weapon',null,false,{attackLevel:10,durability:40,weight:50.0},'Gunpowder artillery piece.',8),
};

// ---------------------------------------------------------------------------
// PROCEDURAL GENERATION: Material-variant items
// Creates items for each (material, archetype) combo across tiers
// ---------------------------------------------------------------------------

const MATERIAL_TIERS = [
  { mat:'stone',   tier:2, atkMod:0, defMod:0, durMod:0, wtMod:0,   prefix:'Stone' },
  { mat:'bone',    tier:3, atkMod:0, defMod:0, durMod:-5,wtMod:-0.2, prefix:'Bone' },
  { mat:'copper',  tier:5, atkMod:2, defMod:1, durMod:20,wtMod:0.1,  prefix:'Copper' },
  { mat:'bronze',  tier:5, atkMod:3, defMod:2, durMod:30,wtMod:0.2,  prefix:'Bronze' },
  { mat:'iron',    tier:6, atkMod:4, defMod:3, durMod:50,wtMod:0.3,  prefix:'Iron' },
  { mat:'steel',   tier:6, atkMod:5, defMod:4, durMod:70,wtMod:0.1,  prefix:'Steel' },
  { mat:'tempered_steel', tier:7, atkMod:6, defMod:5, durMod:100,wtMod:0,  prefix:'Tempered Steel' },
  { mat:'alloy_steel',    tier:8, atkMod:7, defMod:6, durMod:130,wtMod:-0.1, prefix:'Alloy Steel' },
];

const ITEM_ARCHETYPES = [
  { base:'knife',     cat:'tool',   slot:'rightHand', two:false, atk:2, def:0, dur:30, wt:0.5,  sharp:3, tool:'cutting',   desc:'blade for cutting' },
  { base:'axe',       cat:'tool',   slot:'rightHand', two:true,  atk:3, def:0, dur:40, wt:1.5,  sharp:2, tool:'chopping',   desc:'axe for chopping' },
  { base:'pickaxe',   cat:'tool',   slot:'rightHand', two:true,  atk:2, def:0, dur:35, wt:1.8,  sharp:0, tool:'mining',     desc:'pick for mining' },
  { base:'hammer',    cat:'tool',   slot:'rightHand', two:false, atk:2, def:0, dur:45, wt:1.2,  sharp:0, tool:'hammering',  desc:'hammer for smithing' },
  { base:'chisel',    cat:'tool',   slot:'rightHand', two:false, atk:0, def:0, dur:25, wt:0.3,  sharp:2, tool:'carving',    desc:'chisel for fine work' },
  { base:'saw',       cat:'tool',   slot:'rightHand', two:true,  atk:1, def:0, dur:35, wt:1.0,  sharp:3, tool:'cutting',    desc:'toothed cutting blade' },
  { base:'sword',     cat:'weapon', slot:'rightHand', two:false, atk:5, def:1, dur:35, wt:1.5,  sharp:4, tool:null,         desc:'slashing blade weapon' },
  { base:'spear',     cat:'weapon', slot:'rightHand', two:true,  atk:4, def:0, dur:25, wt:1.2,  sharp:2, tool:null,         desc:'thrusting polearm' },
  { base:'shield',    cat:'armor',  slot:'leftHand',  two:false, atk:0, def:4, dur:35, wt:2.5,  sharp:0, tool:null,         desc:'defensive shield' },
  { base:'helmet',    cat:'armor',  slot:'head',      two:false, atk:0, def:3, dur:40, wt:1.5,  sharp:0, tool:null,         desc:'head protection' },
  { base:'chestplate',cat:'armor',  slot:'torso',     two:false, atk:0, def:5, dur:45, wt:4.0,  sharp:0, tool:null,         desc:'chest protection' },
  { base:'greaves',   cat:'armor',  slot:'leftLeg',   two:false, atk:0, def:2, dur:35, wt:1.5,  sharp:0, tool:null,         desc:'leg protection' },
  { base:'gauntlets', cat:'armor',  slot:'leftHand',  two:false, atk:0, def:2, dur:30, wt:0.8,  sharp:0, tool:null,         desc:'hand protection' },
  { base:'dagger',    cat:'weapon', slot:'rightHand', two:false, atk:3, def:0, dur:25, wt:0.4,  sharp:4, tool:'cutting',    desc:'small stabbing blade' },
  { base:'mace',      cat:'weapon', slot:'rightHand', two:false, atk:4, def:0, dur:40, wt:1.8,  sharp:0, tool:null,         desc:'heavy bludgeon weapon' },
  { base:'halberd',   cat:'weapon', slot:'rightHand', two:true,  atk:6, def:1, dur:35, wt:3.0,  sharp:3, tool:null,         desc:'axe-blade polearm' },
  { base:'arrowhead', cat:'material',slot:null,       two:false, atk:0, def:0, dur:5,  wt:0.05, sharp:3, tool:null,         desc:'projectile point' },
  { base:'needle',    cat:'tool',   slot:null,        two:false, atk:0, def:0, dur:20, wt:0.02, sharp:1, tool:'sewing',     desc:'sewing needle' },
  { base:'wire',      cat:'material',slot:null,       two:false, atk:0, def:0, dur:10, wt:0.1,  sharp:0, tool:null,         desc:'thin drawn strand' },
  { base:'nails',     cat:'material',slot:null,       two:false, atk:0, def:0, dur:50, wt:0.2,  sharp:0, tool:null,         desc:'fastening pins' },
  { base:'pot',       cat:'container',slot:null,      two:false, atk:0, def:0, dur:30, wt:1.5,  sharp:0, tool:null,         desc:'cooking vessel' },
  { base:'buckler',   cat:'armor',  slot:'leftHand',  two:false, atk:0, def:2, dur:30, wt:1.0,  sharp:0, tool:null,         desc:'small round shield' },
  { base:'bracers',   cat:'armor',  slot:'leftArm',   two:false, atk:0, def:2, dur:30, wt:0.5,  sharp:0, tool:null,         desc:'forearm guards' },
  { base:'boots',     cat:'armor',  slot:'leftLeg',   two:false, atk:0, def:1, dur:30, wt:1.0,  sharp:0, tool:null,         desc:'protective footwear' },
];

// Generate all material variants
function generateMaterialVariants() {
  const items = {};
  const skipExisting = new Set(Object.keys(CRAFTED_ITEMS_BASE));

  for (const mt of MATERIAL_TIERS) {
    // Skip stone/bone for most archetypes as they're already hand-written or don't make sense
    const archetypes = mt.mat === 'stone' || mt.mat === 'bone'
      ? ITEM_ARCHETYPES.filter(a => !['chestplate','gauntlets','greaves','boots','bracers','buckler','mace','halberd','wire','nails','pot','saw','dagger'].includes(a.base))
      : ITEM_ARCHETYPES;

    for (const arch of archetypes) {
      const id = `${mt.mat}_${arch.base}`;
      if (skipExisting.has(id)) continue; // don't overwrite hand-written items

      const atk = Math.max(0, arch.atk + mt.atkMod);
      const def = Math.max(0, arch.def + mt.defMod);
      const dur = Math.max(5, arch.dur + mt.durMod);
      const wt = Math.max(0.01, +(arch.wt + mt.wtMod).toFixed(2));

      const props = {
        attackLevel: atk,
        defenseLevel: def,
        durability: dur,
        sharpness: arch.sharp,
        toolType: arch.tool,
        weight: wt,
      };

      if (arch.base === 'pot') {
        props.containerSize = 5;
        props.waterContainer = true;
        props.waterCapacity = 3;
        props.cookingTool = true;
      }

      items[id] = craft(
        id,
        `${mt.prefix} ${arch.base.charAt(0).toUpperCase() + arch.base.slice(1).replace(/_/g,' ')}`,
        arch.cat, arch.slot, arch.two, props,
        `${mt.prefix} ${arch.desc}.`,
        mt.tier
      );
    }
  }
  return items;
}

// Additional generated items: clothing variants, food variants, medicine variants, structure variants
function generateAdditionalItems() {
  const items = {};

  // Clothing by material
  const clothMats = [
    { id:'grass', name:'Grass', tier:1, warm:0, def:0, dur:5, wt:0.1 },
    { id:'bark', name:'Bark', tier:2, warm:0, def:1, dur:10, wt:0.3 },
    { id:'hide', name:'Hide', tier:3, warm:1, def:2, dur:20, wt:0.8 },
    { id:'fur', name:'Fur', tier:3, warm:3, def:1, dur:20, wt:1.0 },
    { id:'leather', name:'Leather', tier:3, warm:1, def:3, dur:30, wt:0.6 },
    { id:'cloth', name:'Cloth', tier:4, warm:1, def:1, dur:15, wt:0.3 },
    { id:'padded', name:'Padded', tier:4, warm:2, def:2, dur:20, wt:0.5 },
    { id:'silk', name:'Silk', tier:5, warm:1, def:1, dur:15, wt:0.2 },
    { id:'wool', name:'Wool', tier:4, warm:4, def:1, dur:20, wt:0.5 },
    { id:'chainmail', name:'Chainmail', tier:6, warm:0, def:5, dur:60, wt:3.0 },
    { id:'plate', name:'Plate', tier:7, warm:0, def:7, dur:80, wt:5.0 },
  ];

  const clothSlots = [
    { base:'tunic', slot:'torso', wmult:1.0, dmult:1.0 },
    { base:'pants', slot:'leftLeg', wmult:0.8, dmult:0.8 },
    { base:'hat', slot:'head', wmult:0.5, dmult:0.5 },
    { base:'gloves', slot:'leftHand', wmult:0.3, dmult:0.4 },
    { base:'cloak', slot:'torso', wmult:1.2, dmult:0.8 },
    { base:'vest', slot:'torso', wmult:0.7, dmult:0.7 },
    { base:'hood', slot:'head', wmult:0.4, dmult:0.5 },
  ];

  const skipExisting = new Set(Object.keys(CRAFTED_ITEMS_BASE));

  for (const cm of clothMats) {
    for (const cs of clothSlots) {
      // Skip nonsensical combos
      if ((cm.id === 'chainmail' || cm.id === 'plate') && ['cloak','vest','hood'].includes(cs.base)) continue;
      if (cm.id === 'grass' && ['cloak','vest','hood','pants','gloves'].includes(cs.base)) continue;

      const id = `${cm.id}_${cs.base}`;
      if (skipExisting.has(id)) continue;

      items[id] = craft(id,
        `${cm.name} ${cs.base.charAt(0).toUpperCase() + cs.base.slice(1)}`,
        cm.def > 3 ? 'armor' : 'clothing', cs.slot, false,
        {
          defenseLevel: Math.round(cm.def * cs.dmult),
          warmth: Math.round(cm.warm * cs.wmult),
          durability: cm.dur,
          weight: +(cm.wt * cs.wmult).toFixed(2),
        },
        `${cm.name} ${cs.base}.`,
        cm.tier
      );
    }
  }

  // Prepared food variants
  const foods = [
    { id:'grilled_mushroom',name:'Grilled Mushroom',heal:1,tier:2 },
    { id:'roasted_nuts',name:'Roasted Nuts',heal:2,tier:2 },
    { id:'seaweed_wrap',name:'Seaweed Wrap',heal:2,tier:2 },
    { id:'fruit_salad',name:'Fruit Salad',heal:2,tier:2 },
    { id:'honey_cake',name:'Honey Cake',heal:3,tier:3 },
    { id:'fish_stew',name:'Fish Stew',heal:4,tier:3 },
    { id:'meat_jerky',name:'Meat Jerky',heal:3,tier:3 },
    { id:'pemmican',name:'Pemmican',heal:4,tier:3 },
    { id:'hardtack',name:'Hardtack',heal:2,tier:3 },
    { id:'porridge',name:'Porridge',heal:2,tier:3 },
    { id:'roasted_insect',name:'Roasted Insects',heal:1,tier:2 },
    { id:'egg_omelette',name:'Egg Omelette',heal:3,tier:3 },
    { id:'vegetable_soup',name:'Vegetable Soup',heal:3,tier:3 },
    { id:'bread_loaf',name:'Bread Loaf',heal:3,tier:4 },
    { id:'cheese',name:'Cheese',heal:3,tier:4 },
    { id:'pickled_vegetables',name:'Pickled Vegetables',heal:2,tier:4 },
    { id:'dried_fruit',name:'Dried Fruit',heal:2,tier:3 },
    { id:'coconut_milk',name:'Coconut Milk',heal:2,tier:2 },
    { id:'maple_syrup',name:'Maple Syrup',heal:1,tier:3 },
    { id:'fermented_drink',name:'Fermented Drink',heal:1,tier:4 },
    { id:'wine',name:'Wine',heal:1,tier:5 },
    { id:'distilled_spirits',name:'Distilled Spirits',heal:1,tier:7 },
    { id:'salted_meat',name:'Salted Meat',heal:3,tier:3 },
    { id:'salted_fish',name:'Salted Fish',heal:3,tier:3 },
    { id:'trail_mix',name:'Trail Mix',heal:3,tier:3 },
    { id:'energy_bar',name:'Energy Bar',heal:4,tier:4 },
  ];

  for (const f of foods) {
    if (skipExisting.has(f.id)) continue;
    items[f.id] = craft(f.id,f.name,'food_prepared',null,false,{healAmount:f.heal,durability:1,weight:0.2},f.name+'.',f.tier);
  }

  // Medicine variants
  const meds = [
    { id:'fever_remedy',name:'Fever Remedy',heal:2,tier:3 },
    { id:'burn_salve',name:'Burn Salve',heal:2,tier:3 },
    { id:'wound_compress',name:'Wound Compress',heal:2,tier:3 },
    { id:'herbal_tincture',name:'Herbal Tincture',heal:3,tier:4 },
    { id:'disinfectant',name:'Disinfectant',heal:2,tier:5 },
    { id:'analgesic',name:'Analgesic',heal:3,tier:5 },
    { id:'anti_inflammatory',name:'Anti-Inflammatory',heal:3,tier:5 },
    { id:'blood_clotter',name:'Blood Clotter',heal:4,tier:6 },
    { id:'bone_setter',name:'Bone Setter',heal:3,tier:4 },
    { id:'parasite_cure',name:'Parasite Cure',heal:2,tier:4,antidote:true },
    { id:'infection_cure',name:'Infection Cure',heal:3,tier:5 },
    { id:'strong_antidote',name:'Strong Antidote',heal:3,tier:5,antidote:true },
    { id:'restorative_elixir',name:'Restorative Elixir',heal:5,tier:7 },
    { id:'surgical_kit',name:'Surgical Kit',heal:5,tier:8 },
  ];

  for (const m of meds) {
    if (skipExisting.has(m.id)) continue;
    items[m.id] = craft(m.id,m.name,'medicine',null,false,{healAmount:m.heal,antidote:m.antidote||false,durability:m.antidote?1:3,weight:0.1},m.name+'.',m.tier);
  }

  // Structure variants
  const structs = [
    { id:'stone_bridge',name:'Stone Bridge',tier:4,dur:80,def:0,wt:40 },
    { id:'wooden_bridge',name:'Wooden Bridge',tier:4,dur:40,def:0,wt:20 },
    { id:'raised_platform',name:'Raised Platform',tier:4,dur:40,def:0,wt:15 },
    { id:'dock',name:'Dock',tier:4,dur:35,def:0,wt:20 },
    { id:'irrigation_channel',name:'Irrigation Channel',tier:4,dur:30,def:0,wt:10 },
    { id:'root_cellar',name:'Root Cellar',tier:4,dur:50,def:0,wt:20 },
    { id:'storage_shed',name:'Storage Shed',tier:4,dur:40,def:0,wt:15 },
    { id:'watchtower',name:'Watchtower',tier:4,dur:50,def:0,wt:25 },
    { id:'stone_house',name:'Stone House',tier:5,dur:100,def:5,wt:60 },
    { id:'greenhouse',name:'Greenhouse',tier:7,dur:30,def:0,wt:20 },
    { id:'workshop',name:'Workshop',tier:5,dur:60,def:0,wt:25 },
    { id:'granary',name:'Granary',tier:4,dur:40,def:0,wt:15 },
    { id:'smokehouse',name:'Smokehouse',tier:4,dur:40,def:0,wt:15 },
    { id:'kiln_charcoal',name:'Charcoal Kiln',tier:4,dur:50,def:0,wt:15 },
    { id:'clay_pipe',name:'Clay Pipe Section',tier:4,dur:20,def:0,wt:3 },
    { id:'metal_pipe',name:'Metal Pipe Section',tier:6,dur:50,def:0,wt:5 },
    { id:'windmill',name:'Windmill',tier:7,dur:60,def:0,wt:40 },
    { id:'waterwheel',name:'Waterwheel',tier:7,dur:60,def:0,wt:35 },
    { id:'stone_tower',name:'Stone Tower',tier:6,dur:100,def:6,wt:80 },
    { id:'drawbridge',name:'Drawbridge',tier:7,dur:60,def:3,wt:40 },
  ];

  for (const s of structs) {
    if (skipExisting.has(s.id)) continue;
    items[s.id] = craft(s.id,s.name,'structure',null,false,{defenseLevel:s.def,durability:s.dur,weight:s.wt},s.name+'.',s.tier);
  }

  // Trap variants
  const traps = [
    { id:'spring_trap',name:'Spring Trap',tier:4,dur:15,wt:1.0 },
    { id:'cage_trap',name:'Cage Trap',tier:4,dur:20,wt:3.0 },
    { id:'net_trap',name:'Net Trap',tier:3,dur:8,wt:1.0 },
    { id:'tripwire',name:'Tripwire',tier:3,dur:5,wt:0.3 },
    { id:'bear_trap',name:'Bear Trap',tier:6,dur:30,wt:5.0 },
    { id:'alarm_trap',name:'Alarm Trap',tier:4,dur:10,wt:0.5 },
    { id:'smoke_trap',name:'Smoke Trap',tier:5,dur:5,wt:1.0 },
    { id:'spike_trap',name:'Spike Trap',tier:3,dur:10,wt:2.0 },
    { id:'water_trap',name:'Water Trap',tier:4,dur:10,wt:2.0 },
    { id:'explosive_trap',name:'Explosive Trap',tier:8,dur:3,wt:1.0 },
  ];

  for (const t of traps) {
    if (skipExisting.has(t.id)) continue;
    items[t.id] = craft(t.id,t.name,'trap',null,false,{durability:t.dur,weight:t.wt},t.name+'.',t.tier);
  }

  // Container variants
  const containers = [
    { id:'hide_sack',name:'Hide Sack',tier:3,cap:8,water:false,wc:0,dur:20,wt:0.4 },
    { id:'large_basket',name:'Large Basket',tier:3,cap:12,water:false,wc:0,dur:20,wt:0.6 },
    { id:'wooden_chest',name:'Wooden Chest',tier:4,cap:20,water:false,wc:0,dur:40,wt:5.0 },
    { id:'wooden_barrel',name:'Wooden Barrel',tier:4,cap:15,water:true,wc:8,dur:35,wt:4.0 },
    { id:'clay_amphora',name:'Clay Amphora',tier:3,cap:6,water:true,wc:5,dur:10,wt:2.0 },
    { id:'metal_chest',name:'Metal Chest',tier:6,cap:25,water:false,wc:0,dur:80,wt:10.0 },
    { id:'glass_jar',name:'Glass Jar',tier:7,cap:3,water:true,wc:2,dur:5,wt:0.3 },
    { id:'ceramic_jar',name:'Ceramic Jar',tier:5,cap:5,water:true,wc:4,dur:15,wt:1.0 },
    { id:'large_clay_pot',name:'Large Clay Pot',tier:3,cap:10,water:true,wc:6,dur:15,wt:3.0 },
    { id:'iron_flask',name:'Iron Flask',tier:6,cap:1,water:true,wc:2,dur:50,wt:0.5 },
    { id:'travel_pack',name:'Travel Pack',tier:4,cap:18,water:false,wc:0,dur:35,wt:1.0 },
    { id:'saddlebag',name:'Saddlebag',tier:4,cap:14,water:false,wc:0,dur:30,wt:1.5 },
    { id:'medicine_pouch',name:'Medicine Pouch',tier:3,cap:6,water:false,wc:0,dur:20,wt:0.2 },
    { id:'tool_belt',name:'Tool Belt',tier:4,cap:6,water:false,wc:0,dur:25,wt:0.3 },
    { id:'quiver_large',name:'Large Quiver',tier:4,cap:20,water:false,wc:0,dur:25,wt:0.5 },
  ];

  for (const c of containers) {
    if (skipExisting.has(c.id)) continue;
    items[c.id] = craft(c.id,c.name,'container',null,false,{containerSize:c.cap,waterContainer:c.water,waterCapacity:c.wc,durability:c.dur,weight:c.wt},c.name+'.',c.tier);
  }

  // Light sources
  const lights = [
    { id:'lantern_copper',name:'Copper Lantern',tier:5,dur:40,lr:3,warm:1,wt:0.8 },
    { id:'chandelier',name:'Chandelier',tier:6,dur:50,lr:4,warm:2,wt:5.0 },
    { id:'signal_lamp',name:'Signal Lamp',tier:7,dur:30,lr:5,warm:1,wt:1.0 },
    { id:'street_lamp',name:'Street Lamp',tier:7,dur:60,lr:4,warm:1,wt:10.0 },
    { id:'miners_lamp',name:"Miner's Lamp",tier:6,dur:30,lr:2,warm:0,wt:0.5 },
  ];

  for (const l of lights) {
    if (skipExisting.has(l.id)) continue;
    items[l.id] = craft(l.id,l.name,'tool',null,false,{durability:l.dur,lightSource:true,lightRadius:l.lr,warmth:l.warm,weight:l.wt},l.name+'.',l.tier);
  }

  // Musical instruments / utility
  const utils = [
    { id:'war_horn',name:'War Horn',tier:3,dur:20,wt:0.5 },
    { id:'whistle',name:'Whistle',tier:2,dur:15,wt:0.05 },
    { id:'drum_large',name:'Large Drum',tier:4,dur:25,wt:3.0 },
    { id:'lyre',name:'Lyre',tier:5,dur:20,wt:0.5 },
    { id:'signaling_mirror',name:'Signaling Mirror',tier:5,dur:10,wt:0.2 },
    { id:'flag',name:'Flag',tier:4,dur:10,wt:0.3 },
    { id:'rope_ladder',name:'Rope Ladder',tier:3,dur:15,wt:1.5 },
    { id:'grapple_rope',name:'Grapple Rope',tier:4,dur:15,wt:1.0 },
    { id:'fishing_line',name:'Fishing Line',tier:3,dur:10,wt:0.05 },
    { id:'map_scroll',name:'Map Scroll',tier:7,dur:10,wt:0.1 },
    { id:'writing_set',name:'Writing Set',tier:7,dur:15,wt:0.3 },
    { id:'surveying_tools',name:'Surveying Tools',tier:7,dur:25,wt:1.0 },
    { id:'navigation_kit',name:'Navigation Kit',tier:8,dur:30,wt:0.5 },
  ];

  for (const u of utils) {
    if (skipExisting.has(u.id)) continue;
    items[u.id] = craft(u.id,u.name,'tool',null,false,{durability:u.dur,weight:u.wt},u.name+'.',u.tier);
  }

  return items;
}

// Combine everything
const _materialVariants = generateMaterialVariants();
const _additionalItems = generateAdditionalItems();

export const CRAFTED_ITEMS = { ...CRAFTED_ITEMS_BASE, ..._materialVariants, ..._additionalItems };

// Count for verification
const _ciCount = Object.keys(CRAFTED_ITEMS).length;
const _rmCount = Object.keys(RAW_MATERIALS).length;
if (typeof console !== 'undefined') {
  console.log(`[Aftermath] Loaded ${_rmCount} raw materials, ${_ciCount} crafted items`);
}
