// =============================================================================
// Aftermath - Crafting Recipes & Technology Tree (700+ recipes, 8 tiers)
// =============================================================================

function recipe(id, name, ingredients, toolRequired, nearRequired, result, skillLevel, description, category, techTier) {
  return { id, name, ingredients, toolRequired, nearRequired, result, skillLevel, description, category, techTier };
}

// Shorthand helpers
const ing = (itemId, count = 1) => ({ itemId, count });
const res = (itemId, count = 1) => ({ itemId, count });

// ---------------------------------------------------------------------------
// TIER 1 - PRIMITIVE (no tools, ~50 recipes)
// ---------------------------------------------------------------------------
const TIER_1 = {
  r_sharp_stone:          recipe('r_sharp_stone','Knap Sharp Stone',[ing('flint',2)],null,null,res('sharp_stone'),0,'Smash two flints together.','tools',1),
  r_sharp_stone_granite:  recipe('r_sharp_stone_granite','Knap Sharp Stone (Granite)',[ing('granite',2)],null,null,res('sharp_stone'),0,'Bash granite rocks together.','tools',1),
  r_sharp_stone_obsidian: recipe('r_sharp_stone_obsidian','Knap Sharp Stone (Obsidian)',[ing('obsidian',1),ing('cobblestone',1)],null,null,res('sharp_stone',2),0,'Fracture obsidian for superior edges.','tools',1),
  r_wooden_stick:         recipe('r_wooden_stick','Break Stick',[ing('wooden_stick',1)],null,null,res('wooden_stick_crafted'),0,'Break to size.','tools',1),
  r_pointed_stick:        recipe('r_pointed_stick','Sharpen Stick',[ing('wooden_stick',1),ing('sharp_stone',1)],null,null,res('pointed_stick'),0,'Carve a point with sharp stone.','weapons',1),
  r_wooden_club:          recipe('r_wooden_club','Wooden Club',[ing('hardwood_branch',1)],null,null,res('wooden_club'),0,'A sturdy branch used as a club.','weapons',1),
  r_throwing_rock:        recipe('r_throwing_rock','Shape Throwing Rock',[ing('cobblestone',1)],null,null,res('throwing_rock',2),0,'Select and shape rounded stones.','weapons',1),
  r_tinder_bundle:        recipe('r_tinder_bundle','Make Tinder Bundle',[ing('dry_grass',3),ing('bark_shavings',2)],null,null,res('tinder_bundle'),0,'Gather dry materials for fire starting.','fire',1),
  r_tinder_bundle_moss:   recipe('r_tinder_bundle_moss','Make Tinder Bundle (Moss)',[ing('moss',3),ing('bark_strip',2)],null,null,res('tinder_bundle'),0,'Moss and bark tinder.','fire',1),
  r_tinder_bundle_fungus: recipe('r_tinder_bundle_fungus','Make Tinder Bundle (Fungus)',[ing('tinder_fungus',2),ing('dry_grass',2)],null,null,res('tinder_bundle'),0,'Fire fungus tinder.','fire',1),
  r_grass_bundle:         recipe('r_grass_bundle','Bundle Grass',[ing('plant_fiber',5)],null,null,res('grass_bundle'),0,'Bundle of dry grass for fuel.','fire',1),
  r_reed_bundle:          recipe('r_reed_bundle','Bundle Reeds',[ing('reed',5)],null,null,res('reed_bundle'),0,'Bundle of reeds.','fire',1),
  r_grass_mat:            recipe('r_grass_mat','Weave Grass Mat',[ing('plant_fiber',8)],null,null,res('grass_mat'),0,'Weave a simple mat.','shelter',1),
  r_leaf_cup:             recipe('r_leaf_cup','Fold Leaf Cup',[ing('plant_fiber',2),ing('resin',1)],null,null,res('leaf_cup'),0,'Folded sealed leaf cup.','containers',1),
  r_leaf_wrap:            recipe('r_leaf_wrap','Make Leaf Wrap',[ing('plant_fiber',3)],null,null,res('leaf_wrap'),0,'Large leaves for wrapping.','containers',1),
  r_bark_tray:            recipe('r_bark_tray','Shape Bark Tray',[ing('bark_strip',3)],null,null,res('bark_tray'),0,'Curved bark holding items.','containers',1),
  r_bark_strip:           recipe('r_bark_strip','Peel Bark',[ing('birch_wood',1)],null,null,res('bark_strip_crafted',3),0,'Peel strips from bark.','materials',1),
  r_bark_strip_oak:       recipe('r_bark_strip_oak','Peel Oak Bark',[ing('oak_wood',1)],null,null,res('bark_strip_crafted',2),0,'Strip bark from oak.','materials',1),
  r_vine_rope:            recipe('r_vine_rope','Twist Vine Rope',[ing('vine',3)],null,null,res('vine_rope'),0,'Twist vines into crude rope.','rope',1),
  r_pebble_sling:         recipe('r_pebble_sling','Make Sling',[ing('plant_fiber',3),ing('animal_hide',1)],null,null,res('pebble_sling'),0,'Braided fiber sling.','weapons',1),
  r_mud_brick:            recipe('r_mud_brick','Make Mud Brick',[ing('clay',1),ing('dry_grass',1)],null,null,res('mud_brick',2),0,'Shaped sun-dried mud.','structures',1),
  r_clay_lump:            recipe('r_clay_lump','Shape Clay',[ing('clay',1),ing('fresh_water',1)],null,null,res('clay_lump',2),0,'Wet clay ready for shaping.','materials',1),
  r_stone_weight:         recipe('r_stone_weight','Shape Weight',[ing('granite',1)],null,null,res('stone_weight'),0,'Heavy stone for anchoring.','tools',1),
  r_digging_stick:        recipe('r_digging_stick','Make Digging Stick',[ing('hardwood_branch',1),ing('sharp_stone',1)],null,null,res('digging_stick'),0,'Hardened digging tool.','tools',1),
  r_moss_bandage:         recipe('r_moss_bandage','Make Moss Bandage',[ing('moss',2),ing('plant_fiber',1)],null,null,res('moss_bandage'),0,'Antiseptic moss compress.','medicine',1),
  r_grass_skirt:          recipe('r_grass_skirt','Weave Grass Skirt',[ing('plant_fiber',10)],null,null,res('grass_skirt'),0,'Simple grass covering.','armor',1),
  r_headband:             recipe('r_headband','Make Headband',[ing('plant_fiber',3)],null,null,res('headband'),0,'Simple fiber headband.','armor',1),
  r_fire_plow:            recipe('r_fire_plow','Make Fire Plow',[ing('hardwood_branch',1),ing('pine_wood',1)],null,null,res('fire_plow'),0,'Friction fire starting.','fire',1),
  r_fire_plow_alt:        recipe('r_fire_plow_alt','Make Fire Plow (Bamboo)',[ing('bamboo',2)],null,null,res('fire_plow'),0,'Bamboo friction fire starter.','fire',1),
};

// ---------------------------------------------------------------------------
// TIER 2 - STONE AGE (~90 recipes)
// ---------------------------------------------------------------------------
const TIER_2 = {
  r_stone_knife:    recipe('r_stone_knife','Stone Knife',[ing('sharp_stone'),ing('wooden_stick'),ing('plant_fiber',2)],null,null,res('stone_knife'),0,'Bind sharp stone to handle.','tools',2),
  r_stone_axe:      recipe('r_stone_axe','Stone Axe',[ing('granite'),ing('wooden_stick'),ing('plant_fiber',2)],null,null,res('stone_axe'),0,'Axe head bound to handle.','tools',2),
  r_stone_axe_flint:recipe('r_stone_axe_flint','Stone Axe (Flint)',[ing('flint'),ing('wooden_stick'),ing('plant_fiber',2)],null,null,res('stone_axe'),0,'Flint axe head variant.','tools',2),
  r_stone_pickaxe:  recipe('r_stone_pickaxe','Stone Pickaxe',[ing('flint'),ing('hardwood_branch'),ing('plant_fiber',3)],null,null,res('stone_pickaxe'),1,'Mining pickaxe.','tools',2),
  r_stone_hammer:   recipe('r_stone_hammer','Stone Hammer',[ing('cobblestone'),ing('wooden_stick'),ing('plant_fiber',2)],null,null,res('stone_hammer'),0,'Round stone on handle.','tools',2),
  r_stone_chisel:   recipe('r_stone_chisel','Stone Chisel',[ing('flint'),ing('wooden_stick')],null,null,res('stone_chisel'),1,'Narrow flint point.','tools',2),
  r_stone_scraper:  recipe('r_stone_scraper','Stone Scraper',[ing('flint')],null,null,res('stone_scraper'),0,'Flat scraping edge.','tools',2),
  r_stone_awl:      recipe('r_stone_awl','Stone Awl',[ing('flint'),ing('animal_bone')],null,null,res('stone_awl'),1,'Sharp piercing point.','tools',2),
  r_stone_mortar:   recipe('r_stone_mortar','Stone Mortar',[ing('granite',2)],'stone_hammer',null,res('stone_mortar'),1,'Hollow stone bowl.','tools',2),
  r_stone_pestle:   recipe('r_stone_pestle','Stone Pestle',[ing('granite')],'stone_hammer',null,res('stone_pestle'),0,'Grinding hand stone.','tools',2),
  r_grinding_stone: recipe('r_grinding_stone','Grinding Stone',[ing('sandstone',2)],null,null,res('grinding_stone'),1,'Flat milling surface.','tools',2),
  r_stone_sickle:   recipe('r_stone_sickle','Stone Sickle',[ing('slate'),ing('wooden_stick'),ing('plant_fiber')],null,null,res('stone_sickle'),1,'Curved harvesting blade.','tools',2),
  r_stone_hoe:      recipe('r_stone_hoe','Stone Hoe',[ing('slate'),ing('wooden_stick'),ing('plant_fiber',2)],null,null,res('stone_hoe'),1,'Flat blade for tilling.','tools',2),
  r_stone_adze:     recipe('r_stone_adze','Stone Adze',[ing('basalt'),ing('wooden_stick'),ing('plant_fiber',2)],null,null,res('stone_adze'),1,'Angled chopping blade.','tools',2),
  r_stone_bowl:     recipe('r_stone_bowl','Stone Bowl',[ing('soapstone')],'stone_hammer',null,res('stone_bowl'),1,'Carved stone bowl.','containers',2),
  r_stone_shovel:   recipe('r_stone_shovel','Stone Shovel',[ing('slate'),ing('hardwood_branch'),ing('plant_fiber',2)],null,null,res('stone_shovel'),1,'Flat stone spade.','tools',2),
  r_stone_spear:    recipe('r_stone_spear','Stone Spear',[ing('sharp_stone'),ing('wooden_stick',2),ing('plant_fiber',2)],null,null,res('stone_spear'),0,'Stone-tipped spear.','weapons',2),
  r_sling:          recipe('r_sling','Sling',[ing('plant_fiber',4),ing('animal_hide')],null,null,res('sling'),0,'Improved braided sling.','weapons',2),
  r_whistle:        recipe('r_whistle','Whistle',[ing('reed')],'stone_knife',null,res('whistle'),1,'Reed whistle.','tools',2),
  r_fire_drill_kit: recipe('r_fire_drill_kit','Fire Drill Kit',[ing('hardwood_branch'),ing('wooden_stick'),ing('bark_strip')],null,null,res('fire_drill_kit'),1,'Spindle and board.','fire',2),
  r_fire_bow:       recipe('r_fire_bow','Fire Bow',[ing('wooden_stick'),ing('plant_fiber',2),ing('hardwood_branch')],null,null,res('fire_bow'),1,'Bow-driven fire drill.','fire',2),
  r_fire_pit:       recipe('r_fire_pit','Fire Pit',[ing('cobblestone',5),ing('tinder_bundle'),ing('fire_drill_kit')],null,null,res('fire_pit'),1,'Stone-ringed campfire.','fire',2),
  r_fire_pit_spark: recipe('r_fire_pit_spark','Fire Pit (Spark)',[ing('cobblestone',5),ing('tinder_bundle'),ing('flint'),ing('pyrite')],null,null,res('fire_pit'),1,'Spark-started campfire.','fire',2),
  r_fire_pit_quartz:recipe('r_fire_pit_quartz','Fire Pit (Quartz Spark)',[ing('cobblestone',5),ing('tinder_bundle'),ing('quartz',2)],null,null,res('fire_pit'),1,'Quartz-sparked campfire.','fire',2),
  r_torch:          recipe('r_torch','Torch',[ing('wooden_stick'),ing('resin'),ing('plant_fiber')],null,'fire',res('torch'),0,'Resin-soaked light source.','fire',2),
  r_torch_fat:      recipe('r_torch_fat','Torch (Fat)',[ing('wooden_stick'),ing('animal_fat'),ing('plant_fiber')],null,'fire',res('torch'),0,'Fat-fueled torch.','fire',2),
  r_stone_lamp:     recipe('r_stone_lamp','Stone Lamp',[ing('soapstone'),ing('animal_fat'),ing('plant_fiber')],'stone_chisel',null,res('stone_lamp'),1,'Fat-burning stone lamp.','fire',2),
  r_grass_rope:     recipe('r_grass_rope','Grass Rope',[ing('plant_fiber',6)],null,null,res('grass_rope'),0,'Twisted fiber rope.','rope',2),
  r_bark_rope:      recipe('r_bark_rope','Bark Rope',[ing('bark_strip',4)],null,null,res('bark_rope'),0,'Braided bark rope.','rope',2),
  r_bark_container: recipe('r_bark_container','Bark Container',[ing('bark_strip',3),ing('plant_fiber',2)],null,null,res('bark_container'),0,'Folded bark storage.','containers',2),
  r_woven_mat:      recipe('r_woven_mat','Woven Mat',[ing('reed',10)],null,null,res('woven_mat'),0,'Tightly woven reed mat.','shelter',2),
  r_drying_rack:    recipe('r_drying_rack','Drying Rack',[ing('wooden_stick',4),ing('grass_rope',2)],null,null,res('drying_rack'),0,'Frame for drying food.','structures',2),
  r_smoking_rack:   recipe('r_smoking_rack','Smoking Rack',[ing('wooden_stick',4),ing('grass_rope',2)],null,'fire',res('smoking_rack'),1,'Smoking frame above fire.','structures',2),
  r_simple_net:     recipe('r_simple_net','Simple Net',[ing('grass_rope',3)],null,null,res('simple_net'),1,'Basic rope net.','tools',2),
  r_arm_wraps:      recipe('r_arm_wraps','Arm Wraps',[ing('plant_fiber',6)],null,null,res('arm_wraps'),0,'Wrapped arm protection.','armor',2),
  r_leg_wraps:      recipe('r_leg_wraps','Leg Wraps',[ing('plant_fiber',8)],null,null,res('leg_wraps'),0,'Wrapped leg protection.','armor',2),
  r_woven_sandals:  recipe('r_woven_sandals','Woven Sandals',[ing('plant_fiber',6),ing('bark_strip',2)],null,null,res('woven_sandals'),0,'Simple grass sandals.','armor',2),
  r_bark_hat:       recipe('r_bark_hat','Bark Hat',[ing('bark_strip',4)],null,null,res('bark_hat'),0,'Bark sun hat.','armor',2),
  r_fur_wrap:       recipe('r_fur_wrap','Fur Wrap',[ing('fur_hide')],null,null,res('fur_wrap'),0,'Draped fur.','armor',2),
  r_cooked_meat:    recipe('r_cooked_meat','Cook Meat',[ing('raw_meat')],null,'fire',res('cooked_meat'),0,'Roast meat over fire.','food',2),
  r_cooked_fish:    recipe('r_cooked_fish','Cook Fish',[ing('raw_fish')],null,'fire',res('cooked_fish'),0,'Roast fish over fire.','food',2),
  r_roasted_roots:  recipe('r_roasted_roots','Roast Roots',[ing('tuber',2)],null,'fire',res('roasted_roots'),0,'Fire-roast tubers.','food',2),
  r_boiled_egg:     recipe('r_boiled_egg','Boil Egg',[ing('bird_egg'),ing('fresh_water')],'clay_pot','fire',res('boiled_egg'),0,'Hard-boil egg.','food',2),
  r_flatbread:      recipe('r_flatbread','Make Flatbread',[ing('ground_grain'),ing('fresh_water')],null,'fire',res('flatbread'),1,'Simple flat bread.','food',2),
  r_ground_grain:   recipe('r_ground_grain','Grind Grain',[ing('wild_grain',3)],'grinding_stone',null,res('ground_grain',2),0,'Mill grain to flour.','food',2),
  r_berry_mash:     recipe('r_berry_mash','Mash Berries',[ing('berry',3)],null,null,res('berry_mash'),0,'Crushed berry paste.','food',2),
  r_nut_butter:     recipe('r_nut_butter','Make Nut Butter',[ing('nuts',3)],'stone_mortar',null,res('nut_butter'),0,'Ground nut paste.','food',2),
  r_herb_tea:       recipe('r_herb_tea','Brew Herb Tea',[ing('medicinal_herb'),ing('fresh_water')],'clay_pot','fire',res('herb_tea'),0,'Herbal infusion.','food',2),
  r_dried_meat:     recipe('r_dried_meat','Dry Meat',[ing('raw_meat',2)],null,'fire',res('dried_meat',2),0,'Slow-dry near fire.','food',2),
  r_dried_fish:     recipe('r_dried_fish','Dry Fish',[ing('raw_fish',2)],null,'fire',res('dried_fish',2),0,'Air-dry near fire.','food',2),
  r_smoked_meat:    recipe('r_smoked_meat','Smoke Meat',[ing('raw_meat',2)],'smoking_rack','fire',res('smoked_meat',2),1,'Smoke-preserve meat.','food',2),
  r_smoked_fish:    recipe('r_smoked_fish','Smoke Fish',[ing('raw_fish',2)],'smoking_rack','fire',res('smoked_fish',2),1,'Smoke-preserve fish.','food',2),
  r_fish_oil:       recipe('r_fish_oil','Render Fish Oil',[ing('raw_fish',3)],'clay_pot','fire',res('fish_oil'),1,'Extract fish fat.','food',2),
  r_bone_broth:     recipe('r_bone_broth','Bone Broth',[ing('animal_bone',3),ing('fresh_water')],'clay_pot','fire',res('bone_broth'),1,'Nutritious bone soup.','food',2),
  r_roasted_nuts:   recipe('r_roasted_nuts','Roast Nuts',[ing('nuts',3)],null,'fire',res('roasted_nuts'),0,'Fire-roasted nuts.','food',2),
  r_grilled_mushroom:recipe('r_grilled_mushroom','Grill Mushroom',[ing('mushroom',2)],null,'fire',res('grilled_mushroom'),0,'Fire-grilled fungi.','food',2),
  r_roasted_insect: recipe('r_roasted_insect','Roast Insects',[ing('insect_larva',3)],null,'fire',res('roasted_insect'),0,'Crunchy protein.','food',2),
  r_seaweed_wrap:   recipe('r_seaweed_wrap','Seaweed Wrap',[ing('seaweed',2),ing('raw_fish')],null,null,res('seaweed_wrap'),0,'Fish wrapped in seaweed.','food',2),
  r_coconut_milk:   recipe('r_coconut_milk','Open Coconut',[ing('coconut')],'sharp_stone',null,res('coconut_milk'),0,'Crack open for milk.','food',2),
  r_fruit_salad:    recipe('r_fruit_salad','Fruit Salad',[ing('berry',3),ing('nuts')],null,null,res('fruit_salad'),0,'Mixed fruits and nuts.','food',2),
  r_ash_paste:      recipe('r_ash_paste','Make Ash Paste',[ing('charcoal'),ing('fresh_water')],null,null,res('ash_paste'),0,'Antiseptic ash mix.','medicine',2),
  r_herbal_poultice:recipe('r_herbal_poultice','Herbal Poultice',[ing('medicinal_herb',2),ing('plant_fiber')],'stone_mortar',null,res('herbal_poultice'),1,'Crushed herb compress.','medicine',2),
  r_sand_filter:    recipe('r_sand_filter','Sand Filter',[ing('sand',2),ing('charcoal'),ing('bark_container')],null,null,res('sand_filter'),1,'Water purification.','tools',2),
  r_scraped_hide:   recipe('r_scraped_hide','Scrape Hide',[ing('animal_hide')],'stone_scraper',null,res('scraped_hide'),1,'Remove flesh from hide.','materials',2),
  r_sun_dried_hide: recipe('r_sun_dried_hide','Sun-Dry Hide',[ing('scraped_hide')],null,null,res('sun_dried_hide'),0,'Dry scraped hide in sun.','materials',2),
};

// ---------------------------------------------------------------------------
// TIER 3 - CRAFTSMAN (~120 recipes)
// ---------------------------------------------------------------------------
const TIER_3 = {
  r_bone_knife:     recipe('r_bone_knife','Bone Knife',[ing('animal_bone',2),ing('plant_fiber')],'stone_knife',null,res('bone_knife'),1,'Sharpened bone blade.','tools',3),
  r_bone_needle:    recipe('r_bone_needle','Bone Needle',[ing('fish_bone',2)],'stone_knife',null,res('bone_needle'),1,'Fine sewing needle.','tools',3),
  r_bone_fishhook:  recipe('r_bone_fishhook','Bone Fishhook',[ing('animal_bone')],'stone_knife',null,res('bone_fishhook'),1,'Curved fishing hook.','tools',3),
  r_bone_awl:       recipe('r_bone_awl','Bone Awl',[ing('animal_bone'),ing('wooden_stick')],'stone_knife',null,res('bone_awl'),1,'Bone piercing tool.','tools',3),
  r_bone_comb:      recipe('r_bone_comb','Bone Comb',[ing('animal_bone')],'stone_knife',null,res('bone_comb'),1,'Carved bone comb.','tools',3),
  r_antler_pick:    recipe('r_antler_pick','Antler Pick',[ing('antler'),ing('hardwood_branch'),ing('sinew')],'stone_knife',null,res('antler_pick'),1,'Mining pick from antler.','tools',3),
  r_bone_spear:     recipe('r_bone_spear','Bone Spear',[ing('animal_bone',2),ing('wooden_stick',2),ing('sinew')],'stone_knife',null,res('bone_spear'),1,'Bone-tipped spear.','weapons',3),
  r_composite_glue: recipe('r_composite_glue','Composite Glue',[ing('resin',2),ing('charcoal')],null,'fire',res('composite_glue',2),1,'Resin-charcoal adhesive.','materials',3),
  r_waterproof_glue:recipe('r_waterproof_glue','Waterproof Glue',[ing('pine_resin',2),ing('beeswax')],null,'fire',res('waterproof_glue',2),2,'Pine pitch sealant.','materials',3),
  r_pine_pitch_c:   recipe('r_pine_pitch_c','Process Pine Pitch',[ing('pine_resin',3)],null,'fire',res('pine_pitch_crafted',2),1,'Cook raw resin into pitch.','materials',3),
  r_birch_tar_glue: recipe('r_birch_tar_glue','Birch Tar Glue',[ing('birch_wood',2)],null,'fire',res('birch_tar_glue'),2,'Burn birch bark for tar.','materials',3),
  r_charcoal:       recipe('r_charcoal','Make Charcoal',[ing('oak_wood',3)],null,'fire',res('charcoal',3),1,'Slow-burn wood to charcoal.','materials',3),
  r_charcoal_pine:  recipe('r_charcoal_pine','Make Charcoal (Pine)',[ing('pine_wood',3)],null,'fire',res('charcoal',2),1,'Pine charcoal.','materials',3),
  r_sinew_thread:   recipe('r_sinew_thread','Sinew Thread',[ing('sinew',2)],'stone_knife',null,res('sinew_thread',3),1,'Split sinew into thread.','rope',3),
  r_gut_string:     recipe('r_gut_string','Gut String',[ing('gut',2)],'stone_knife',null,res('gut_string',2),1,'Clean intestine string.','rope',3),
  r_rope:           recipe('r_rope','Rope',[ing('plant_fiber',8)],null,null,res('rope'),0,'Multi-strand twisted rope.','rope',3),
  r_braided_rope:   recipe('r_braided_rope','Braided Rope',[ing('hemp_fiber',6)],null,null,res('braided_rope'),1,'Multi-strand braided rope.','rope',3),
  r_twine:          recipe('r_twine','Twine',[ing('plant_fiber',4)],null,null,res('twine'),0,'Thin twisted cord.','rope',3),
  r_strong_rope:    recipe('r_strong_rope','Strong Rope',[ing('sisal',4),ing('vine',2)],null,null,res('strong_rope'),1,'Heavy-duty rope.','rope',3),
  r_rawhide_strip:  recipe('r_rawhide_strip','Rawhide Strip',[ing('scraped_hide')],'stone_knife',null,res('rawhide_strip',4),0,'Cut hide into strips.','rope',3),
  r_bowstring:      recipe('r_bowstring','Bowstring',[ing('sinew_thread',2)],null,null,res('bowstring'),1,'Twisted sinew string.','rope',3),
  r_fishing_line:   recipe('r_fishing_line','Fishing Line',[ing('sinew_thread'),ing('plant_fiber',2)],null,null,res('fishing_line'),1,'Long thin line.','tools',3),
  r_clay_pot:       recipe('r_clay_pot','Clay Pot',[ing('clay',3),ing('fresh_water')],null,'fire',res('clay_pot'),1,'Fire-hardened clay vessel.','containers',3),
  r_clay_bowl:      recipe('r_clay_bowl','Clay Bowl',[ing('clay',2),ing('fresh_water')],null,'fire',res('clay_bowl'),1,'Small clay bowl.','containers',3),
  r_clay_jug:       recipe('r_clay_jug','Clay Jug',[ing('clay',3),ing('fresh_water')],null,'fire',res('clay_jug'),1,'Water jug.','containers',3),
  r_clay_plate:     recipe('r_clay_plate','Clay Plate',[ing('clay',2)],null,'fire',res('clay_plate'),0,'Flat clay dish.','containers',3),
  r_large_clay_pot: recipe('r_large_clay_pot','Large Clay Pot',[ing('clay',5),ing('fresh_water',2)],null,'fire',res('large_clay_pot'),2,'Big storage vessel.','containers',3),
  r_clay_amphora:   recipe('r_clay_amphora','Clay Amphora',[ing('clay',4),ing('fresh_water')],'bone_needle','fire',res('clay_amphora'),2,'Handled storage jar.','containers',3),
  r_clay_oven:      recipe('r_clay_oven','Clay Oven',[ing('clay',8),ing('cobblestone',4)],null,'fire',res('clay_oven'),2,'Enclosed baking oven.','fire',3),
  r_clay_kiln:      recipe('r_clay_kiln','Clay Kiln',[ing('clay',10),ing('cobblestone',6)],null,'fire',res('clay_kiln'),2,'High-temperature kiln.','fire',3),
  r_fish_trap:      recipe('r_fish_trap','Fish Trap',[ing('reed',6),ing('rope')],'stone_knife',null,res('fish_trap'),1,'Woven fish cage.','tools',3),
  r_bird_snare:     recipe('r_bird_snare','Bird Snare',[ing('twine',2),ing('wooden_stick')],'stone_knife',null,res('bird_snare'),1,'Loop snare.','tools',3),
  r_snare_trap:     recipe('r_snare_trap','Snare Trap',[ing('rope'),ing('wooden_stick',2)],'stone_knife',null,res('snare_trap'),1,'Noose trap.','tools',3),
  r_deadfall_trap:  recipe('r_deadfall_trap','Deadfall Trap',[ing('cobblestone',2),ing('wooden_stick',3),ing('rope')],null,null,res('deadfall_trap'),1,'Heavy stone trap.','tools',3),
  r_pit_trap:       recipe('r_pit_trap','Pit Trap',[ing('pointed_stick',4),ing('plant_fiber',6)],'stone_shovel',null,res('pit_trap'),2,'Concealed pit.','tools',3),
  r_net_trap:       recipe('r_net_trap','Net Trap',[ing('simple_net'),ing('rope'),ing('wooden_stick',2)],null,null,res('net_trap'),1,'Net snare.','tools',3),
  r_tripwire:       recipe('r_tripwire','Tripwire',[ing('twine',2),ing('wooden_stick',2)],null,null,res('tripwire'),1,'Alert system.','tools',3),
  r_spike_trap:     recipe('r_spike_trap','Spike Trap',[ing('pointed_stick',6),ing('rope')],'stone_shovel',null,res('spike_trap'),2,'Concealed spikes.','tools',3),
  r_short_bow:      recipe('r_short_bow','Short Bow',[ing('yew_wood'),ing('bowstring')],'stone_knife',null,res('short_bow'),1,'Simple bow.','weapons',3),
  r_simple_bow:     recipe('r_simple_bow','Simple Bow',[ing('ash_wood'),ing('bowstring')],'stone_knife',null,res('simple_bow'),1,'Basic self bow.','weapons',3),
  r_arrow:          recipe('r_arrow','Arrows',[ing('wooden_stick',3),ing('feather',3)],'stone_knife',null,res('arrow',5),0,'Basic arrows.','weapons',3),
  r_arrows_stone:   recipe('r_arrows_stone','Stone Arrows',[ing('stone_arrowhead',3),ing('wooden_stick',3),ing('feather',3)],'stone_knife',null,res('arrows_stone',3),1,'Stone-tipped.','weapons',3),
  r_stone_arrowhead:recipe('r_stone_arrowhead','Stone Arrowhead',[ing('flint')],'stone_chisel',null,res('stone_arrowhead',3),1,'Knapped points.','materials',3),
  r_bone_arrowhead: recipe('r_bone_arrowhead','Bone Arrowhead',[ing('animal_bone')],'stone_knife',null,res('bone_arrowhead',3),1,'Bone points.','materials',3),
  r_quiver:         recipe('r_quiver','Quiver',[ing('leather'),ing('sinew_thread',2)],'bone_needle',null,res('quiver'),1,'Arrow holder.','containers',3),
  r_atlatl:         recipe('r_atlatl','Atlatl',[ing('hardwood_branch'),ing('composite_glue')],'stone_knife',null,res('atlatl'),2,'Spear-throwing lever.','weapons',3),
  r_throwing_dart:  recipe('r_throwing_dart','Throwing Darts',[ing('wooden_stick',2),ing('stone_arrowhead',2),ing('feather',2)],'stone_knife',null,res('throwing_dart',3),1,'Lightweight projectiles.','weapons',3),
  r_wooden_spear:   recipe('r_wooden_spear','Wooden Spear',[ing('hardwood_branch',2)],'stone_knife','fire',res('wooden_spear'),0,'Fire-hardened spear.','weapons',3),
  r_fishing_spear:  recipe('r_fishing_spear','Fishing Spear',[ing('wooden_stick',2),ing('bone_fishhook',2)],'stone_knife',null,res('fishing_spear'),1,'Pronged fish spear.','tools',3),
  r_fishing_hook:   recipe('r_fishing_hook','Fishing Hook & Line',[ing('bone_fishhook'),ing('fishing_line')],'stone_knife',null,res('fishing_hook'),1,'Hook on line.','tools',3),
  r_bola:           recipe('r_bola','Bola',[ing('stone_weight',3),ing('rope')],'stone_knife',null,res('bola'),2,'Throwing entangle weapon.','weapons',3),
  r_war_club:       recipe('r_war_club','War Club',[ing('hardwood_branch'),ing('cobblestone'),ing('sinew')],'stone_knife',null,res('war_club'),1,'Stone-weighted club.','weapons',3),
  r_war_horn:       recipe('r_war_horn','War Horn',[ing('horn')],'stone_knife',null,res('war_horn'),1,'Blown horn.','tools',3),
  r_poison_arrow:   recipe('r_poison_arrow','Poison Arrows',[ing('arrow',3),ing('venom_sac')],null,null,res('poison_arrow',3),2,'Venom-coated.','weapons',3),
  r_wooden_shield:  recipe('r_wooden_shield','Wooden Shield',[ing('plank',3),ing('rope')],'stone_axe',null,res('wooden_shield'),1,'Round shield.','armor',3),
  r_leather:        recipe('r_leather','Tan Leather',[ing('sun_dried_hide'),ing('oak_wood'),ing('fresh_water')],'tanning_rack',null,res('leather'),2,'Tanned leather.','materials',3),
  r_cured_hide:     recipe('r_cured_hide','Cure Hide',[ing('scraped_hide'),ing('salt',2)],null,null,res('cured_hide'),1,'Salt-preserved hide.','materials',3),
  r_leather_satchel:recipe('r_leather_satchel','Leather Satchel',[ing('leather',2),ing('sinew_thread',2)],'bone_needle',null,res('leather_satchel'),2,'Carry bag.','containers',3),
  r_leather_pouch:  recipe('r_leather_pouch','Leather Pouch',[ing('leather'),ing('sinew_thread')],'bone_needle',null,res('leather_pouch'),1,'Small bag.','containers',3),
  r_leather_belt:   recipe('r_leather_belt','Leather Belt',[ing('leather'),ing('sinew_thread')],'bone_needle',null,res('leather_belt'),1,'Tool belt.','armor',3),
  r_leather_bracers:recipe('r_leather_bracers','Leather Bracers',[ing('leather',2),ing('sinew_thread')],'bone_needle',null,res('leather_bracers'),1,'Forearm guards.','armor',3),
  r_leather_greaves:recipe('r_leather_greaves','Leather Greaves',[ing('leather',2),ing('sinew_thread')],'bone_needle',null,res('leather_greaves'),1,'Shin guards.','armor',3),
  r_fur_boots:      recipe('r_fur_boots','Fur Boots',[ing('fur_hide'),ing('sinew_thread',2)],'bone_needle',null,res('fur_boots'),2,'Warm boots.','armor',3),
  r_fur_hat:        recipe('r_fur_hat','Fur Hat',[ing('fur_hide'),ing('sinew_thread')],'bone_needle',null,res('fur_hat'),1,'Warm cap.','armor',3),
  r_hide_tunic:     recipe('r_hide_tunic','Hide Tunic',[ing('animal_hide',2),ing('sinew_thread',2)],'bone_needle',null,res('hide_tunic'),1,'Skin shirt.','armor',3),
  r_hide_armor:     recipe('r_hide_armor','Hide Armor',[ing('cured_hide',3),ing('sinew_thread',3)],'bone_needle',null,res('hide_armor'),2,'Thick protection.','armor',3),
  r_bark_armor:     recipe('r_bark_armor','Bark Armor',[ing('bark_strip',8),ing('rope',2)],null,null,res('bark_armor'),1,'Layered bark.','armor',3),
  r_bone_armor:     recipe('r_bone_armor','Bone Armor',[ing('animal_bone',6),ing('sinew_thread',4)],'bone_needle',null,res('bone_armor'),2,'Bone plates.','armor',3),
  r_leather_armor:  recipe('r_leather_armor','Leather Armor',[ing('leather',4),ing('sinew_thread',3)],'bone_needle',null,res('leather_armor'),2,'Hardened leather.','armor',3),
  r_leather_gloves: recipe('r_leather_gloves','Leather Gloves',[ing('leather'),ing('sinew_thread')],'bone_needle',null,res('leather_gloves'),1,'Hand covers.','armor',3),
  r_rain_cloak:     recipe('r_rain_cloak','Rain Cloak',[ing('leather',2),ing('waterproof_glue')],'bone_needle',null,res('rain_cloak'),2,'Waterproof cloak.','armor',3),
  r_waterskin:      recipe('r_waterskin','Waterskin',[ing('leather'),ing('sinew_thread'),ing('waterproof_glue')],'bone_needle',null,res('waterskin'),2,'Water carrier.','containers',3),
  r_hide_blanket:   recipe('r_hide_blanket','Hide Blanket',[ing('animal_hide',2),ing('sinew_thread',2)],'bone_needle',null,res('hide_blanket'),1,'Warm blanket.','shelter',3),
  r_rope_ladder:    recipe('r_rope_ladder','Rope Ladder',[ing('strong_rope',2),ing('wooden_stick',6)],null,null,res('rope_ladder'),1,'Climbing ladder.','tools',3),
  r_tanning_rack:   recipe('r_tanning_rack','Tanning Rack',[ing('wooden_stick',4),ing('rope',2)],null,null,res('tanning_rack'),1,'Hide stretching frame.','structures',3),
  r_lean_to:        recipe('r_lean_to','Lean-To',[ing('wooden_stick',6),ing('plant_fiber',10),ing('bark_strip',6)],null,null,res('lean_to'),1,'Simple shelter.','shelter',3),
  r_windbreak:      recipe('r_windbreak','Windbreak',[ing('wooden_stick',4),ing('plant_fiber',8)],null,null,res('windbreak'),0,'Wind barrier.','shelter',3),
  r_debris_hut:     recipe('r_debris_hut','Debris Hut',[ing('wooden_stick',8),ing('plant_fiber',12),ing('moss',6)],null,null,res('debris_hut'),1,'Insulated shelter.','shelter',3),
  r_fire_reflector: recipe('r_fire_reflector','Fire Reflector',[ing('hardwood_branch',4),ing('rope')],'stone_axe',null,res('fire_reflector'),1,'Heat-reflecting wall.','shelter',3),
  r_bandage:        recipe('r_bandage','Bandage',[ing('plant_fiber',4)],null,null,res('bandage',2),0,'Clean strips.','medicine',3),
  r_poultice:       recipe('r_poultice','Poultice',[ing('medicinal_herb',2),ing('clay')],'stone_mortar',null,res('poultice'),1,'Herb and clay wrap.','medicine',3),
  r_antidote:       recipe('r_antidote','Antidote',[ing('medicinal_herb',3),ing('charcoal')],'stone_mortar','fire',res('antidote'),2,'Poison counteragent.','medicine',3),
  r_splint:         recipe('r_splint','Splint',[ing('wooden_stick',2),ing('bandage')],'stone_knife',null,res('splint'),1,'Bone support.','medicine',3),
  r_pain_tea:       recipe('r_pain_tea','Pain Tea',[ing('willow_bark',2),ing('fresh_water')],'clay_pot','fire',res('pain_tea'),1,'Pain relief.','medicine',3),
  r_healing_salve:  recipe('r_healing_salve','Healing Salve',[ing('medicinal_herb',2),ing('animal_fat')],'stone_mortar','fire',res('healing_salve'),2,'Wound ointment.','medicine',3),
  r_antivenom:      recipe('r_antivenom','Antivenom',[ing('venom_sac'),ing('medicinal_herb',3)],'stone_mortar','fire',res('antivenom'),3,'Anti-venom.','medicine',3),
  r_fever_remedy:   recipe('r_fever_remedy','Fever Remedy',[ing('willow_bark'),ing('medicinal_herb'),ing('honey')],'stone_mortar','fire',res('fever_remedy'),2,'Fever treatment.','medicine',3),
  r_burn_salve:     recipe('r_burn_salve','Burn Salve',[ing('aloe_vera',2),ing('animal_fat')],'stone_mortar',null,res('burn_salve'),1,'Burn treatment.','medicine',3),
  r_wound_compress: recipe('r_wound_compress','Wound Compress',[ing('moss',3),ing('medicinal_herb')],'stone_mortar',null,res('wound_compress'),1,'Antiseptic compress.','medicine',3),
  r_medicinal_tea:  recipe('r_medicinal_tea','Medicinal Tea',[ing('medicinal_herb',3),ing('fresh_water')],'clay_pot','fire',res('medicinal_tea'),1,'Strong healing brew.','medicine',3),
  r_stew:           recipe('r_stew','Stew',[ing('cooked_meat'),ing('tuber'),ing('fresh_water')],'clay_pot','fire',res('stew'),1,'Hearty stew.','food',3),
  r_fish_stew:      recipe('r_fish_stew','Fish Stew',[ing('cooked_fish'),ing('seaweed'),ing('fresh_water')],'clay_pot','fire',res('fish_stew'),1,'Seafood stew.','food',3),
  r_honey_cake:     recipe('r_honey_cake','Honey Cake',[ing('ground_grain'),ing('honey'),ing('bird_egg')],null,'fire',res('honey_cake'),2,'Sweet cake.','food',3),
  r_pemmican:       recipe('r_pemmican','Pemmican',[ing('dried_meat',2),ing('animal_fat'),ing('berry',2)],'stone_mortar',null,res('pemmican',2),2,'High-energy food.','food',3),
  r_hardtack:       recipe('r_hardtack','Hardtack',[ing('ground_grain',2),ing('fresh_water'),ing('salt')],null,'fire',res('hardtack',3),1,'Long-lasting bread.','food',3),
  r_meat_jerky:     recipe('r_meat_jerky','Meat Jerky',[ing('raw_meat',2),ing('salt')],'drying_rack',null,res('meat_jerky',2),1,'Salted dried meat.','food',3),
  r_salted_meat:    recipe('r_salted_meat','Salted Meat',[ing('raw_meat',2),ing('salt',2)],null,null,res('salted_meat',2),1,'Salt-preserved.','food',3),
  r_salted_fish:    recipe('r_salted_fish','Salted Fish',[ing('raw_fish',2),ing('salt',2)],null,null,res('salted_fish',2),1,'Salt-preserved.','food',3),
  r_porridge:       recipe('r_porridge','Porridge',[ing('ground_grain'),ing('fresh_water')],'clay_pot','fire',res('porridge'),0,'Hot grain mush.','food',3),
  r_egg_omelette:   recipe('r_egg_omelette','Omelette',[ing('bird_egg',2),ing('medicinal_herb')],'clay_pot','fire',res('egg_omelette'),1,'Herb omelette.','food',3),
  r_seed_cake:      recipe('r_seed_cake','Seed Cake',[ing('wild_grain',3),ing('nuts',2)],'stone_mortar',null,res('seed_cake'),1,'Pressed seeds.','food',3),
  r_trail_mix:      recipe('r_trail_mix','Trail Mix',[ing('nuts',2),ing('berry',2),ing('dried_fruit')],'stone_mortar',null,res('trail_mix'),0,'Travel snack.','food',3),
  r_dried_fruit:    recipe('r_dried_fruit','Dried Fruit',[ing('berry',4)],'drying_rack',null,res('dried_fruit',2),0,'Sun-dried berries.','food',3),
  r_maple_syrup:    recipe('r_maple_syrup','Maple Syrup',[ing('maple_sap',3)],'clay_pot','fire',res('maple_syrup'),1,'Boiled sap.','food',3),
  r_oil_lamp:       recipe('r_oil_lamp','Oil Lamp',[ing('clay_bowl'),ing('animal_fat'),ing('plant_fiber')],null,null,res('oil_lamp'),1,'Clay oil lamp.','fire',3),
  r_candle:         recipe('r_candle','Candle',[ing('beeswax',2),ing('plant_fiber')],null,'fire',res('candle',3),1,'Beeswax candle.','fire',3),
  r_wooden_bowl:    recipe('r_wooden_bowl','Wooden Bowl',[ing('hardwood_branch')],'stone_knife',null,res('wooden_bowl'),1,'Carved bowl.','containers',3),
  r_wooden_spoon:   recipe('r_wooden_spoon','Wooden Spoon',[ing('wooden_stick')],'stone_knife',null,res('wooden_spoon'),0,'Eating utensil.','tools',3),
  r_hide_sack:      recipe('r_hide_sack','Hide Sack',[ing('animal_hide',2),ing('rope')],'bone_needle',null,res('hide_sack'),1,'Large bag.','containers',3),
  r_large_basket:   recipe('r_large_basket','Large Basket',[ing('reed',12),ing('vine',4)],null,null,res('large_basket'),1,'Big basket.','containers',3),
};

// ---------------------------------------------------------------------------
// TIER 4 - BUILDER (~100 recipes)
// ---------------------------------------------------------------------------
const TIER_4 = {
  r_plank:          recipe('r_plank','Cut Planks',[ing('oak_wood',2)],'stone_axe',null,res('plank',3),1,'Hew into planks.','materials',4),
  r_plank_pine:     recipe('r_plank_pine','Cut Pine Planks',[ing('pine_wood',2)],'stone_axe',null,res('plank',3),1,'Pine planks.','materials',4),
  r_wooden_beam:    recipe('r_wooden_beam','Wooden Beam',[ing('hardwood_branch',3)],'stone_axe',null,res('wooden_beam'),1,'Structural timber.','materials',4),
  r_mortar:         recipe('r_mortar','Make Mortar',[ing('limestone',2),ing('sand',2),ing('fresh_water')],null,'fire',res('mortar',3),1,'Binding paste.','materials',4),
  r_cloth:          recipe('r_cloth','Weave Cloth',[ing('plant_fiber',12)],'loom_basic',null,res('cloth'),2,'Woven fabric.','materials',4),
  r_cloth_cotton:   recipe('r_cloth_cotton','Weave Cotton',[ing('cotton_fiber',8)],'loom_basic',null,res('cloth',2),2,'Cotton fabric.','materials',4),
  r_dyed_cloth:     recipe('r_dyed_cloth','Dye Cloth',[ing('cloth'),ing('ochre')],'clay_pot','fire',res('dyed_cloth'),1,'Colored cloth.','materials',4),
  r_sailcloth:      recipe('r_sailcloth','Weave Sailcloth',[ing('hemp_fiber',12)],'loom_basic',null,res('sailcloth'),2,'Heavy canvas.','materials',4),
  r_wooden_door:    recipe('r_wooden_door','Wooden Door',[ing('plank',4),ing('rope')],'stone_axe',null,res('wooden_door'),1,'Hinged door.','structures',4),
  r_wooden_floor:   recipe('r_wooden_floor','Wooden Floor',[ing('plank',6)],'stone_axe',null,res('wooden_floor'),1,'Plank flooring.','structures',4),
  r_thatch_roof:    recipe('r_thatch_roof','Thatch Roof',[ing('reed',15),ing('rope',2)],'stone_knife',null,res('thatch_roof'),1,'Bundled reed roof.','structures',4),
  r_stone_wall:     recipe('r_stone_wall','Stone Wall',[ing('cobblestone',8),ing('mortar',3)],null,null,res('stone_wall'),2,'Mortared wall.','structures',4),
  r_hut:            recipe('r_hut','Build Hut',[ing('wooden_stick',12),ing('rope',4),ing('thatch_roof')],'stone_axe',null,res('hut'),2,'Walled shelter.','shelter',4),
  r_log_cabin:      recipe('r_log_cabin','Log Cabin',[ing('plank',12),ing('wooden_beam',6),ing('mortar',3),ing('wooden_door')],'stone_axe',null,res('log_cabin'),3,'Sturdy cabin.','shelter',4),
  r_well:           recipe('r_well','Dig Well',[ing('cobblestone',10),ing('mortar',4)],'stone_shovel',null,res('well'),3,'Water well.','structures',4),
  r_rain_collector: recipe('r_rain_collector','Rain Collector',[ing('animal_hide',2),ing('wooden_stick',4),ing('bark_container')],null,null,res('rain_collector'),1,'Rainwater funnel.','structures',4),
  r_fence_section:  recipe('r_fence_section','Fence',[ing('wooden_stick',6),ing('rope')],'stone_axe',null,res('fence_section'),0,'Fence panel.','structures',4),
  r_ladder:         recipe('r_ladder','Ladder',[ing('wooden_stick',6),ing('rope',2)],null,null,res('ladder'),1,'Climbing aid.','tools',4),
  r_raised_platform:recipe('r_raised_platform','Platform',[ing('plank',6),ing('wooden_beam',4)],'stone_axe',null,res('raised_platform'),2,'Elevated floor.','structures',4),
  r_dock:           recipe('r_dock','Dock',[ing('plank',8),ing('wooden_beam',4),ing('rope',2)],'stone_axe','water',res('dock'),2,'Waterside platform.','structures',4),
  r_irrigation:     recipe('r_irrigation','Irrigation',[ing('clay',6)],'stone_shovel',null,res('irrigation_channel'),2,'Water channel.','structures',4),
  r_root_cellar:    recipe('r_root_cellar','Root Cellar',[ing('cobblestone',6),ing('plank',4)],'stone_shovel',null,res('root_cellar'),2,'Underground storage.','structures',4),
  r_storage_shed:   recipe('r_storage_shed','Storage Shed',[ing('plank',8),ing('thatch_roof')],'stone_axe',null,res('storage_shed'),2,'Covered storage.','structures',4),
  r_watchtower:     recipe('r_watchtower','Watchtower',[ing('wooden_beam',8),ing('plank',6),ing('rope',3)],'stone_axe',null,res('watchtower'),3,'Elevated lookout.','structures',4),
  r_wooden_bridge:  recipe('r_wooden_bridge','Bridge',[ing('plank',10),ing('rope',4)],'stone_axe',null,res('wooden_bridge'),2,'River crossing.','structures',4),
  r_smokehouse:     recipe('r_smokehouse','Smokehouse',[ing('plank',6),ing('cobblestone',4)],'stone_axe','fire',res('smokehouse'),2,'Smoking building.','structures',4),
  r_granary:        recipe('r_granary','Granary',[ing('plank',8),ing('thatch_roof'),ing('clay',4)],'stone_axe',null,res('granary'),2,'Grain storage.','structures',4),
  r_charcoal_kiln:  recipe('r_charcoal_kiln','Charcoal Kiln',[ing('clay',8),ing('cobblestone',6)],null,'fire',res('charcoal_kiln'),2,'Charcoal making.','fire',4),
  r_bellows:        recipe('r_bellows','Bellows',[ing('animal_hide',2),ing('wooden_stick',2),ing('rope')],null,null,res('bellows'),2,'Air pump.','tools',4),
  r_forge_basic:    recipe('r_forge_basic','Basic Forge',[ing('cobblestone',8),ing('clay',6),ing('bellows')],'stone_hammer',null,res('forge_basic'),3,'Stone forge.','fire',4),
  r_anvil_stone:    recipe('r_anvil_stone','Stone Anvil',[ing('granite',3)],'stone_hammer',null,res('anvil_stone'),2,'Metalwork stone.','tools',4),
  r_saw:            recipe('r_saw','Saw',[ing('sharp_stone',3),ing('wooden_stick'),ing('sinew')],'stone_chisel',null,res('saw'),2,'Cutting tool.','tools',4),
  r_loom_basic:     recipe('r_loom_basic','Loom',[ing('wooden_stick',6),ing('rope',3)],'stone_knife',null,res('loom_basic'),2,'Weaving frame.','tools',4),
  r_spinning_wheel: recipe('r_spinning_wheel','Spinning Wheel',[ing('plank',3),ing('wooden_stick',2),ing('rope')],'stone_knife',null,res('spinning_wheel'),2,'Fiber spinning.','tools',4),
  r_workbench:      recipe('r_workbench','Workbench',[ing('plank',4),ing('wooden_beam',2)],'stone_axe',null,res('workbench'),2,'Crafting surface.','tools',4),
  r_raft:           recipe('r_raft','Raft',[ing('hardwood_branch',6),ing('rope',4)],null,null,res('raft'),1,'Log raft.','structures',4),
  r_large_raft:     recipe('r_large_raft','Large Raft',[ing('plank',8),ing('rope',6)],'stone_axe',null,res('large_raft'),2,'Cargo raft.','structures',4),
  r_paddle:         recipe('r_paddle','Paddle',[ing('plank')],'stone_axe',null,res('paddle'),1,'Boat paddle.','tools',4),
  r_outrigger:      recipe('r_outrigger','Outrigger Canoe',[ing('hardwood_branch',8),ing('plank',4),ing('rope',3)],'stone_axe',null,res('outrigger_canoe'),3,'Stable boat.','structures',4),
  r_canoe:          recipe('r_canoe','Canoe',[ing('oak_wood',6)],'stone_axe','fire',res('canoe'),3,'Log boat.','structures',4),
  r_sled:           recipe('r_sled','Sled',[ing('plank',4),ing('rope',2)],'stone_axe',null,res('sled'),1,'Drag platform.','tools',4),
  r_wheelbarrow:    recipe('r_wheelbarrow','Wheelbarrow',[ing('plank',4),ing('wooden_beam'),ing('gear_wooden')],'saw',null,res('wheelbarrow'),2,'Single-wheel cart.','tools',4),
  r_travois:        recipe('r_travois','Travois',[ing('wooden_stick',4),ing('rope',2),ing('animal_hide')],null,null,res('travois'),1,'Drag frame.','tools',4),
  r_plow_basic:     recipe('r_plow_basic','Plow',[ing('hardwood_branch',2),ing('sharp_stone')],'stone_axe',null,res('plow_basic'),2,'Wooden plow.','tools',4),
  r_seed_bed:       recipe('r_seed_bed','Seed Bed',[ing('soil',4),ing('compost_bin')],'stone_hoe',null,res('seed_bed'),1,'Planting soil.','structures',4),
  r_compost_bin:    recipe('r_compost_bin','Compost Bin',[ing('wooden_stick',6),ing('plant_fiber',6)],'stone_axe',null,res('compost_bin'),1,'Decomposer.','structures',4),
  r_composite_bow:  recipe('r_composite_bow','Composite Bow',[ing('yew_wood'),ing('horn'),ing('sinew',2),ing('composite_glue')],'stone_knife',null,res('composite_bow'),3,'Multi-material bow.','weapons',4),
  r_fishing_net_l:  recipe('r_fishing_net_l','Large Net',[ing('rope',4)],'bone_needle',null,res('fishing_net_large'),2,'Wide net.','tools',4),
  r_fishing_rod:    recipe('r_fishing_rod','Fishing Rod',[ing('bamboo'),ing('fishing_line'),ing('bone_fishhook')],'stone_knife',null,res('fishing_rod'),1,'Rod and line.','tools',4),
  r_fur_coat:       recipe('r_fur_coat','Fur Coat',[ing('fur_hide',3),ing('sinew_thread',4)],'bone_needle',null,res('fur_coat'),2,'Full coat.','armor',4),
  r_leather_boots:  recipe('r_leather_boots','Leather Boots',[ing('leather',2),ing('sinew_thread',2)],'bone_needle',null,res('leather_boots'),2,'Stitched boots.','armor',4),
  r_leg_guards:     recipe('r_leg_guards','Leg Guards',[ing('leather',3),ing('sinew_thread',2)],'bone_needle',null,res('leg_guards'),2,'Shin guards.','armor',4),
  r_backpack:       recipe('r_backpack','Backpack',[ing('leather',3),ing('rope'),ing('sinew_thread',3)],'bone_needle',null,res('backpack'),2,'Large pack.','containers',4),
  r_travel_pack:    recipe('r_travel_pack','Travel Pack',[ing('leather',4),ing('rope',2),ing('sinew_thread',3)],'bone_needle',null,res('travel_pack'),2,'Expedition pack.','containers',4),
  r_sleeping_mat:   recipe('r_sleeping_mat','Sleeping Mat',[ing('woven_mat',2),ing('moss',4)],null,null,res('sleeping_mat'),1,'Padded mat.','shelter',4),
  r_fur_bedding:    recipe('r_fur_bedding','Fur Bedding',[ing('fur_hide',2),ing('moss',6)],'bone_needle',null,res('fur_bedding'),2,'Luxurious bed.','shelter',4),
  r_campfire:       recipe('r_campfire','Campfire',[ing('cobblestone',3),ing('charcoal',2),ing('tinder_bundle')],null,null,res('campfire'),1,'Sustained fire.','fire',4),
  r_kiln:           recipe('r_kiln','Improved Kiln',[ing('clay',12),ing('cobblestone',8)],'stone_hammer','fire',res('kiln'),2,'Better kiln.','fire',4),
  r_drum:           recipe('r_drum','Drum',[ing('animal_hide'),ing('wooden_stick',4),ing('rope')],'stone_knife',null,res('drum'),1,'Hide drum.','tools',4),
  r_wooden_barrel:  recipe('r_wooden_barrel','Barrel',[ing('plank',6),ing('rope',2)],'saw',null,res('wooden_barrel'),2,'Liquid storage.','containers',4),
  r_wooden_chest:   recipe('r_wooden_chest','Chest',[ing('plank',5),ing('rope')],'saw',null,res('wooden_chest'),2,'Large storage.','containers',4),
  r_gear_wooden:    recipe('r_gear_wooden','Wooden Gear',[ing('hardwood_branch')],'stone_chisel',null,res('gear_wooden'),2,'Toothed wheel.','materials',4),
  r_energy_bar:     recipe('r_energy_bar','Energy Bar',[ing('pemmican'),ing('honey'),ing('nuts')],'stone_mortar',null,res('energy_bar'),1,'High-calorie food.','food',4),
  r_bread_loaf:     recipe('r_bread_loaf','Bread Loaf',[ing('ground_grain',3),ing('fresh_water'),ing('salt')],'clay_oven','fire',res('bread_loaf'),2,'Oven-baked bread.','food',4),
  r_cheese:         recipe('r_cheese','Cheese',[ing('fresh_water',2),ing('salt'),ing('gut')],'clay_pot','fire',res('cheese'),3,'Aged curds.','food',4),
  r_pickled_veg:    recipe('r_pickled_veg','Pickled Veg',[ing('tuber',2),ing('salt',2),ing('fresh_water')],'clay_jug',null,res('pickled_vegetables',2),1,'Preserved.','food',4),
  r_fermented:      recipe('r_fermented','Fermented Drink',[ing('berry',5),ing('honey'),ing('fresh_water')],'clay_jug',null,res('fermented_drink'),2,'Alcoholic.','food',4),
  r_herbal_tincture:recipe('r_herbal_tincture','Herbal Tincture',[ing('medicinal_herb',4),ing('fermented_drink')],'clay_pot','fire',res('herbal_tincture'),2,'Concentrated med.','medicine',4),
  r_bone_setter:    recipe('r_bone_setter','Bone Setter',[ing('splint',2),ing('bandage',2),ing('herbal_tincture')],'bone_needle',null,res('bone_setter'),2,'Fracture treatment.','medicine',4),
  r_parasite_cure:  recipe('r_parasite_cure','Parasite Cure',[ing('medicinal_herb',3),ing('charcoal',2)],'stone_mortar','fire',res('parasite_cure'),2,'Anti-parasitic.','medicine',4),
};

// ---------------------------------------------------------------------------
// TIER 5 - METALLURGY (~80 recipes)
// ---------------------------------------------------------------------------
const TIER_5 = {
  r_copper_ingot:   recipe('r_copper_ingot','Smelt Copper',[ing('copper_ore',3),ing('charcoal',2)],'metal_tongs','forge_basic',res('copper_ingot'),2,'Melt copper ore.','metalwork',5),
  r_copper_ingot_n: recipe('r_copper_ingot_n','Refine Native Copper',[ing('copper_nugget',3),ing('charcoal')],'metal_tongs','forge_basic',res('copper_ingot'),1,'Refine raw copper.','metalwork',5),
  r_tin_ingot:      recipe('r_tin_ingot','Smelt Tin',[ing('tin_ore',3),ing('charcoal',2)],'metal_tongs','forge_basic',res('tin_ingot'),2,'Melt tin.','metalwork',5),
  r_bronze_ingot:   recipe('r_bronze_ingot','Alloy Bronze',[ing('copper_ingot',2),ing('tin_ingot')],'metal_tongs','forge_basic',res('bronze_ingot',2),2,'Mix copper-tin.','metalwork',5),
  r_gold_refined:   recipe('r_gold_refined','Refine Gold',[ing('gold_ore',2),ing('charcoal')],'crucible','forge_basic',res('gold_refined'),3,'Purify gold.','metalwork',5),
  r_silver_ingot:   recipe('r_silver_ingot','Smelt Silver',[ing('silver_ore',3),ing('charcoal',2)],'crucible','forge_basic',res('silver_ingot'),3,'Purify silver.','metalwork',5),
  r_lead_ingot:     recipe('r_lead_ingot','Smelt Lead',[ing('lead_ore',3),ing('charcoal')],'metal_tongs','forge_basic',res('lead_ingot'),2,'Melt lead.','metalwork',5),
  r_solder:         recipe('r_solder','Make Solder',[ing('tin_ingot'),ing('lead_ingot')],'metal_tongs','forge_basic',res('solder',3),2,'Joining alloy.','metalwork',5),
  r_crucible:       recipe('r_crucible','Crucible',[ing('kaolin',3),ing('sand')],'stone_hammer','fire',res('crucible'),3,'Heat-resistant vessel.','tools',5),
  r_mold_blade:     recipe('r_mold_blade','Blade Mold',[ing('clay',4)],'stone_chisel','fire',res('mold_blade'),2,'Casting mold.','tools',5),
  r_mold_axehead:   recipe('r_mold_axehead','Axe Mold',[ing('clay',4)],'stone_chisel','fire',res('mold_axehead'),2,'Casting mold.','tools',5),
  r_metal_tongs:    recipe('r_metal_tongs','Metal Tongs',[ing('copper_ingot',2)],'stone_hammer','forge_basic',res('metal_tongs'),2,'Hot metal grippers.','tools',5),
  r_metal_file:     recipe('r_metal_file','Metal File',[ing('copper_ingot')],'stone_hammer','forge_basic',res('metal_file'),2,'Filing tool.','tools',5),
  r_forge_improved: recipe('r_forge_improved','Improved Forge',[ing('cobblestone',12),ing('clay',8),ing('bellows_improved'),ing('copper_ingot',4)],'stone_hammer',null,res('forge_improved'),3,'Better forge.','fire',5),
  r_kiln_improved:  recipe('r_kiln_improved','Improved Kiln',[ing('clay',15),ing('cobblestone',10),ing('copper_wire',4)],'stone_hammer','fire',res('kiln_improved'),3,'High-temp kiln.','fire',5),
  r_bellows_imp:    recipe('r_bellows_imp','Improved Bellows',[ing('leather',3),ing('copper_wire',2),ing('wooden_stick',3)],'copper_knife',null,res('bellows_improved'),2,'Double-action.','tools',5),
  r_copper_knife:   recipe('r_copper_knife','Copper Knife',[ing('copper_ingot'),ing('wooden_stick')],'metal_tongs','forge_basic',res('copper_knife'),2,'Cast copper blade.','tools',5),
  r_copper_axe:     recipe('r_copper_axe','Copper Axe',[ing('copper_ingot',2),ing('hardwood_branch')],'metal_tongs','forge_basic',res('copper_axe'),2,'Copper axe.','tools',5),
  r_copper_pickaxe: recipe('r_copper_pickaxe','Copper Pickaxe',[ing('copper_ingot',2),ing('hardwood_branch')],'metal_tongs','forge_basic',res('copper_pickaxe'),2,'Copper pick.','tools',5),
  r_copper_hammer:  recipe('r_copper_hammer','Copper Hammer',[ing('copper_ingot',2),ing('wooden_stick')],'metal_tongs','forge_basic',res('copper_hammer'),2,'Copper hammer.','tools',5),
  r_copper_sword:   recipe('r_copper_sword','Copper Sword',[ing('copper_ingot',3)],'mold_blade','forge_basic',res('copper_sword'),2,'Cast blade.','weapons',5),
  r_copper_spear:   recipe('r_copper_spear','Copper Spear',[ing('copper_ingot'),ing('wooden_stick',2)],'metal_tongs','forge_basic',res('copper_spear'),2,'Copper tip.','weapons',5),
  r_copper_shield:  recipe('r_copper_shield','Copper Shield',[ing('copper_ingot',3),ing('leather')],'metal_tongs','forge_basic',res('copper_shield'),2,'Metal shield.','armor',5),
  r_copper_helmet:  recipe('r_copper_helmet','Copper Helmet',[ing('copper_ingot',2)],'metal_tongs','forge_basic',res('copper_helmet'),2,'Head protection.','armor',5),
  r_copper_wire:    recipe('r_copper_wire','Copper Wire',[ing('copper_ingot')],'metal_tongs','forge_basic',res('copper_wire',5),2,'Thin strands.','materials',5),
  r_metal_nails:    recipe('r_metal_nails','Forge Nails',[ing('copper_ingot')],'metal_tongs','forge_basic',res('metal_nails',10),1,'Fasteners.','materials',5),
  r_metal_hinges:   recipe('r_metal_hinges','Forge Hinges',[ing('copper_ingot')],'metal_tongs','forge_basic',res('metal_hinges',2),2,'Pivot hardware.','materials',5),
  r_chain_links:    recipe('r_chain_links','Chain Links',[ing('copper_ingot',2)],'metal_tongs','forge_basic',res('chain_links',5),2,'Ring links.','materials',5),
  r_bronze_knife:   recipe('r_bronze_knife','Bronze Knife',[ing('bronze_ingot')],'metal_tongs','forge_basic',res('bronze_knife'),2,'Bronze blade.','tools',5),
  r_bronze_axe:     recipe('r_bronze_axe','Bronze Axe',[ing('bronze_ingot',2),ing('ash_wood')],'metal_tongs','forge_basic',res('bronze_axe'),2,'Bronze axe.','tools',5),
  r_bronze_sword:   recipe('r_bronze_sword','Bronze Sword',[ing('bronze_ingot',3)],'mold_blade','forge_basic',res('bronze_sword'),3,'Fine blade.','weapons',5),
  r_bronze_spear:   recipe('r_bronze_spear','Bronze Spear',[ing('bronze_ingot'),ing('ash_wood',2)],'metal_tongs','forge_basic',res('bronze_spear'),2,'Bronze tip.','weapons',5),
  r_bronze_shield:  recipe('r_bronze_shield','Bronze Shield',[ing('bronze_ingot',3),ing('leather')],'metal_tongs','forge_basic',res('bronze_shield'),3,'Strong shield.','armor',5),
  r_bronze_helmet:  recipe('r_bronze_helmet','Bronze Helmet',[ing('bronze_ingot',2)],'metal_tongs','forge_basic',res('bronze_helmet'),3,'Bronze helm.','armor',5),
  r_bronze_chestplate: recipe('r_bronze_chestplate','Bronze Chestplate',[ing('bronze_ingot',5)],'metal_tongs','forge_basic',res('bronze_chestplate'),3,'Bronze armor.','armor',5),
  r_gold_ring:      recipe('r_gold_ring','Gold Ring',[ing('gold_refined')],'metal_tongs','forge_basic',res('gold_ring'),2,'Precious ring.','tools',5),
  r_silver_ring:    recipe('r_silver_ring','Silver Ring',[ing('silver_ingot')],'metal_tongs','forge_basic',res('silver_ring'),2,'Silver ring.','tools',5),
  r_copper_bracelet:recipe('r_copper_bracelet','Copper Bracelet',[ing('copper_wire',3)],'metal_tongs',null,res('copper_bracelet'),1,'Band.','armor',5),
  r_pewter_cup:     recipe('r_pewter_cup','Pewter Cup',[ing('tin_ingot'),ing('lead_ingot')],'metal_tongs','forge_basic',res('pewter_cup'),2,'Alloy cup.','containers',5),
  r_ceramic_jar:    recipe('r_ceramic_jar','Ceramic Jar',[ing('kaolin',3),ing('sand')],'stone_hammer','kiln_improved',res('ceramic_jar'),2,'Fine vessel.','containers',5),
  r_stone_house:    recipe('r_stone_house','Stone House',[ing('stone_wall',4),ing('wooden_beam',6),ing('thatch_roof',2),ing('wooden_door')],'stone_hammer',null,res('stone_house'),3,'Permanent dwelling.','structures',5),
  r_workshop:       recipe('r_workshop','Workshop',[ing('plank',10),ing('wooden_beam',4),ing('workbench'),ing('thatch_roof')],'stone_axe',null,res('workshop'),3,'Crafting building.','structures',5),
  r_wine:           recipe('r_wine','Wine',[ing('berry',8),ing('honey',2),ing('fresh_water',2)],'wooden_barrel',null,res('wine',3),2,'Fermented fruit.','food',5),
  r_disinfectant:   recipe('r_disinfectant','Disinfectant',[ing('fermented_drink',2),ing('medicinal_herb',2)],'clay_pot','fire',res('disinfectant'),3,'Alcohol cleaner.','medicine',5),
  r_analgesic:      recipe('r_analgesic','Analgesic',[ing('willow_bark',3),ing('medicinal_herb',2)],'stone_mortar','fire',res('analgesic'),3,'Painkiller.','medicine',5),
  r_infection_cure: recipe('r_infection_cure','Infection Cure',[ing('medicinal_herb',4),ing('honey',2),ing('disinfectant')],'stone_mortar','fire',res('infection_cure'),3,'Anti-infection.','medicine',5),
  r_compass:        recipe('r_compass','Compass',[ing('magnetite'),ing('cork'),ing('leaf_cup')],'stone_knife',null,res('compass_improved'),2,'Floating needle.','tools',5),
  r_lyre:           recipe('r_lyre','Lyre',[ing('hardwood_branch'),ing('gut_string',4)],'stone_knife',null,res('lyre'),2,'String instrument.','tools',5),
};

// ---------------------------------------------------------------------------
// TIER 6 - IRON AGE (~70 recipes)
// ---------------------------------------------------------------------------
const TIER_6 = {
  r_iron_ingot:     recipe('r_iron_ingot','Smelt Iron',[ing('iron_ore',3),ing('charcoal',3)],'metal_tongs','forge_improved',res('iron_ingot'),3,'Forge iron.','metalwork',6),
  r_steel_ingot:    recipe('r_steel_ingot','Make Steel',[ing('iron_ingot'),ing('charcoal',2)],'metal_tongs','forge_improved',res('steel_ingot'),3,'Carbon-harden.','metalwork',6),
  r_iron_nails:     recipe('r_iron_nails','Iron Nails',[ing('iron_ingot')],'metal_tongs','forge_improved',res('iron_nails',15),2,'Iron fasteners.','materials',6),
  r_iron_knife:     recipe('r_iron_knife','Iron Knife',[ing('iron_ingot'),ing('ash_wood')],'metal_tongs','forge_improved',res('iron_knife'),2,'Forged blade.','tools',6),
  r_iron_axe:       recipe('r_iron_axe','Iron Axe',[ing('iron_ingot',2),ing('ash_wood')],'metal_tongs','forge_improved',res('iron_axe'),3,'Iron axe.','tools',6),
  r_iron_pickaxe:   recipe('r_iron_pickaxe','Iron Pickaxe',[ing('iron_ingot',2),ing('ash_wood')],'metal_tongs','forge_improved',res('iron_pickaxe'),3,'Mining pick.','tools',6),
  r_iron_hammer:    recipe('r_iron_hammer','Iron Hammer',[ing('iron_ingot',2),ing('ash_wood')],'metal_tongs','forge_improved',res('iron_hammer'),3,'Heavy hammer.','tools',6),
  r_iron_sword:     recipe('r_iron_sword','Iron Sword',[ing('iron_ingot',3)],'iron_anvil','forge_improved',res('iron_sword'),3,'Iron blade.','weapons',6),
  r_iron_spear:     recipe('r_iron_spear','Iron Spear',[ing('iron_ingot',2),ing('ash_wood',2)],'metal_tongs','forge_improved',res('iron_spear'),3,'Iron spearhead.','weapons',6),
  r_iron_shield:    recipe('r_iron_shield','Iron Shield',[ing('iron_ingot',4),ing('leather')],'iron_anvil','forge_improved',res('iron_shield'),3,'Iron shield.','armor',6),
  r_iron_helmet:    recipe('r_iron_helmet','Iron Helmet',[ing('iron_ingot',3)],'iron_anvil','forge_improved',res('iron_helmet'),3,'Iron helm.','armor',6),
  r_iron_chestplate:recipe('r_iron_chestplate','Iron Chestplate',[ing('iron_ingot',6)],'iron_anvil','forge_improved',res('iron_chestplate'),3,'Chest armor.','armor',6),
  r_iron_greaves:   recipe('r_iron_greaves','Iron Greaves',[ing('iron_ingot',3)],'iron_anvil','forge_improved',res('iron_greaves'),3,'Leg guards.','armor',6),
  r_iron_gauntlets: recipe('r_iron_gauntlets','Iron Gauntlets',[ing('iron_ingot',2)],'iron_anvil','forge_improved',res('iron_gauntlets'),3,'Hand guards.','armor',6),
  r_iron_chainmail: recipe('r_iron_chainmail','Chainmail',[ing('iron_ingot',8)],'iron_anvil','forge_improved',res('iron_chainmail'),4,'Ring armor.','armor',6),
  r_scale_armor:    recipe('r_scale_armor','Scale Armor',[ing('iron_ingot',6),ing('leather',2)],'iron_anvil','forge_improved',res('scale_armor'),3,'Scale armor.','armor',6),
  r_iron_pot:       recipe('r_iron_pot','Iron Pot',[ing('iron_ingot',3)],'iron_anvil','forge_improved',res('iron_pot'),2,'Cast iron pot.','containers',6),
  r_iron_cauldron:  recipe('r_iron_cauldron','Cauldron',[ing('iron_ingot',5)],'iron_anvil','forge_improved',res('iron_cauldron'),3,'Large pot.','containers',6),
  r_iron_plow:      recipe('r_iron_plow','Iron Plow',[ing('iron_ingot',3),ing('ash_wood',2)],'iron_anvil','forge_improved',res('iron_plow'),3,'Iron plow.','tools',6),
  r_iron_anvil:     recipe('r_iron_anvil','Iron Anvil',[ing('iron_ingot',8)],'metal_tongs','forge_improved',res('iron_anvil'),4,'Smithing anvil.','tools',6),
  r_iron_lantern:   recipe('r_iron_lantern','Iron Lantern',[ing('iron_ingot',2),ing('glass_pane')],'iron_anvil','forge_improved',res('iron_lantern'),2,'Metal lamp.','tools',6),
  r_metal_chain:    recipe('r_metal_chain','Metal Chain',[ing('iron_ingot',3)],'iron_anvil','forge_improved',res('metal_chain'),2,'Iron chain.','rope',6),
  r_metal_bucket:   recipe('r_metal_bucket','Metal Bucket',[ing('iron_ingot',2)],'iron_anvil','forge_improved',res('metal_bucket'),2,'Iron bucket.','containers',6),
  r_grappling_hook: recipe('r_grappling_hook','Grappling Hook',[ing('iron_ingot',2),ing('strong_rope')],'iron_anvil','forge_improved',res('grappling_hook'),2,'Hook on rope.','tools',6),
  r_block_tackle:   recipe('r_block_tackle','Block & Tackle',[ing('iron_ingot',2),ing('strong_rope',2)],'iron_anvil','forge_improved',res('block_and_tackle'),3,'Pulley system.','tools',6),
  r_crossbow:       recipe('r_crossbow','Crossbow',[ing('iron_ingot',3),ing('yew_wood',2),ing('bowstring')],'iron_anvil','forge_improved',res('crossbow'),3,'Mechanical bow.','weapons',6),
  r_crossbow_bolt:  recipe('r_crossbow_bolt','Bolts',[ing('iron_ingot'),ing('wooden_stick',3),ing('feather',3)],'iron_anvil','forge_improved',res('crossbow_bolt',5),2,'Heavy bolts.','weapons',6),
  r_longbow:        recipe('r_longbow','Longbow',[ing('yew_wood',2),ing('bowstring'),ing('iron_ingot')],'stone_knife',null,res('longbow'),3,'Tall powerful bow.','weapons',6),
  r_steel_knife:    recipe('r_steel_knife','Steel Knife',[ing('steel_ingot')],'iron_anvil','forge_improved',res('steel_knife'),3,'Steel blade.','tools',6),
  r_steel_sword:    recipe('r_steel_sword','Steel Sword',[ing('steel_ingot',3)],'iron_anvil','forge_improved',res('steel_sword'),4,'Fine steel.','weapons',6),
  r_steel_axe:      recipe('r_steel_axe','Steel Axe',[ing('steel_ingot',2),ing('ash_wood')],'iron_anvil','forge_improved',res('steel_axe'),3,'Steel axe.','tools',6),
  r_iron_saw:       recipe('r_iron_saw','Iron Saw',[ing('iron_ingot',2),ing('wooden_stick')],'iron_anvil','forge_improved',res('iron_saw'),2,'Metal saw.','tools',6),
  r_bear_trap:      recipe('r_bear_trap','Bear Trap',[ing('iron_ingot',3),ing('steel_ingot')],'iron_anvil','forge_improved',res('bear_trap'),3,'Jaw trap.','tools',6),
  r_metal_pipe:     recipe('r_metal_pipe','Metal Pipe',[ing('iron_ingot',2)],'iron_anvil','forge_improved',res('metal_pipe',2),2,'Iron conduit.','structures',6),
  r_metal_chest:    recipe('r_metal_chest','Metal Chest',[ing('iron_ingot',6),ing('metal_hinges')],'iron_anvil','forge_improved',res('metal_chest'),3,'Secure storage.','containers',6),
  r_iron_flask:     recipe('r_iron_flask','Iron Flask',[ing('iron_ingot')],'iron_anvil','forge_improved',res('iron_flask'),2,'Metal flask.','containers',6),
  r_stone_tower:    recipe('r_stone_tower','Stone Tower',[ing('stone_wall',6),ing('iron_ingot',4),ing('mortar',6)],'iron_hammer',null,res('stone_tower'),4,'Defensive tower.','structures',6),
  r_blood_clotter:  recipe('r_blood_clotter','Blood Clotter',[ing('medicinal_herb',4),ing('animal_fat'),ing('charcoal')],'stone_mortar','fire',res('blood_clotter'),3,'Hemostatic.','medicine',6),
  r_strong_antidote:recipe('r_strong_antidote','Strong Antidote',[ing('antivenom',2),ing('medicinal_herb',4),ing('disinfectant')],'alembic','fire',res('strong_antidote'),3,'Anti-poison.','medicine',6),
};

// ---------------------------------------------------------------------------
// TIER 7 - ENGINEERING (~60 recipes)
// ---------------------------------------------------------------------------
const TIER_7 = {
  r_gear_metal:     recipe('r_gear_metal','Metal Gear',[ing('iron_ingot')],'iron_anvil','forge_improved',res('gear_metal',2),3,'Precision gear.','materials',7),
  r_pulley_system:  recipe('r_pulley_system','Pulley System',[ing('gear_metal',2),ing('iron_ingot'),ing('strong_rope')],'iron_anvil',null,res('pulley_system'),3,'Multi-pulley.','tools',7),
  r_mech_bellows:   recipe('r_mech_bellows','Mechanical Bellows',[ing('gear_metal',3),ing('leather',2),ing('iron_ingot',2)],'iron_anvil',null,res('mechanical_bellows'),3,'Gear-driven pump.','tools',7),
  r_blast_furnace:  recipe('r_blast_furnace','Blast Furnace',[ing('stone_wall',2),ing('iron_ingot',6),ing('mechanical_bellows')],'iron_anvil',null,res('blast_furnace'),4,'Max heat smelting.','fire',7),
  r_tempered_steel: recipe('r_tempered_steel','Temper Steel',[ing('steel_ingot',2)],'iron_anvil','blast_furnace',res('tempered_steel_blade'),4,'Heat-treated.','materials',7),
  r_glass:          recipe('r_glass','Make Glass',[ing('sand',3),ing('limestone')],null,'blast_furnace',res('glass_pane'),3,'Fused silica.','materials',7),
  r_glass_lens:     recipe('r_glass_lens','Grind Lens',[ing('glass_pane')],'metal_file',null,res('glass_lens'),3,'Optical glass.','materials',7),
  r_glass_bottle:   recipe('r_glass_bottle','Glass Bottle',[ing('sand',2)],null,'blast_furnace',res('glass_bottle',2),3,'Glass container.','containers',7),
  r_glass_jar:      recipe('r_glass_jar','Glass Jar',[ing('sand',2)],null,'blast_furnace',res('glass_jar',2),3,'Glass storage.','containers',7),
  r_telescope:      recipe('r_telescope','Telescope',[ing('glass_lens',2),ing('copper_ingot',2)],'metal_tongs',null,res('telescope_basic'),3,'Far-seeing tube.','tools',7),
  r_ceramic_tile:   recipe('r_ceramic_tile','Ceramic Tile',[ing('kaolin',2),ing('sand')],null,'kiln_improved',res('ceramic_tile',4),2,'Glazed tile.','materials',7),
  r_distillery:     recipe('r_distillery','Distillery',[ing('copper_ingot',4),ing('glass_bottle')],'metal_tongs','forge_improved',res('distillery'),3,'Purification.','tools',7),
  r_alembic:        recipe('r_alembic','Alembic',[ing('copper_ingot',3),ing('glass_lens')],'metal_tongs','forge_improved',res('alembic'),3,'Chemical vessel.','tools',7),
  r_soap:           recipe('r_soap','Soap',[ing('animal_fat',2),ing('charcoal'),ing('fresh_water')],'clay_pot','fire',res('soap',3),2,'Cleanser.','medicine',7),
  r_paper:          recipe('r_paper','Paper',[ing('bark_strip',4),ing('fresh_water',2)],null,null,res('paper',5),2,'Writing surface.','materials',7),
  r_ink:            recipe('r_ink','Ink',[ing('charcoal',2),ing('plant_oil')],'stone_mortar',null,res('ink',3),2,'Writing fluid.','materials',7),
  r_book_blank:     recipe('r_book_blank','Blank Book',[ing('paper',10),ing('leather')],'bone_needle',null,res('book_blank'),2,'Bound pages.','tools',7),
  r_hourglass:      recipe('r_hourglass','Hourglass',[ing('glass_bottle',2),ing('sand')],'metal_file',null,res('hourglass'),3,'Sand timer.','tools',7),
  r_balance_scale:  recipe('r_balance_scale','Balance Scale',[ing('iron_ingot',2),ing('chain_links',2)],'iron_anvil',null,res('balance_scale'),3,'Weighing device.','tools',7),
  r_sundial:        recipe('r_sundial','Sundial',[ing('granite',2),ing('copper_ingot')],'stone_chisel',null,res('sundial'),2,'Solar clock.','tools',7),
  r_blueprint_table:recipe('r_blueprint_table','Blueprint Table',[ing('plank',4),ing('paper',5),ing('ink')],'saw',null,res('blueprint_table'),3,'Drafting surface.','tools',7),
  r_full_plate:     recipe('r_full_plate','Full Plate Armor',[ing('steel_ingot',8),ing('leather',3)],'iron_anvil','blast_furnace',res('full_plate_armor'),4,'Complete armor.','armor',7),
  r_tower_shield:   recipe('r_tower_shield','Tower Shield',[ing('steel_ingot',4),ing('iron_ingot',2)],'iron_anvil','forge_improved',res('tower_shield'),3,'Full-body shield.','armor',7),
  r_war_hammer:     recipe('r_war_hammer','War Hammer',[ing('steel_ingot',3),ing('ash_wood')],'iron_anvil','forge_improved',res('war_hammer'),3,'Heavy weapon.','weapons',7),
  r_halberd:        recipe('r_halberd','Halberd',[ing('steel_ingot',2),ing('ash_wood',2)],'iron_anvil','forge_improved',res('halberd'),3,'Polearm.','weapons',7),
  r_pike:           recipe('r_pike','Pike',[ing('steel_ingot'),ing('ash_wood',3)],'iron_anvil','forge_improved',res('pike'),3,'Long spear.','weapons',7),
  r_water_pump:     recipe('r_water_pump','Water Pump',[ing('gear_metal',2),ing('metal_pipe',3),ing('iron_ingot',2)],'iron_anvil',null,res('water_pump'),3,'Mechanical pump.','structures',7),
  r_aqueduct:       recipe('r_aqueduct','Aqueduct',[ing('stone_wall'),ing('mortar',3),ing('clay_pipe',2)],'stone_hammer',null,res('aqueduct_section'),3,'Water channel.','structures',7),
  r_crane_small:    recipe('r_crane_small','Small Crane',[ing('wooden_beam',4),ing('pulley_system'),ing('strong_rope',2)],'saw',null,res('crane_small'),3,'Lifting device.','tools',7),
  r_windmill:       recipe('r_windmill','Windmill',[ing('wooden_beam',8),ing('sailcloth',4),ing('gear_metal',4)],'saw',null,res('windmill'),4,'Wind power.','structures',7),
  r_waterwheel:     recipe('r_waterwheel','Waterwheel',[ing('plank',8),ing('gear_metal',4),ing('iron_ingot',2)],'saw','water',res('waterwheel'),4,'Water power.','structures',7),
  r_greenhouse:     recipe('r_greenhouse','Greenhouse',[ing('glass_pane',6),ing('wooden_beam',4),ing('plank',4)],'saw',null,res('greenhouse'),3,'Growing house.','structures',7),
  r_drawbridge:     recipe('r_drawbridge','Drawbridge',[ing('plank',12),ing('metal_chain',4),ing('gear_metal',2)],'iron_anvil',null,res('drawbridge'),4,'Raising bridge.','structures',7),
  r_distilled:      recipe('r_distilled','Distilled Spirits',[ing('fermented_drink',3)],'distillery','fire',res('distilled_spirits',2),2,'Strong alcohol.','food',7),
  r_restorative:    recipe('r_restorative','Restorative Elixir',[ing('medicinal_herb',6),ing('honey',2),ing('distilled_spirits')],'alembic','fire',res('restorative_elixir'),4,'Powerful healing.','medicine',7),
  r_writing_set:    recipe('r_writing_set','Writing Set',[ing('large_feather'),ing('ink'),ing('paper',3)],null,null,res('writing_set'),1,'Quill and supplies.','tools',7),
  r_map_scroll:     recipe('r_map_scroll','Map Scroll',[ing('paper',3),ing('ink')],'writing_set',null,res('map_scroll'),2,'Mapping paper.','tools',7),
  r_surveying:      recipe('r_surveying','Surveying Tools',[ing('measuring_rope'),ing('compass_improved'),ing('telescope_basic')],'iron_anvil',null,res('surveying_tools'),3,'Measurement kit.','tools',7),
};

// ---------------------------------------------------------------------------
// TIER 8 - ADVANCED (~50 recipes)
// ---------------------------------------------------------------------------
const TIER_8 = {
  r_gunpowder:      recipe('r_gunpowder','Gunpowder',[ing('saltpeter',3),ing('sulfur'),ing('charcoal')],'stone_mortar',null,res('gunpowder',3),3,'Explosive powder.','materials',8),
  r_flare:          recipe('r_flare','Flare',[ing('gunpowder'),ing('paper'),ing('iron_ingot')],'precision_tools',null,res('flare',3),3,'Signal flare.','tools',8),
  r_smoke_bomb:     recipe('r_smoke_bomb','Smoke Bomb',[ing('gunpowder'),ing('charcoal',2),ing('paper')],'precision_tools',null,res('smoke_bomb',2),3,'Concealment.','tools',8),
  r_explosive:      recipe('r_explosive','Explosive Charge',[ing('gunpowder',3),ing('iron_ingot'),ing('paper')],'precision_tools',null,res('explosive_charge'),4,'Demolition.','weapons',8),
  r_musket:         recipe('r_musket','Musket',[ing('steel_ingot',4),ing('ash_wood',2),ing('gunpowder')],'iron_anvil','blast_furnace',res('musket_basic'),5,'Firearm.','weapons',8),
  r_musket_ball:    recipe('r_musket_ball','Musket Balls',[ing('lead_ingot')],'iron_anvil','forge_improved',res('musket_ball',10),2,'Lead shot.','weapons',8),
  r_cannon:         recipe('r_cannon','Small Cannon',[ing('steel_ingot',8),ing('iron_ingot',4)],'iron_anvil','blast_furnace',res('cannon_small'),5,'Artillery.','weapons',8),
  r_adv_telescope:  recipe('r_adv_telescope','Advanced Telescope',[ing('glass_lens',3),ing('steel_ingot',2)],'precision_tools',null,res('advanced_telescope'),4,'Multi-lens.','tools',8),
  r_printing_press: recipe('r_printing_press','Printing Press',[ing('iron_ingot',6),ing('gear_metal',4),ing('plank',4)],'iron_anvil','forge_improved',res('printing_press'),5,'Text reproduction.','tools',8),
  r_adv_forge:      recipe('r_adv_forge','Advanced Forge',[ing('stone_wall',3),ing('steel_ingot',6),ing('mechanical_bellows')],'iron_anvil',null,res('advanced_forge'),4,'Max temperature.','fire',8),
  r_alloy_steel:    recipe('r_alloy_steel','Alloy Steel',[ing('steel_ingot',2),ing('nickel_ore'),ing('chromite')],'iron_anvil','blast_furnace',res('alloy_steel',2),4,'Advanced alloy.','metalwork',8),
  r_concrete:       recipe('r_concrete','Concrete',[ing('volcanic_ash',3),ing('limestone',2),ing('fresh_water',2)],null,null,res('concrete',4),3,'Cement mix.','materials',8),
  r_adv_plate:      recipe('r_adv_plate','Advanced Plate Armor',[ing('alloy_steel',6),ing('leather',2)],'iron_anvil','advanced_forge',res('advanced_plate_armor'),5,'Masterwork armor.','armor',8),
  r_precision_tools:recipe('r_precision_tools','Precision Tools',[ing('steel_ingot',3),ing('glass_lens')],'iron_anvil','forge_improved',res('precision_tools'),4,'Fine instruments.','tools',8),
  r_clockwork:      recipe('r_clockwork','Clockwork',[ing('gear_metal',6),ing('copper_wire',4),ing('steel_ingot')],'precision_tools',null,res('clockwork_mechanism'),5,'Intricate gears.','materials',8),
  r_surgical_tools: recipe('r_surgical_tools','Surgical Tools',[ing('steel_ingot',2),ing('glass_lens')],'precision_tools','forge_improved',res('surgical_tools'),4,'Medical precision.','tools',8),
  r_antiseptic:     recipe('r_antiseptic','Antiseptic',[ing('distilled_spirits',2),ing('medicinal_herb',3)],'alembic','fire',res('antiseptic',3),3,'Disinfectant.','medicine',8),
  r_adv_medicine:   recipe('r_adv_medicine','Advanced Medicine',[ing('antiseptic'),ing('medicinal_herb',4),ing('honey')],'alembic','fire',res('medicine_advanced'),4,'Scientific treatment.','medicine',8),
  r_surgical_kit:   recipe('r_surgical_kit','Surgical Kit',[ing('surgical_tools'),ing('antiseptic',2),ing('bandage',3)],'precision_tools',null,res('surgical_kit'),4,'Medical kit.','medicine',8),
  r_porcelain:      recipe('r_porcelain','Porcelain',[ing('kaolin',4),ing('feldspar',2),ing('sand')],null,'blast_furnace',res('porcelain',3),3,'Fine ceramic.','materials',8),
  r_adv_compass:    recipe('r_adv_compass','Advanced Compass',[ing('magnetite'),ing('steel_ingot'),ing('glass_pane')],'precision_tools',null,res('advanced_compass'),3,'Precision nav.','tools',8),
  r_encyclopedia:   recipe('r_encyclopedia','Encyclopedia',[ing('book_blank',3),ing('ink',3)],'printing_press',null,res('encyclopedia_tome'),4,'Knowledge volume.','tools',8),
  r_spyglass:       recipe('r_spyglass','Spyglass',[ing('glass_lens',2),ing('copper_ingot')],'precision_tools',null,res('spyglass'),3,'Compact telescope.','tools',8),
  r_sextant:        recipe('r_sextant','Sextant',[ing('steel_ingot'),ing('glass_lens'),ing('copper_wire')],'precision_tools',null,res('sextant'),4,'Celestial nav.','tools',8),
  r_thermometer:    recipe('r_thermometer','Thermometer',[ing('glass_bottle'),ing('distilled_spirits')],'precision_tools',null,res('thermometer'),3,'Temperature.','tools',8),
  r_water_clock:    recipe('r_water_clock','Water Clock',[ing('copper_ingot',3),ing('glass_bottle')],'precision_tools',null,res('water_clock'),3,'Time by water.','tools',8),
  r_mech_lock:      recipe('r_mech_lock','Mechanical Lock',[ing('steel_ingot'),ing('gear_metal',2)],'precision_tools','forge_improved',res('mechanical_lock'),4,'Security device.','tools',8),
  r_lighthouse:     recipe('r_lighthouse','Lighthouse',[ing('stone_wall',8),ing('glass_pane',4),ing('iron_lantern')],'iron_hammer',null,res('lighthouse'),5,'Coastal light.','structures',8),
  r_fortified_wall: recipe('r_fortified_wall','Fortified Wall',[ing('concrete',4),ing('iron_ingot',4)],'iron_hammer',null,res('fortified_wall'),4,'Reinforced wall.','structures',8),
  r_adv_loom:       recipe('r_adv_loom','Advanced Loom',[ing('gear_metal',4),ing('plank',4),ing('iron_ingot',2)],'saw',null,res('advanced_loom'),3,'Complex weaving.','tools',8),
  r_navigation_kit: recipe('r_navigation_kit','Navigation Kit',[ing('advanced_compass'),ing('sextant'),ing('spyglass')],'precision_tools',null,res('navigation_kit'),4,'Complete nav.','tools',8),
  r_explosive_trap: recipe('r_explosive_trap','Explosive Trap',[ing('explosive_charge'),ing('twine'),ing('wooden_stick')],'precision_tools',null,res('explosive_trap'),4,'Triggered bomb.','tools',8),
  r_chandelier:     recipe('r_chandelier','Chandelier',[ing('iron_ingot',3),ing('candle',6),ing('metal_chain')],'iron_anvil',null,res('chandelier'),3,'Hanging light.','tools',8),
  r_signal_lamp:    recipe('r_signal_lamp','Signal Lamp',[ing('glass_lens',2),ing('iron_ingot',2),ing('copper_wire')],'precision_tools',null,res('signal_lamp'),3,'Directional light.','tools',8),
};

// ---------------------------------------------------------------------------
// Combine all tiers
// ---------------------------------------------------------------------------
export const RECIPES = { ...TIER_1, ...TIER_2, ...TIER_3, ...TIER_4, ...TIER_5, ...TIER_6, ...TIER_7, ...TIER_8 };

const TIER_NAMES = {
  1: 'Primitive', 2: 'Stone Age', 3: 'Craftsman', 4: 'Builder',
  5: 'Metallurgy', 6: 'Iron Age', 7: 'Engineering', 8: 'Advanced'
};

export function getAvailableRecipes(inventory, nearbyFeatures) {
  const invMap = {};
  if (inventory) {
    for (const item of inventory) {
      invMap[item.itemId] = (invMap[item.itemId] || 0) + item.count;
    }
  }
  const near = new Set(nearbyFeatures || []);
  const results = [];

  for (const [id, r] of Object.entries(RECIPES)) {
    let canCraft = true;
    for (const ig of r.ingredients) {
      if ((invMap[ig.itemId] || 0) < ig.count) { canCraft = false; break; }
    }
    if (canCraft && r.toolRequired) {
      if (!invMap[r.toolRequired]) canCraft = false;
    }
    if (canCraft && r.nearRequired) {
      if (!near.has(r.nearRequired)) canCraft = false;
    }
    if (canCraft) results.push(r);
  }
  return results;
}

export function getTechTree() {
  const tree = {};
  for (let tier = 1; tier <= 8; tier++) {
    tree[tier] = { tier, name: TIER_NAMES[tier], recipes: {} };
  }
  for (const [id, r] of Object.entries(RECIPES)) {
    const t = r.techTier || 1;
    if (!tree[t]) continue;
    if (!tree[t].recipes[r.category]) tree[t].recipes[r.category] = [];
    tree[t].recipes[r.category].push(r);
  }
  return tree;
}

// Count verification
const _count = Object.keys(RECIPES).length;
if (typeof console !== 'undefined') {
  console.log(`[Aftermath] Loaded ${_count} recipes`);
  const byTier = {};
  for (const r of Object.values(RECIPES)) byTier[r.techTier] = (byTier[r.techTier]||0)+1;
  console.log('[Aftermath] Recipes by tier:', JSON.stringify(byTier));
}
