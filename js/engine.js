/**
 * Aftermath - Complete Game Engine
 *
 * A turn-based survival game on a hex-grid world with biome ecology,
 * crafting, combat, temperature, water, and food systems.
 */

import { BIOMES, BIOME_ADJACENCY, getBiomeTemperatureModifier } from './data/biomes.js';
import { generateAnimals, getAnimalsForBiome } from './data/animals.js';
import { generatePlants, getPlantsForBiome } from './data/plants.js';
import { RAW_MATERIALS, CRAFTED_ITEMS } from './data/materials.js';
import { RECIPES, getAvailableRecipes } from './data/recipes.js';

// ---------------------------------------------------------------------------
//  Hex Math Utilities (axial coordinates, flat-top hexagons)
// ---------------------------------------------------------------------------

const HEX_DIRECTIONS = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 },
];

function hexDistance(a, b) {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  return (Math.abs(dq) + Math.abs(dq + dr) + Math.abs(dr)) / 2;
}

function hexNeighbors(q, r) {
  return HEX_DIRECTIONS.map(d => ({ q: q + d.q, r: r + d.r }));
}

function hexToPixel(q, r, size) {
  // Flat-top hex layout
  const x = size * (3 / 2 * q);
  const y = size * (Math.sqrt(3) / 2 * q + Math.sqrt(3) * r);
  return { x, y };
}

function pixelToHex(x, y, size) {
  // Inverse of flat-top hex layout
  const q = (2 / 3 * x) / size;
  const r = (-1 / 3 * x + Math.sqrt(3) / 3 * y) / size;
  // Round to nearest hex
  return hexRound(q, r);
}

function hexRound(q, r) {
  const s = -q - r;
  let rq = Math.round(q);
  let rr = Math.round(r);
  let rs = Math.round(s);
  const dq = Math.abs(rq - q);
  const dr = Math.abs(rr - r);
  const ds = Math.abs(rs - s);
  if (dq > dr && dq > ds) {
    rq = -rr - rs;
  } else if (dr > ds) {
    rr = -rq - rs;
  }
  return { q: rq, r: rr };
}

function hexRing(center, radius) {
  if (radius === 0) return [{ q: center.q, r: center.r }];
  const results = [];
  // Start at center + direction[4] * radius
  let hex = { q: center.q + HEX_DIRECTIONS[4].q * radius, r: center.r + HEX_DIRECTIONS[4].r * radius };
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < radius; j++) {
      results.push({ q: hex.q, r: hex.r });
      hex = { q: hex.q + HEX_DIRECTIONS[i].q, r: hex.r + HEX_DIRECTIONS[i].r };
    }
  }
  return results;
}

function hexesInRange(center, range) {
  const results = [];
  for (let q = -range; q <= range; q++) {
    const r1 = Math.max(-range, -q - range);
    const r2 = Math.min(range, -q + range);
    for (let r = r1; r <= r2; r++) {
      results.push({ q: center.q + q, r: center.r + r });
    }
  }
  return results;
}

// ---------------------------------------------------------------------------
//  Seeded Random Number Generator (mulberry32)
// ---------------------------------------------------------------------------

class SeededRNG {
  constructor(seed) {
    if (typeof seed === 'string') {
      // Hash string to a 32-bit integer
      let h = 0;
      for (let i = 0; i < seed.length; i++) {
        h = ((h << 5) - h + seed.charCodeAt(i)) | 0;
      }
      this._state = h >>> 0;
    } else {
      this._state = (seed >>> 0) || 1;
    }
    if (this._state === 0) this._state = 1;
  }

  next() {
    // mulberry32
    let t = (this._state += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  nextInt(min, max) {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  pick(array) {
    if (!array || array.length === 0) return undefined;
    return array[Math.floor(this.next() * array.length)];
  }

  shuffle(array) {
    const a = array.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  chance(probability) {
    return this.next() < probability;
  }
}

// ---------------------------------------------------------------------------
//  Sub-hex topology helpers
//  Sub-hex indices: 0 = center, 1-6 = ring (matching HEX_DIRECTIONS order)
// ---------------------------------------------------------------------------

// Adjacency within a single biome's 7 sub-hexes
const SUB_HEX_ADJACENCY = {
  0: [1, 2, 3, 4, 5, 6],         // center touches all ring hexes
  1: [0, 2, 6],                   // ring hex 1
  2: [0, 1, 3],
  3: [0, 2, 4],
  4: [0, 3, 5],
  5: [0, 4, 6],
  6: [0, 5, 1],
};

// Which biome-level direction each edge sub-hex faces
// Sub-hex 1 faces direction 0, sub-hex 2 faces direction 1, etc.
const SUB_HEX_EXIT_DIRECTION = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5 };
// Reverse: entering from direction d arrives at sub-hex d+1
function entrySubHexFromDirection(dir) {
  return dir + 1; // 0->1, 1->2, ... 5->6
}
// Opposite direction
function oppositeDirection(dir) {
  return (dir + 3) % 6;
}

// ---------------------------------------------------------------------------
//  World Generation
// ---------------------------------------------------------------------------

const MAP_SIZES = {
  small: 5,
  medium: 8,
  large: 13,
  huge: 20,
};

class World {
  constructor(config) {
    this.difficulty = config.difficulty || 5;
    this.mapRadius = MAP_SIZES[config.mapSize] || MAP_SIZES.medium;
    this.seed = config.seed || 'aftermath';
    this.rng = new SeededRNG(this.seed);
    // World population config
    this.animalVariety = config.animalVariety || 'medium';
    this.plantVariety = config.plantVariety || 'medium';
    this.animalDensity = config.animalDensity || 5;
    this.plantDensity = config.plantDensity || 5;
    this.materialAbundance = config.materialAbundance || 'normal';
    this.aggressionRatio = config.aggressionRatio || 5;
    this.waterFrequency = config.waterFrequency || 'normal';
    this.rareChance = config.rareChance || 'normal';
    this.biomes = new Map();          // "bq,br" -> biome data
    this.modifiedHexes = new Map();   // "bq,br:subIdx" -> modifications
    this.rivers = [];                 // [{path: [{q,r}, ...]}]
    this.biomeKeys = Object.keys(BIOMES);
    this.landBiomeKeys = this.biomeKeys.filter(
      k => !['deep_ocean', 'shallow_ocean', 'coral_reef', 'kelp_forest'].includes(k)
    );
    this.waterBiomeKeys = ['deep_ocean', 'shallow_ocean', 'coral_reef', 'kelp_forest'];
  }

  generate() {
    this._generateHeightmap();
    this._assignBiomeTypes();
    this._relaxBiomeAdjacency(3);
    this._placeWaterFeatures();
    this._populateSubHexes();
    return this;
  }

  // ---- Heightmap generation (diamond-square-like via value noise) ----

  _generateHeightmap() {
    const allHexes = hexesInRange({ q: 0, r: 0 }, this.mapRadius);
    for (const h of allHexes) {
      const key = `${h.q},${h.r}`;
      const dist = hexDistance(h, { q: 0, r: 0 });
      // Value noise: sum of several octaves of pseudo-random values
      const height = this._noiseAt(h.q, h.r);
      // Edge falloff: hexes near map edge trend toward water
      const edgeFactor = 1 - (dist / (this.mapRadius + 1));
      const rawHeight = height * edgeFactor;
      const clampedHeight = Math.max(0, Math.min(10, Math.round(rawHeight * 10)));
      this.biomes.set(key, {
        biomeType: null,
        height: clampedHeight,
        subHexes: [],
        rivers: false,
        lakes: false,
        q: h.q,
        r: h.r,
      });
    }
  }

  _noiseAt(q, r) {
    // Multi-octave value noise using seeded hash
    let val = 0;
    let amp = 1;
    let freq = 0.12;
    let maxAmp = 0;
    for (let oct = 0; oct < 5; oct++) {
      val += amp * this._hashNoise(q * freq, r * freq, oct);
      maxAmp += amp;
      amp *= 0.5;
      freq *= 2.1;
    }
    return (val / maxAmp + 1) / 2; // normalize to 0-1
  }

  _hashNoise(x, y, octave) {
    // Smooth value noise via bilinear interpolation of lattice points
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    // Smoothstep
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const n00 = this._lattice(ix, iy, octave);
    const n10 = this._lattice(ix + 1, iy, octave);
    const n01 = this._lattice(ix, iy + 1, octave);
    const n11 = this._lattice(ix + 1, iy + 1, octave);
    const nx0 = n00 * (1 - sx) + n10 * sx;
    const nx1 = n01 * (1 - sx) + n11 * sx;
    return nx0 * (1 - sy) + nx1 * sy;
  }

  _lattice(ix, iy, octave) {
    // Deterministic hash -> value in [-1, 1]
    let h = ix * 374761393 + iy * 668265263 + octave * 1274126177;
    h = ((h ^ (this._state || this.rng._state)) * 1103515245 + 12345) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    h = h ^ (h >>> 16);
    return (h & 0x7fffffff) / 0x3fffffff - 1;
  }

  // ---- Biome type assignment ----

  _assignBiomeTypes() {
    for (const [key, data] of this.biomes) {
      const h = data.height;
      if (h <= 1) {
        // Water biomes
        if (h === 0) {
          data.biomeType = this.rng.chance(0.3) ? 'deep_ocean' : 'shallow_ocean';
        } else {
          const coastalTypes = ['coastal_beach', 'mangrove', 'estuary', 'marsh', 'river_delta', 'shallow_ocean'];
          data.biomeType = this.rng.pick(coastalTypes);
        }
      } else if (h >= 8) {
        // High altitude
        const highTypes = ['alpine_rocky', 'ice_sheet', 'volcanic'];
        const weights = [0.6, 0.25, 0.15];
        data.biomeType = this._weightedPick(highTypes, weights);
      } else if (h >= 6) {
        const midHighTypes = ['alpine_meadow', 'alpine_rocky', 'boreal_forest', 'cloud_forest'];
        data.biomeType = this.rng.pick(midHighTypes);
      } else {
        // Mid-range: pick based on a pseudo-latitude (use r coordinate as latitude proxy)
        const normalizedR = (data.r + this.mapRadius) / (2 * this.mapRadius);
        data.biomeType = this._pickMidBiome(h, normalizedR);
      }
    }
  }

  _pickMidBiome(height, latitude) {
    // latitude 0 = "north/cold", 1 = "south/warm"
    const temp = latitude; // 0=cold, 1=warm
    let candidates;
    if (temp < 0.2) {
      candidates = ['tundra', 'taiga', 'boreal_forest', 'bog'];
    } else if (temp < 0.4) {
      candidates = ['boreal_forest', 'temperate_forest', 'grassland', 'prairie', 'lake_shore', 'wetland', 'marsh'];
    } else if (temp < 0.6) {
      candidates = ['temperate_forest', 'grassland', 'prairie', 'mediterranean', 'chaparral', 'lake_shore', 'steppe'];
    } else if (temp < 0.8) {
      candidates = ['savanna', 'tropical_dry_forest', 'scrubland', 'desert_hot', 'desert_cold', 'chaparral', 'steppe'];
    } else {
      candidates = ['tropical_rainforest', 'tropical_dry_forest', 'savanna', 'bamboo_forest', 'mangrove', 'swamp'];
    }
    // Filter for valid height ranges
    const valid = candidates.filter(b => {
      const biome = BIOMES[b];
      return biome && height >= biome.heightRange[0] && height <= biome.heightRange[1];
    });
    if (valid.length > 0) return this.rng.pick(valid);
    // Fallback: any land biome matching height
    const fallback = this.landBiomeKeys.filter(b => {
      const biome = BIOMES[b];
      return height >= biome.heightRange[0] && height <= biome.heightRange[1];
    });
    return fallback.length > 0 ? this.rng.pick(fallback) : 'grassland';
  }

  _weightedPick(items, weights) {
    const total = weights.reduce((s, w) => s + w, 0);
    let r = this.rng.next() * total;
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  // ---- Relaxation: fix adjacency violations ----

  _relaxBiomeAdjacency(iterations) {
    for (let iter = 0; iter < iterations; iter++) {
      let changed = false;
      for (const [key, data] of this.biomes) {
        if (!data.biomeType) continue;
        const adj = BIOME_ADJACENCY[data.biomeType];
        if (!adj) continue;
        const neighbors = hexNeighbors(data.q, data.r);
        let violation = false;
        for (const n of neighbors) {
          const nKey = `${n.q},${n.r}`;
          const nData = this.biomes.get(nKey);
          if (!nData || !nData.biomeType) continue;
          // Check if neighbor's biome is compatible (either in our adj list or we in theirs)
          const ourAdj = adj;
          const theirAdj = BIOME_ADJACENCY[nData.biomeType];
          if (!ourAdj.includes(nData.biomeType) && (!theirAdj || !theirAdj.includes(data.biomeType))) {
            violation = true;
            break;
          }
        }
        if (violation) {
          // Try to find a better biome type that fits the height and neighbors
          const neighborTypes = neighbors
            .map(n => this.biomes.get(`${n.q},${n.r}`))
            .filter(n => n && n.biomeType)
            .map(n => n.biomeType);
          const replacement = this._findCompatibleBiome(data.height, neighborTypes);
          if (replacement && replacement !== data.biomeType) {
            data.biomeType = replacement;
            changed = true;
          }
        }
      }
      if (!changed) break;
    }
  }

  _findCompatibleBiome(height, neighborTypes) {
    // Collect all biomes that are adjacent-compatible with at least half the neighbors
    const candidates = this.biomeKeys.filter(b => {
      const biome = BIOMES[b];
      if (!biome) return false;
      if (height < biome.heightRange[0] || height > biome.heightRange[1]) return false;
      const adj = BIOME_ADJACENCY[b] || [];
      let compatible = 0;
      for (const nt of neighborTypes) {
        if (adj.includes(nt) || (BIOME_ADJACENCY[nt] && BIOME_ADJACENCY[nt].includes(b))) {
          compatible++;
        }
      }
      return compatible >= Math.floor(neighborTypes.length / 2);
    });
    return candidates.length > 0 ? this.rng.pick(candidates) : null;
  }

  // ---- Water features ----

  _placeWaterFeatures() {
    // Find local maxima and trace rivers downhill
    const entries = [...this.biomes.entries()];
    const highPoints = entries
      .filter(([, d]) => d.height >= 5)
      .sort((a, b) => b[1].height - a[1].height)
      .slice(0, Math.floor(entries.length * 0.05) + 1);

    for (const [, startData] of highPoints) {
      if (!this.rng.chance(0.5)) continue;
      const riverPath = this._traceRiver(startData);
      if (riverPath.length >= 3) {
        this.rivers.push({ path: riverPath });
        for (const step of riverPath) {
          const key = `${step.q},${step.r}`;
          const bd = this.biomes.get(key);
          if (bd) bd.rivers = true;
        }
      }
    }

    // Lakes: find local height depressions
    for (const [key, data] of this.biomes) {
      if (data.height >= 2 && data.height <= 5) {
        const neighbors = hexNeighbors(data.q, data.r);
        const allHigher = neighbors.every(n => {
          const nd = this.biomes.get(`${n.q},${n.r}`);
          return !nd || nd.height >= data.height;
        });
        if (allHigher && this.rng.chance(0.3)) {
          data.lakes = true;
          // Optionally change biome type to lake_shore
          if (BIOMES.lake_shore && data.height >= BIOMES.lake_shore.heightRange[0] && data.height <= BIOMES.lake_shore.heightRange[1]) {
            data.biomeType = 'lake_shore';
          }
        }
      }
    }
  }

  _traceRiver(startData) {
    const path = [{ q: startData.q, r: startData.r }];
    const visited = new Set([`${startData.q},${startData.r}`]);
    let current = startData;
    for (let step = 0; step < 50; step++) {
      const neighbors = hexNeighbors(current.q, current.r);
      let best = null;
      let bestHeight = current.height;
      for (const n of neighbors) {
        const key = `${n.q},${n.r}`;
        if (visited.has(key)) continue;
        const nd = this.biomes.get(key);
        if (!nd) continue;
        if (nd.height < bestHeight || (nd.height === bestHeight && this.rng.chance(0.3))) {
          best = nd;
          bestHeight = nd.height;
        }
      }
      if (!best) break;
      path.push({ q: best.q, r: best.r });
      visited.add(`${best.q},${best.r}`);
      current = best;
      if (best.height <= 1) break; // reached water
    }
    return path;
  }

  // ---- Sub-hex population ----

  _populateSubHexes() {
    // Config-driven multipliers
    const animalDensityMult = this.animalDensity / 5;  // 1=0.2x, 5=1x, 10=2x
    const plantDensityMult = this.plantDensity / 5;
    const matAbundanceMap = { scarce: 0.3, low: 0.6, normal: 1, abundant: 1.5, rich: 2.5 };
    const matMult = matAbundanceMap[this.materialAbundance] || 1;
    const waterMap = { rare: 0.15, low: 0.3, normal: 0.5, common: 0.7, abundant: 0.9 };
    const waterChance = waterMap[this.waterFrequency] || 0.5;
    const rareMap = { none: 0, very_low: 0.03, low: 0.07, normal: 0.15, high: 0.3, very_high: 0.5 };
    const rareMult = rareMap[this.rareChance] || 0.15;
    const aggrMult = this.aggressionRatio / 5;  // 0=0x, 5=1x, 10=2x

    // Animal variety filtering: limit the species pool
    const varietyLimitMap = { minimal: 200, low: 500, medium: 1000, high: 2000, extreme: 99999 };
    const animalLimit = varietyLimitMap[this.animalVariety] || 1000;
    const plantLimit = varietyLimitMap[this.plantVariety] || 1000;

    // Pre-filter global species pools
    let _animalPool = null;
    let _plantPool = null;
    try {
      const allAnimals = generateAnimals(this.seed);
      if (allAnimals && allAnimals.size > animalLimit) {
        const entries = [...allAnimals.entries()].slice(0, animalLimit);
        _animalPool = new Map(entries);
      } else {
        _animalPool = allAnimals;
      }
    } catch (_) { /* no animals module */ }
    try {
      const allPlants = generatePlants(this.seed);
      if (allPlants && allPlants.size > plantLimit) {
        const entries = [...allPlants.entries()].slice(0, plantLimit);
        _plantPool = new Map(entries);
      } else {
        _plantPool = allPlants;
      }
    } catch (_) { /* no plants module */ }

    // Helper to get animals for a biome from our filtered pool
    const getAnimals = (biomeType) => {
      if (!_animalPool) return [];
      const result = [];
      for (const [, a] of _animalPool) {
        if (a.biomes && a.biomes.includes(biomeType)) result.push(a);
      }
      return result;
    };
    const getPlants = (biomeType) => {
      if (!_plantPool) return [];
      const result = [];
      for (const [, p] of _plantPool) {
        if (p.biomes && p.biomes.includes(biomeType)) result.push(p);
      }
      return result;
    };

    for (const [key, data] of this.biomes) {
      const biome = BIOMES[data.biomeType];
      if (!biome) {
        data.subHexes = Array.from({ length: 7 }, () => ({
          animals: [], plants: [], materials: [], structures: [], searched: false,
          visited: false, hasWater: false, hasCave: false, hasTree: false,
        }));
        continue;
      }
      data.subHexes = [];
      for (let i = 0; i < 7; i++) {
        const subHex = {
          animals: [],
          plants: [],
          materials: [],
          structures: [],
          searched: false,
          visited: false,
          hasWater: (biome.hasWater && (i === 0 || this.rng.chance(waterChance))) || data.rivers || data.lakes,
          hasCave: ['alpine_rocky', 'volcanic', 'cave_system'].includes(data.biomeType) ?
            this.rng.chance(0.4) : this.rng.chance(0.05),
          hasTree: biome.treeLevel > 0 && this.rng.chance(biome.treeLevel / 6),
        };

        // Populate animals (config-driven density and aggression)
        const biomeAnimals = getAnimals(data.biomeType);
        if (biomeAnimals.length > 0) {
          const baseCount = Math.ceil(biome.animalDensity / 3);
          const numAnimals = this.rng.nextInt(0, Math.max(1, Math.round(baseCount * animalDensityMult)));
          for (let a = 0; a < numAnimals; a++) {
            // Filter by aggression ratio: higher ratio = more aggressive animals picked
            let candidate = this.rng.pick(biomeAnimals);
            if (candidate) {
              // Aggression filtering: re-roll passive animals when aggression is high
              if (aggrMult > 1 && candidate.behavior === 'passive' && this.rng.chance((aggrMult - 1) * 0.3)) {
                const aggressive = biomeAnimals.filter(x => x.behavior === 'aggressive' || x.behavior === 'territorial');
                if (aggressive.length > 0) candidate = this.rng.pick(aggressive);
              }
              // Re-roll aggressive when aggression is low
              if (aggrMult < 1 && candidate.behavior === 'aggressive' && this.rng.chance((1 - aggrMult) * 0.5)) {
                const peaceful = biomeAnimals.filter(x => x.behavior === 'passive' || x.behavior === 'neutral' || x.behavior === 'beneficial');
                if (peaceful.length > 0) candidate = this.rng.pick(peaceful);
              }
              subHex.animals.push({
                ...candidate,
                instanceId: `${key}:${i}:${candidate.id}:${a}`,
                currentHp: candidate.attackLevel || 1,
              });
            }
          }
        }

        // Populate plants (config-driven density)
        const biomePlants = getPlants(data.biomeType);
        if (biomePlants.length > 0) {
          const baseCount = Math.ceil(biome.vegetationDensity / 2);
          const numPlants = this.rng.nextInt(0, Math.max(1, Math.round(baseCount * plantDensityMult)));
          for (let p = 0; p < numPlants; p++) {
            const plant = this.rng.pick(biomePlants);
            if (plant) {
              subHex.plants.push({
                ...plant,
                instanceId: `${key}:${i}:${plant.id}:${p}`,
                quantity: this.rng.nextInt(1, 5),
              });
            }
          }
        }

        // Populate raw materials (config-driven abundance)
        if (biome.commonMaterials) {
          const baseCount = Math.ceil(biome.materialAbundance / 2);
          const numMaterials = this.rng.nextInt(1, Math.max(1, Math.round(baseCount * matMult)));
          for (let m = 0; m < numMaterials; m++) {
            const matId = this.rng.pick(biome.commonMaterials);
            const matDef = RAW_MATERIALS ? RAW_MATERIALS[matId] : null;
            subHex.materials.push({
              id: matId,
              name: matDef ? matDef.name : matId,
              quantity: this.rng.nextInt(1, Math.round(8 * matMult)),
              ...(matDef || {}),
            });
          }
          // Rare materials (config-driven chance)
          if (biome.rareMaterials && this.rng.chance(rareMult - this.difficulty * 0.01)) {
            const rareId = this.rng.pick(biome.rareMaterials);
            const rareDef = RAW_MATERIALS ? RAW_MATERIALS[rareId] : null;
            subHex.materials.push({
              id: rareId,
              name: rareDef ? rareDef.name : rareId,
              quantity: this.rng.nextInt(1, 3),
              rare: true,
              ...(rareDef || {}),
            });
          }
        }

        data.subHexes.push(subHex);
      }
    }
  }

  // ---- Queries ----

  getBiome(q, r) {
    return this.biomes.get(`${q},${r}`) || null;
  }

  getSubHex(bq, br, subIdx) {
    const biome = this.getBiome(bq, br);
    if (!biome || subIdx < 0 || subIdx > 6) return null;
    return biome.subHexes[subIdx];
  }

  isInBounds(q, r) {
    return hexDistance({ q, r }, { q: 0, r: 0 }) <= this.mapRadius;
  }

  // Move animals across sub-hexes each turn
  moveAnimals() {
    for (const [key, data] of this.biomes) {
      for (let i = 0; i < 7; i++) {
        const sub = data.subHexes[i];
        if (!sub) continue;
        const movers = [];
        const stayers = [];
        for (const animal of sub.animals) {
          const moveSpeed = animal.moveSpeed || 1;
          if (this.rng.chance(0.4 * moveSpeed)) {
            movers.push(animal);
          } else {
            stayers.push(animal);
          }
        }
        sub.animals = stayers;
        for (const animal of movers) {
          // Pick a random adjacent sub-hex, or cross biome boundary
          const adjIndices = SUB_HEX_ADJACENCY[i];
          const targetIdx = this.rng.pick(adjIndices);
          if (targetIdx === undefined) continue;

          // Check if should leave biome (from edge sub-hex)
          if (targetIdx !== 0 && this.rng.chance(0.15)) {
            const dir = SUB_HEX_EXIT_DIRECTION[targetIdx];
            if (dir !== undefined) {
              const neighbor = hexNeighbors(data.q, data.r)[dir];
              const nKey = `${neighbor.q},${neighbor.r}`;
              const nData = this.biomes.get(nKey);
              if (nData) {
                // Check biome compatibility
                const animalBiomes = animal.biomes || [];
                if (animalBiomes.length === 0 || animalBiomes.includes(nData.biomeType)) {
                  const entryIdx = entrySubHexFromDirection(oppositeDirection(dir));
                  if (nData.subHexes[entryIdx]) {
                    animal.instanceId = `${nKey}:${entryIdx}:${animal.id}:${Date.now()}`;
                    nData.subHexes[entryIdx].animals.push(animal);
                    continue;
                  }
                }
              }
            }
          }
          // Stay in same biome, move to adjacent sub-hex
          if (data.subHexes[targetIdx]) {
            animal.instanceId = `${key}:${targetIdx}:${animal.id}:${Date.now()}`;
            data.subHexes[targetIdx].animals.push(animal);
          }
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
//  Player
// ---------------------------------------------------------------------------

class Player {
  constructor(config) {
    this.biomePos = { q: 0, r: 0 };
    this.subHexIndex = 0;
    this.strength = config.startingStrength || 5;
    this.maxStrength = this.strength;
    this.equipment = {
      head: null,
      torso: null,
      leftArm: null,
      rightArm: null,
      leftHand: null,
      rightHand: null,
      leftLeg: null,
      rightLeg: null,
    };
    this.inventory = [];
    this.maxCarryWeight = this.maxStrength * 3;
    this.position = 'ground'; // ground|tree|water|cave
    this.discovered = {
      animals: new Set(),
      plants: new Set(),
      materials: new Set(),
      biomes: new Set(),
    };
    this.actionsThisTurn = 0;
    this.maxActions = Math.max(1, Math.floor(this.strength / 2));
    this.hasFire = false;
    this.hasShelter = false;
  }

  get currentCarryWeight() {
    return Math.min(this.maxCarryWeight, this.strength * 3);
  }

  get inventoryWeight() {
    return this.inventory.reduce((sum, item) => sum + (item.weight || 0.5) * item.count, 0);
  }

  get totalDefense() {
    let def = 0;
    for (const slot of Object.values(this.equipment)) {
      if (slot && slot.defenseLevel) def += slot.defenseLevel;
    }
    return def;
  }

  get weaponAttack() {
    // Check both hands for weapons
    const weapons = [this.equipment.leftHand, this.equipment.rightHand].filter(w => w && w.attackLevel);
    if (weapons.length === 0) return 0;
    return Math.max(...weapons.map(w => w.attackLevel));
  }

  get attackLevel() {
    let base = this.weaponAttack;
    if (this.strength > 5) base += 1;
    else if (this.strength <= 3) base -= 1;
    return Math.max(0, base);
  }

  canAct() {
    // Cannot voluntarily go to 0 strength
    return this.strength > 1 && this.actionsThisTurn < this.maxActions;
  }

  spendAction() {
    if (this.strength <= 1) return false;
    this.strength -= 1;
    this.actionsThisTurn += 1;
    return true;
  }

  updateMaxActions(phase) {
    if (phase === 'night') {
      this.maxActions = (this.hasFire || this.hasShelter) ? 1 : 0;
    } else {
      this.maxActions = Math.max(1, Math.floor(this.strength / 2));
    }
    this.actionsThisTurn = 0;
  }

  addToInventory(item) {
    const weight = (item.weight || 0.5) * (item.count || 1);
    if (this.inventoryWeight + weight > this.currentCarryWeight) {
      return { success: false, reason: 'Too heavy to carry' };
    }
    const existing = this.inventory.find(i => i.itemId === item.itemId && i.durability === item.durability);
    if (existing) {
      existing.count += (item.count || 1);
    } else {
      this.inventory.push({
        itemId: item.itemId,
        count: item.count || 1,
        durability: item.durability !== undefined ? item.durability : null,
        weight: item.weight || 0.5,
        ...item,
      });
    }
    return { success: true };
  }

  removeFromInventory(itemId, count = 1) {
    const idx = this.inventory.findIndex(i => i.itemId === itemId);
    if (idx === -1) return null;
    const item = this.inventory[idx];
    if (item.count <= count) {
      this.inventory.splice(idx, 1);
      return { ...item };
    }
    item.count -= count;
    return { ...item, count };
  }

  hasItem(itemId, count = 1) {
    const item = this.inventory.find(i => i.itemId === itemId);
    return item && item.count >= count;
  }

  hasCuttingTool() {
    const hands = [this.equipment.leftHand, this.equipment.rightHand];
    return hands.some(h => h && (h.cutting === true || h.type === 'cutting_tool' || h.type === 'blade'));
  }
}

// ---------------------------------------------------------------------------
//  Combat Resolver
// ---------------------------------------------------------------------------

class CombatResolver {
  constructor(rng) {
    this.rng = rng || new SeededRNG(Date.now());
  }

  // Animal attacks player (reactive, after player action)
  resolveAnimalAttack(animal, player) {
    let effectiveAttack = (animal.attackLevel || 0) - player.totalDefense;

    // Position modifiers
    if (player.position === 'tree') {
      // Ground mammals cannot attack in trees
      const isFlying = animal.movement === 'flying' || animal.canFly;
      const isClimber = animal.canClimb;
      if (!isFlying && !isClimber) effectiveAttack = 0;
    }
    if (player.position !== 'water') {
      // Fish cannot attack on land
      if (animal.movement === 'swimming' || animal.aquatic) effectiveAttack = 0;
    }
    if (player.position === 'water') {
      // Fish can attack in water
      if (animal.movement === 'swimming' || animal.aquatic) {
        effectiveAttack = (animal.attackLevel || 0) - player.totalDefense;
      }
    }

    if (effectiveAttack <= 0) {
      return { hit: false, damage: 0, message: `${animal.name || 'Animal'} cannot reach you.` };
    }

    player.strength = Math.max(0, player.strength - effectiveAttack);
    return {
      hit: true,
      damage: effectiveAttack,
      message: `${animal.name || 'Animal'} attacks for ${effectiveAttack} damage! Strength: ${player.strength}`,
    };
  }

  // Player attacks animal
  resolvePlayerAttack(player, animal) {
    const playerAttack = player.attackLevel;
    const animalDefense = (animal.attackLevel || 0) - (player.totalDefense || 0);
    const threshold = (animal.attackLevel || 0);

    if (playerAttack > threshold) {
      // Success: animal defeated
      const drops = this._getAnimalDrops(animal, player);
      return {
        success: true,
        drops,
        message: `You defeated ${animal.name || 'the animal'}!`,
      };
    } else {
      // Failure: animal counter-attacks
      const counterAttack = this.resolveAnimalAttack(animal, player);
      return {
        success: false,
        counterAttack,
        message: `You failed to defeat ${animal.name || 'the animal'}. It strikes back!`,
      };
    }
  }

  _getAnimalDrops(animal, player) {
    const drops = [];
    // Meat
    if (animal.drops && animal.drops.meat) {
      drops.push({ itemId: animal.drops.meat, count: 1, weight: animal.weight ? Math.ceil(animal.weight / 10) : 1 });
    } else if (animal.edible !== false) {
      drops.push({ itemId: `${animal.id}_meat`, count: 1, weight: 1 });
    }
    // Skin (requires cutting tool)
    if (player.hasCuttingTool()) {
      if (animal.drops && animal.drops.skin) {
        drops.push({ itemId: animal.drops.skin, count: 1, weight: 0.5 });
      } else if (animal.hasSkin !== false) {
        drops.push({ itemId: `${animal.id}_skin`, count: 1, weight: 0.5 });
      }
      // Bones (requires cutting tool)
      if (animal.drops && animal.drops.bone) {
        drops.push({ itemId: animal.drops.bone, count: 1, weight: 0.3 });
      } else {
        drops.push({ itemId: 'bone', count: 1, weight: 0.3 });
      }
    }
    return drops;
  }

  // Check if an animal reacts to player action
  shouldAnimalReact(animal, action, rng) {
    const trigger = animal.attackTrigger || 'provoked';
    switch (trigger) {
      case 'always':
        return true;
      case 'provoked':
        return action === 'attack' || action === 'gather';
      case 'proximity':
        return (rng || this.rng).chance(0.3);
      case 'territorial':
        return (rng || this.rng).chance(0.5);
      case 'passive':
        return false;
      default:
        return (rng || this.rng).chance(0.1);
    }
  }
}

// ---------------------------------------------------------------------------
//  Turn Manager
// ---------------------------------------------------------------------------

const PHASES = ['morning', 'afternoon', 'night'];

class TurnManager {
  constructor() {
    this.turnNumber = 1;
    this.phase = 'morning';
    this.day = 1;
  }

  get phaseIndex() {
    return PHASES.indexOf(this.phase);
  }

  get hourOfDay() {
    switch (this.phase) {
      case 'morning': return 8;
      case 'afternoon': return 14;
      case 'night': return 22;
      default: return 12;
    }
  }

  advancePhase() {
    const idx = PHASES.indexOf(this.phase);
    if (idx === PHASES.length - 1) {
      this.phase = PHASES[0];
      this.day += 1;
    } else {
      this.phase = PHASES[idx + 1];
    }
    this.turnNumber += 1;
    return { phase: this.phase, day: this.day, turnNumber: this.turnNumber };
  }

  isDaytime() {
    return this.phase === 'morning' || this.phase === 'afternoon';
  }

  getState() {
    return {
      turnNumber: this.turnNumber,
      phase: this.phase,
      day: this.day,
      hourOfDay: this.hourOfDay,
      isDaytime: this.isDaytime(),
    };
  }
}

// ---------------------------------------------------------------------------
//  Main Game Class
// ---------------------------------------------------------------------------

class Game {
  constructor(config = {}) {
    this.config = {
      difficulty: config.difficulty || 5,
      mapSize: config.mapSize || 'medium',
      seed: config.seed || 'aftermath_' + Date.now(),
      startingStrength: config.startingStrength || 5,
      // World configuration
      animalVariety: config.animalVariety || 'medium',    // minimal|low|medium|high|extreme
      plantVariety: config.plantVariety || 'medium',      // minimal|low|medium|high|extreme
      animalDensity: config.animalDensity || 5,           // 1-10
      plantDensity: config.plantDensity || 5,             // 1-10
      materialAbundance: config.materialAbundance || 'normal', // scarce|low|normal|abundant|rich
      aggressionRatio: config.aggressionRatio || 5,       // 0-10
      waterFrequency: config.waterFrequency || 'normal',  // rare|low|normal|common|abundant
      rareChance: config.rareChance || 'normal',          // none|very_low|low|normal|high|very_high
    };
    this.world = null;
    this.player = null;
    this.turnManager = null;
    this.combatResolver = null;
    this.rng = null;
    this.log = [];
    this._initialized = false;

    // Survival goal: survive N days based on difficulty
    this.survivalGoalDays = this._calcSurvivalGoal(this.config.difficulty);
    this.victory = false;

    // Achievements system
    this.achievements = {};
    this._initAchievements();
  }

  _calcSurvivalGoal(difficulty) {
    // Easy = fewer days to survive, hard = more
    const goals = { 1:5, 2:8, 3:12, 4:16, 5:20, 6:25, 7:30, 8:40, 9:50, 10:60 };
    return goals[difficulty] || 20;
  }

  _initAchievements() {
    const defs = [
      // Exploration
      { id:'first_steps', name:'First Steps', desc:'Move to a new hex for the first time', category:'exploration' },
      { id:'biome_explorer', name:'Biome Explorer', desc:'Discover 5 different biome types', category:'exploration', threshold:5 },
      { id:'biome_master', name:'Biome Master', desc:'Discover 15 different biome types', category:'exploration', threshold:15 },
      { id:'biome_legend', name:'Biome Legend', desc:'Discover 25 different biome types', category:'exploration', threshold:25 },
      { id:'cartographer', name:'Cartographer', desc:'Visit 50 different hexes', category:'exploration', threshold:50 },
      { id:'world_wanderer', name:'World Wanderer', desc:'Visit 100 different hexes', category:'exploration', threshold:100 },
      { id:'peak_climber', name:'Peak Climber', desc:'Reach height level 8 or above', category:'exploration' },
      { id:'deep_diver', name:'Deep Diver', desc:'Enter a water biome', category:'exploration' },
      { id:'cave_spelunker', name:'Cave Spelunker', desc:'Enter a cave system', category:'exploration' },

      // Survival
      { id:'first_fire', name:'First Fire', desc:'Build your first fire', category:'survival' },
      { id:'first_shelter', name:'First Shelter', desc:'Build your first shelter', category:'survival' },
      { id:'hydrated', name:'Hydrated', desc:'Find a water source', category:'survival' },
      { id:'well_fed', name:'Well Fed', desc:'Eat cooked food for the first time', category:'survival' },
      { id:'survivor_1', name:'Day Survivor', desc:'Survive 1 full day', category:'survival' },
      { id:'survivor_5', name:'Week Survivor', desc:'Survive 5 days', category:'survival', threshold:5 },
      { id:'survivor_10', name:'Tenacious', desc:'Survive 10 days', category:'survival', threshold:10 },
      { id:'survivor_20', name:'Enduring', desc:'Survive 20 days', category:'survival', threshold:20 },
      { id:'survivor_50', name:'Unbreakable', desc:'Survive 50 days', category:'survival', threshold:50 },
      { id:'cold_survivor', name:'Cold Survivor', desc:'Survive cold level 2 or higher', category:'survival' },
      { id:'full_strength', name:'Full Strength', desc:'Reach maximum strength', category:'survival' },

      // Combat
      { id:'first_kill', name:'First Kill', desc:'Defeat an animal for the first time', category:'combat' },
      { id:'predator_slayer', name:'Predator Slayer', desc:'Defeat an aggressive animal', category:'combat' },
      { id:'hunter_10', name:'Seasoned Hunter', desc:'Defeat 10 animals', category:'combat', threshold:10 },
      { id:'hunter_50', name:'Master Hunter', desc:'Defeat 50 animals', category:'combat', threshold:50 },
      { id:'survived_attack', name:'Scarred', desc:'Survive an animal attack', category:'combat' },
      { id:'climbed_safety', name:'Tree Hugger', desc:'Climb a tree to escape danger', category:'combat' },

      // Crafting
      { id:'first_craft', name:'First Craft', desc:'Craft your first item', category:'crafting' },
      { id:'tier2_craft', name:'Stone Crafter', desc:'Craft a Tier 2 item', category:'crafting' },
      { id:'tier3_craft', name:'Artisan', desc:'Craft a Tier 3 item', category:'crafting' },
      { id:'tier4_craft', name:'Builder', desc:'Craft a Tier 4 item', category:'crafting' },
      { id:'tier5_craft', name:'Metallurgist', desc:'Craft a Tier 5 item', category:'crafting' },
      { id:'tier6_craft', name:'Iron Smith', desc:'Craft a Tier 6 item', category:'crafting' },
      { id:'tier7_craft', name:'Engineer', desc:'Craft a Tier 7 item', category:'crafting' },
      { id:'tier8_craft', name:'Visionary', desc:'Craft a Tier 8 item', category:'crafting' },
      { id:'crafter_10', name:'Crafty', desc:'Craft 10 different items', category:'crafting', threshold:10 },
      { id:'crafter_50', name:'Master Crafter', desc:'Craft 50 different items', category:'crafting', threshold:50 },
      { id:'crafter_100', name:'Legendary Crafter', desc:'Craft 100 different items', category:'crafting', threshold:100 },

      // Discovery
      { id:'naturalist_10', name:'Budding Naturalist', desc:'Discover 10 animal species', category:'discovery', threshold:10 },
      { id:'naturalist_50', name:'Naturalist', desc:'Discover 50 animal species', category:'discovery', threshold:50 },
      { id:'naturalist_100', name:'Master Naturalist', desc:'Discover 100 animal species', category:'discovery', threshold:100 },
      { id:'botanist_10', name:'Green Thumb', desc:'Discover 10 plant species', category:'discovery', threshold:10 },
      { id:'botanist_50', name:'Botanist', desc:'Discover 50 plant species', category:'discovery', threshold:50 },
      { id:'botanist_100', name:'Master Botanist', desc:'Discover 100 plant species', category:'discovery', threshold:100 },
      { id:'geologist_10', name:'Rock Collector', desc:'Discover 10 materials', category:'discovery', threshold:10 },

      // Victory
      { id:'victory', name:'Survivor', desc:'Survive the required number of days', category:'victory' },
    ];

    for (const d of defs) {
      this.achievements[d.id] = { ...d, unlocked: false, unlockedDay: null };
    }
    this._achievementCounters = {
      hexesVisited: new Set(),
      animalsDefeated: 0,
      itemsCrafted: new Set(),
    };
  }

  _checkAchievement(id) {
    const a = this.achievements[id];
    if (!a || a.unlocked) return false;
    a.unlocked = true;
    a.unlockedDay = this.turnManager ? this.turnManager.day : 1;
    this._log(`Achievement unlocked: ${a.name} - ${a.desc}`, 'success');
    return true;
  }

  _checkThresholdAchievements() {
    const tm = this.turnManager;
    const p = this.player;
    if (!tm || !p) return;

    // Day survival
    if (tm.day >= 1) this._checkAchievement('survivor_1');
    if (tm.day >= 5) this._checkAchievement('survivor_5');
    if (tm.day >= 10) this._checkAchievement('survivor_10');
    if (tm.day >= 20) this._checkAchievement('survivor_20');
    if (tm.day >= 50) this._checkAchievement('survivor_50');

    // Biome discovery
    const biomeCount = p.discovered.biomes.size;
    if (biomeCount >= 5) this._checkAchievement('biome_explorer');
    if (biomeCount >= 15) this._checkAchievement('biome_master');
    if (biomeCount >= 25) this._checkAchievement('biome_legend');

    // Hex visits
    const hexCount = this._achievementCounters.hexesVisited.size;
    if (hexCount >= 50) this._checkAchievement('cartographer');
    if (hexCount >= 100) this._checkAchievement('world_wanderer');

    // Animal discovery
    const animalCount = p.discovered.animals.size;
    if (animalCount >= 10) this._checkAchievement('naturalist_10');
    if (animalCount >= 50) this._checkAchievement('naturalist_50');
    if (animalCount >= 100) this._checkAchievement('naturalist_100');

    // Plant discovery
    const plantCount = p.discovered.plants.size;
    if (plantCount >= 10) this._checkAchievement('botanist_10');
    if (plantCount >= 50) this._checkAchievement('botanist_50');
    if (plantCount >= 100) this._checkAchievement('botanist_100');

    // Material discovery
    if (p.discovered.materials.size >= 10) this._checkAchievement('geologist_10');

    // Combat
    const kills = this._achievementCounters.animalsDefeated;
    if (kills >= 10) this._checkAchievement('hunter_10');
    if (kills >= 50) this._checkAchievement('hunter_50');

    // Crafting
    const crafts = this._achievementCounters.itemsCrafted.size;
    if (crafts >= 10) this._checkAchievement('crafter_10');
    if (crafts >= 50) this._checkAchievement('crafter_50');
    if (crafts >= 100) this._checkAchievement('crafter_100');

    // Strength
    if (p.strength >= p.maxStrength) this._checkAchievement('full_strength');

    // Victory check
    if (tm.day >= this.survivalGoalDays && !this.victory) {
      this.victory = true;
      this._checkAchievement('victory');
      this._log(`VICTORY! You survived ${this.survivalGoalDays} days in the aftermath!`, 'success');
    }
  }

  // ---------- Core ----------

  init() {
    this.rng = new SeededRNG(this.config.seed);
    this.world = new World(this.config);
    this.world.generate();
    this.player = new Player(this.config);
    this.turnManager = new TurnManager();
    this.combatResolver = new CombatResolver(this.rng);

    // Place player at a hospitable starting biome near center
    this._placePlayer();

    // Discover starting location
    this._revealCurrentHex();
    this.player.updateMaxActions(this.turnManager.phase);

    this._visitedWorldHexes = new Set();
    this._markCurrentHexVisited();
    this._log('You awaken in the aftermath. Survive.');
    this._initialized = true;
    return this.getGameState();
  }

  _placePlayer() {
    // Search outward from center for a livable biome
    const preferredStarts = [
      'temperate_forest', 'grassland', 'prairie', 'mediterranean',
      'lake_shore', 'coastal_beach', 'tropical_dry_forest', 'savanna',
    ];
    for (let radius = 0; radius <= this.world.mapRadius; radius++) {
      const ring = radius === 0 ? [{ q: 0, r: 0 }] : hexRing({ q: 0, r: 0 }, radius);
      for (const hex of ring) {
        const biome = this.world.getBiome(hex.q, hex.r);
        if (biome && preferredStarts.includes(biome.biomeType)) {
          this.player.biomePos = { q: hex.q, r: hex.r };
          this.player.subHexIndex = 0;
          return;
        }
      }
    }
    // Fallback: center
    this.player.biomePos = { q: 0, r: 0 };
    this.player.subHexIndex = 0;
  }

  // ---------- Player Actions ----------

  move(direction) {
    if (!this._canDoAction()) return this._actionError('Cannot act right now.');
    if (!this.turnManager.isDaytime()) return this._actionError('Cannot move at night.');

    const { biomePos, subHexIndex } = this.player;
    const currentBiome = this.world.getBiome(biomePos.q, biomePos.r);
    if (!currentBiome) return this._actionError('Invalid position.');

    let targetBiome = biomePos;
    let targetSubIdx;

    if (typeof direction === 'number') {
      // Direction 0-5: move toward that direction from current sub-hex
      // If at center (0): move to ring sub-hex direction+1
      // If at ring sub-hex: check if direction leads within biome or to neighbor
      if (subHexIndex === 0) {
        targetSubIdx = direction + 1;
        if (targetSubIdx > 6) targetSubIdx = ((targetSubIdx - 1) % 6) + 1;
      } else {
        // From a ring hex, check adjacency
        const adj = SUB_HEX_ADJACENCY[subHexIndex];
        // Map direction to sub-hex movement
        const exitDir = SUB_HEX_EXIT_DIRECTION[subHexIndex];
        if (exitDir !== undefined && direction === exitDir) {
          // Moving outward: cross to neighboring biome
          const neighbors = hexNeighbors(biomePos.q, biomePos.r);
          const nHex = neighbors[exitDir];
          if (this.world.isInBounds(nHex.q, nHex.r)) {
            const nBiome = this.world.getBiome(nHex.q, nHex.r);
            if (nBiome) {
              // Check movement cost
              const biomeData = BIOMES[nBiome.biomeType];
              const moveCost = biomeData ? biomeData.movementCost : 1;
              if (moveCost >= 3 && this.player.actionsThisTurn + 2 > this.player.maxActions) {
                return this._actionError('Not enough actions to enter that difficult terrain.');
              }
              targetBiome = { q: nHex.q, r: nHex.r };
              targetSubIdx = entrySubHexFromDirection(oppositeDirection(exitDir));
              // Spend extra action for difficult terrain
              if (moveCost >= 3) {
                if (!this.player.spendAction()) return this._actionError('Not enough strength.');
              }
            } else {
              return this._actionError('Nothing lies in that direction.');
            }
          } else {
            return this._actionError('The edge of the known world blocks your path.');
          }
        } else {
          // Moving within the biome
          // Go toward center or adjacent ring hex
          if (direction === oppositeDirection(exitDir !== undefined ? exitDir : 0)) {
            targetSubIdx = 0; // move to center
          } else {
            // Try adjacent ring hex
            const possibleTargets = adj.filter(a => a !== 0);
            if (possibleTargets.length > 0) {
              // Pick the one most aligned with the requested direction
              targetSubIdx = possibleTargets[direction % possibleTargets.length];
            } else {
              targetSubIdx = 0;
            }
          }
        }
      }
    } else if (direction === 'center') {
      targetSubIdx = 0;
    } else {
      return this._actionError('Invalid direction. Use 0-5 or "center".');
    }

    if (targetSubIdx === undefined || targetSubIdx < 0 || targetSubIdx > 6) {
      return this._actionError('Invalid movement target.');
    }

    // Spend the action
    if (!this.player.spendAction()) return this._actionError('Not enough strength to move.');

    this.player.biomePos = targetBiome;
    this.player.subHexIndex = targetSubIdx;
    this.player.position = 'ground';

    // Reveal destination
    this._revealCurrentHex();

    const biomeData = this.world.getBiome(targetBiome.q, targetBiome.r);
    const biomeDef = biomeData ? BIOMES[biomeData.biomeType] : null;
    const biomeName = biomeDef ? biomeDef.name : 'unknown territory';
    this._log(`Moved to sub-hex ${targetSubIdx} in ${biomeName}.`);

    // Achievement: movement and exploration
    this._checkAchievement('first_steps');
    const hexKey = `${targetBiome.q},${targetBiome.r},${targetSubIdx}`;
    this._achievementCounters.hexesVisited.add(hexKey);
    if (biomeData) {
      if (biomeData.biomeType === 'cave_system') this._checkAchievement('cave_spelunker');
      if (['shallow_ocean','deep_ocean','coral_reef','kelp_forest'].includes(biomeData.biomeType)) this._checkAchievement('deep_diver');
      if (biomeData.height >= 8) this._checkAchievement('peak_climber');
    }

    // Animal reactions
    const reactions = this._checkAnimalReactions('move');

    return {
      success: true,
      newPosition: { biome: targetBiome, subHex: targetSubIdx },
      biomeName,
      reactions,
      state: this.getGameState(),
    };
  }

  search() {
    if (!this._canDoAction()) return this._actionError('Cannot act right now.');

    const sub = this._getCurrentSubHex();
    if (!sub) return this._actionError('Invalid position.');

    if (!this.player.spendAction()) return this._actionError('Not enough strength to search.');

    const found = { animals: [], plants: [], materials: [] };

    if (!sub.searched) {
      sub.searched = true;
      const biomeData = this.world.getBiome(this.player.biomePos.q, this.player.biomePos.r);
      const biome = biomeData ? BIOMES[biomeData.biomeType] : null;

      if (biome) {
        // Find additional hidden plants
        try {
          const biomePlants = getPlantsForBiome(biomeData.biomeType);
          if (biomePlants && biomePlants.length > 0) {
            const extras = this.rng.nextInt(1, 3);
            for (let i = 0; i < extras; i++) {
              const plant = this.rng.pick(biomePlants);
              if (plant) {
                const entry = {
                  ...plant,
                  instanceId: `search:${this.player.biomePos.q},${this.player.biomePos.r}:${this.player.subHexIndex}:${plant.id}:${i}`,
                  quantity: this.rng.nextInt(1, 3),
                };
                sub.plants.push(entry);
                found.plants.push(entry);
              }
            }
          }
        } catch (e) { /* plants module not loaded */ }

        // Reveal hidden materials
        if (biome.rareMaterials && this.rng.chance(0.25)) {
          const rareId = this.rng.pick(biome.rareMaterials);
          const matDef = RAW_MATERIALS ? RAW_MATERIALS[rareId] : null;
          const entry = {
            id: rareId,
            name: matDef ? matDef.name : rareId,
            quantity: this.rng.nextInt(1, 2),
            rare: true,
            ...(matDef || {}),
          };
          sub.materials.push(entry);
          found.materials.push(entry);
        }
      }

      this._log(`Searched the area and found ${found.plants.length} plants, ${found.materials.length} materials.`);
    } else {
      this._log('This area has already been thoroughly searched.');
    }

    // Mark discoveries
    for (const a of sub.animals) this.player.discovered.animals.add(a.id);
    for (const p of sub.plants) this.player.discovered.plants.add(p.id);
    for (const m of sub.materials) this.player.discovered.materials.add(m.id);

    const reactions = this._checkAnimalReactions('search');

    return {
      success: true,
      found,
      alreadySearched: sub.searched,
      reactions,
      state: this.getGameState(),
    };
  }

  gather(itemId) {
    if (!this._canDoAction()) return this._actionError('Cannot act right now.');
    const sub = this._getCurrentSubHex();
    if (!sub) return this._actionError('Invalid position.');

    // Search in materials
    let itemIdx = sub.materials.findIndex(m => m.id === itemId);
    let source = 'materials';
    let item = itemIdx >= 0 ? sub.materials[itemIdx] : null;

    // Search in plants
    if (!item) {
      itemIdx = sub.plants.findIndex(p => p.id === itemId);
      source = 'plants';
      item = itemIdx >= 0 ? sub.plants[itemIdx] : null;
    }

    if (!item) return this._actionError('That item is not here.');

    // Check gather method
    if (item.gatherMethod === 'pickaxe') {
      const hasPickaxe = this.player.inventory.some(i =>
        i.itemId === 'pickaxe' || i.type === 'pickaxe'
      ) || [this.player.equipment.leftHand, this.player.equipment.rightHand].some(
        h => h && (h.itemId === 'pickaxe' || h.type === 'pickaxe')
      );
      if (!hasPickaxe) return this._actionError('You need a pickaxe to gather this.');
    }

    // Check weight
    const weight = item.weight || 0.5;
    if (this.player.inventoryWeight + weight > this.player.currentCarryWeight) {
      return this._actionError('Too heavy to carry.');
    }

    if (!this.player.spendAction()) return this._actionError('Not enough strength.');

    // Take one unit
    const gatherCount = 1;
    const gathered = {
      itemId: item.id,
      count: gatherCount,
      weight: weight,
      name: item.name || item.id,
      ...item,
    };
    delete gathered.quantity;
    delete gathered.instanceId;

    this.player.addToInventory(gathered);

    // Reduce or remove from sub-hex
    if (item.quantity !== undefined && item.quantity > gatherCount) {
      item.quantity -= gatherCount;
    } else {
      if (source === 'materials') sub.materials.splice(itemIdx, 1);
      else sub.plants.splice(itemIdx, 1);
    }

    // Discover
    this.player.discovered.materials.add(item.id);

    this._log(`Gathered ${item.name || item.id}.`);
    const reactions = this._checkAnimalReactions('gather');

    return {
      success: true,
      item: gathered,
      reactions,
      state: this.getGameState(),
    };
  }

  craft(recipeId) {
    if (!this._canDoAction()) return this._actionError('Cannot act right now.');

    let recipe;
    try {
      recipe = RECIPES[recipeId];
    } catch (e) {
      return this._actionError('Recipe not found.');
    }
    if (!recipe) return this._actionError('Recipe not found.');

    // Check if player has all required materials
    for (const req of (recipe.ingredients || recipe.materials || [])) {
      if (!this.player.hasItem(req.itemId || req.id, req.count || req.quantity || 1)) {
        return this._actionError(`Missing ingredient: ${req.name || req.itemId || req.id}.`);
      }
    }

    // Check for required tool
    if (recipe.requiresTool) {
      const hasTool = this.player.inventory.some(i => i.itemId === recipe.requiresTool || i.type === recipe.requiresTool) ||
        Object.values(this.player.equipment).some(e => e && (e.itemId === recipe.requiresTool || e.type === recipe.requiresTool));
      if (!hasTool) return this._actionError(`Requires tool: ${recipe.requiresTool}.`);
    }

    // Check for fire requirement
    if (recipe.requiresFire) {
      const sub = this._getCurrentSubHex();
      const hasFire = this.player.hasFire || (sub && sub.structures.some(s => s.type === 'fire' || s.id === 'campfire'));
      if (!hasFire) return this._actionError('This recipe requires a fire.');
    }

    if (!this.player.spendAction()) return this._actionError('Not enough strength.');

    // Consume ingredients
    for (const req of (recipe.ingredients || recipe.materials || [])) {
      this.player.removeFromInventory(req.itemId || req.id, req.count || req.quantity || 1);
    }

    // Create the crafted item
    const craftedDef = CRAFTED_ITEMS ? CRAFTED_ITEMS[recipe.result || recipe.output || recipeId] : null;
    const crafted = {
      itemId: recipe.result || recipe.output || recipeId,
      count: recipe.resultCount || 1,
      durability: recipe.durability || (craftedDef ? craftedDef.durability : null) || 100,
      weight: recipe.weight || (craftedDef ? craftedDef.weight : 0.5),
      name: recipe.resultName || (craftedDef ? craftedDef.name : recipe.result || recipeId),
      ...(craftedDef || {}),
    };

    this.player.addToInventory(crafted);
    this._log(`Crafted ${crafted.name}.`);

    // Achievement: crafting
    this._checkAchievement('first_craft');
    this._achievementCounters.itemsCrafted.add(crafted.itemId || recipeId);
    const tier = recipe.techTier;
    if (tier >= 2) this._checkAchievement('tier2_craft');
    if (tier >= 3) this._checkAchievement('tier3_craft');
    if (tier >= 4) this._checkAchievement('tier4_craft');
    if (tier >= 5) this._checkAchievement('tier5_craft');
    if (tier >= 6) this._checkAchievement('tier6_craft');
    if (tier >= 7) this._checkAchievement('tier7_craft');
    if (tier >= 8) this._checkAchievement('tier8_craft');
    // Fire/shelter achievements
    if (['fire_pit','campfire','torch'].includes(crafted.itemId || recipeId)) this._checkAchievement('first_fire');
    if (['lean_to','debris_hut','hut','log_cabin'].includes(crafted.itemId || recipeId)) this._checkAchievement('first_shelter');

    return {
      success: true,
      item: crafted,
      state: this.getGameState(),
    };
  }

  attack(animalInstanceId) {
    if (!this._canDoAction()) return this._actionError('Cannot act right now.');

    const sub = this._getCurrentSubHex();
    if (!sub) return this._actionError('Invalid position.');

    const animalIdx = sub.animals.findIndex(a => a.instanceId === animalInstanceId || a.id === animalInstanceId);
    if (animalIdx === -1) return this._actionError('No such animal here.');

    if (!this.player.spendAction()) return this._actionError('Not enough strength.');

    const animal = sub.animals[animalIdx];
    const result = this.combatResolver.resolvePlayerAttack(this.player, animal);

    if (result.success) {
      // Remove animal
      sub.animals.splice(animalIdx, 1);
      // Add drops to inventory or sub-hex
      for (const drop of result.drops) {
        const addResult = this.player.addToInventory(drop);
        if (!addResult.success) {
          // Drop on ground if can't carry
          sub.materials.push({ ...drop, id: drop.itemId, quantity: drop.count });
        }
      }
      this.player.discovered.animals.add(animal.id);
      this._log(result.message);
      // Achievement: combat
      this._checkAchievement('first_kill');
      this._achievementCounters.animalsDefeated++;
      if (animal.behavior === 'aggressive') this._checkAchievement('predator_slayer');
    } else {
      this._log(result.message);
      this._checkAchievement('survived_attack');
      if (result.counterAttack) {
        this._log(result.counterAttack.message);
      }
    }

    return {
      success: result.success,
      result,
      state: this.getGameState(),
    };
  }

  useItem(itemId, target) {
    if (!this._canDoAction()) return this._actionError('Cannot act right now.');

    const item = this.player.inventory.find(i => i.itemId === itemId);
    if (!item) return this._actionError('You do not have that item.');

    const sub = this._getCurrentSubHex();
    const hasFire = this.player.hasFire || (sub && sub.structures.some(s => s.type === 'fire' || s.id === 'campfire'));

    // Determine item effect
    let effect = null;
    if (item.foodLevel || item.edible || item.type === 'food') {
      // Eating
      const nutrition = (item.foodLevel || item.nutrition || 1) + (hasFire && item.cookable ? 1 : 0);
      if (item.poisonous) {
        this.player.strength = Math.max(0, this.player.strength - (item.poisonDamage || 2));
        effect = { type: 'poison', damage: item.poisonDamage || 2 };
        this._log(`Ate ${item.name || itemId} - it was poisonous! Lost ${item.poisonDamage || 2} strength.`);
      } else {
        this.player.strength = Math.min(this.player.maxStrength, this.player.strength + nutrition);
        effect = { type: 'food', nutrition };
        this._log(`Ate ${item.name || itemId}. Recovered ${nutrition} strength.`);
      }
    } else if (item.waterLevel || item.type === 'water' || item.type === 'water_container') {
      // Drinking
      effect = { type: 'water', hydration: item.waterLevel || 1 };
      this._log(`Drank from ${item.name || itemId}.`);
    } else if (item.medicinal || item.type === 'medicine') {
      // Medicine
      const healing = item.healingLevel || item.medicinal || 2;
      this.player.strength = Math.min(this.player.maxStrength, this.player.strength + healing);
      effect = { type: 'medicine', healing };
      this._log(`Used ${item.name || itemId}. Recovered ${healing} strength.`);
    } else {
      // Using item costs no action if it's not consumable
      return this._actionError('Cannot use that item in that way.');
    }

    if (!this.player.spendAction()) return this._actionError('Not enough strength.');

    // Consume one unit
    this.player.removeFromInventory(itemId, 1);

    return {
      success: true,
      effect,
      state: this.getGameState(),
    };
  }

  climb(target) {
    if (!this._canDoAction()) return this._actionError('Cannot act right now.');

    const sub = this._getCurrentSubHex();
    if (!sub) return this._actionError('Invalid position.');

    if (target === 'tree') {
      if (!sub.hasTree) return this._actionError('No tree to climb here.');
      if (!this.player.spendAction()) return this._actionError('Not enough strength.');
      this.player.position = 'tree';
      this._log('Climbed a tree.');
      this._checkAchievement('climbed_safety');
    } else if (target === 'cave') {
      if (!sub.hasCave) return this._actionError('No cave entrance here.');
      if (!this.player.spendAction()) return this._actionError('Not enough strength.');
      this.player.position = 'cave';
      this._log('Entered a cave.');
    } else if (target === 'water') {
      if (!sub.hasWater) return this._actionError('No water here.');
      if (!this.player.spendAction()) return this._actionError('Not enough strength.');
      this.player.position = 'water';
      this._log('Entered the water.');
    } else if (target === 'ground' || target === 'down') {
      if (!this.player.spendAction()) return this._actionError('Not enough strength.');
      this.player.position = 'ground';
      this._log('Returned to the ground.');
    } else {
      return this._actionError('Invalid climb target. Use "tree", "cave", "water", or "ground".');
    }

    const reactions = this._checkAnimalReactions('climb');

    return {
      success: true,
      position: this.player.position,
      reactions,
      state: this.getGameState(),
    };
  }

  build(recipeId) {
    // Building is like crafting but produces a structure in the current sub-hex
    if (!this._canDoAction()) return this._actionError('Cannot act right now.');

    let recipe;
    try {
      recipe = RECIPES[recipeId];
    } catch (e) {
      return this._actionError('Build recipe not found.');
    }
    if (!recipe) return this._actionError('Build recipe not found.');

    // Check ingredients
    for (const req of (recipe.ingredients || recipe.materials || [])) {
      if (!this.player.hasItem(req.itemId || req.id, req.count || req.quantity || 1)) {
        return this._actionError(`Missing: ${req.name || req.itemId || req.id}.`);
      }
    }

    if (!this.player.spendAction()) return this._actionError('Not enough strength.');

    // Consume ingredients
    for (const req of (recipe.ingredients || recipe.materials || [])) {
      this.player.removeFromInventory(req.itemId || req.id, req.count || req.quantity || 1);
    }

    const sub = this._getCurrentSubHex();
    const structure = {
      id: recipe.result || recipe.output || recipeId,
      type: recipe.structureType || recipe.type || 'structure',
      name: recipe.resultName || recipe.result || recipeId,
      durability: recipe.durability || 100,
      builtTurn: this.turnManager.turnNumber,
    };

    sub.structures.push(structure);

    // Special structures
    if (structure.type === 'fire' || structure.id === 'campfire') {
      this.player.hasFire = true;
    }
    if (structure.type === 'shelter' || structure.id === 'shelter' || structure.id === 'lean_to') {
      this.player.hasShelter = true;
    }

    // Track modification
    const modKey = `${this.player.biomePos.q},${this.player.biomePos.r}:${this.player.subHexIndex}`;
    this.world.modifiedHexes.set(modKey, true);

    this._log(`Built ${structure.name}.`);

    return {
      success: true,
      structure,
      state: this.getGameState(),
    };
  }

  rest() {
    if (this.turnManager.phase === 'night') {
      // Night rest is free
      this.player.strength = Math.min(this.player.maxStrength, this.player.strength + 1);
      this._log('Rested through the night. +1 strength.');
      return { success: true, strengthGained: 1, state: this.getGameState() };
    }

    // Daytime rest: costs 1 action slot but no strength
    if (this.player.actionsThisTurn >= this.player.maxActions) {
      return this._actionError('No action slots remaining this phase.');
    }
    this.player.actionsThisTurn += 1; // costs action slot, NOT strength
    this.player.strength = Math.min(this.player.maxStrength, this.player.strength + 1);
    this._log('Rested. +1 strength.');

    return { success: true, strengthGained: 1, state: this.getGameState() };
  }

  endPhase() {
    const previousPhase = this.turnManager.phase;

    // End-of-phase effects
    this._applyEndOfPhaseEffects();

    // Animal movement
    this.world.moveAnimals();

    // Check fire/shelter for current position
    this._updateFireShelterStatus();

    // Advance to next phase
    const newTurn = this.turnManager.advancePhase();

    // Update player max actions for new phase
    this.player.updateMaxActions(newTurn.phase);

    // Start-of-phase effects
    this._applyStartOfPhaseEffects();

    this._log(`${previousPhase} ends. ${newTurn.phase} of day ${newTurn.day} begins.`);

    return {
      success: true,
      previousPhase,
      newPhase: newTurn.phase,
      day: newTurn.day,
      turnNumber: newTurn.turnNumber,
      state: this.getGameState(),
    };
  }

  // ---------- Equipment ----------

  equip(itemId, slot) {
    if (!Object.keys(this.player.equipment).includes(slot)) {
      return this._actionError(`Invalid slot: ${slot}.`);
    }

    const itemIdx = this.player.inventory.findIndex(i => i.itemId === itemId);
    if (itemIdx === -1) return this._actionError('Item not in inventory.');

    const item = this.player.inventory[itemIdx];

    // Unequip current item in slot if present
    if (this.player.equipment[slot]) {
      this.player.addToInventory(this.player.equipment[slot]);
    }

    // Remove from inventory and equip
    const equipped = { ...item, count: 1 };
    if (item.count <= 1) {
      this.player.inventory.splice(itemIdx, 1);
    } else {
      item.count -= 1;
    }
    this.player.equipment[slot] = equipped;
    this._log(`Equipped ${equipped.name || itemId} to ${slot}.`);

    return { success: true, slot, item: equipped, state: this.getGameState() };
  }

  unequip(slot) {
    if (!this.player.equipment[slot]) return this._actionError('Nothing equipped in that slot.');

    const item = this.player.equipment[slot];
    const addResult = this.player.addToInventory(item);
    if (!addResult.success) return this._actionError(addResult.reason);

    this.player.equipment[slot] = null;
    this._log(`Unequipped ${item.name || item.itemId} from ${slot}.`);

    return { success: true, item, state: this.getGameState() };
  }

  // ---------- Drop ----------

  drop(itemId) {
    const item = this.player.removeFromInventory(itemId, 1);
    if (!item) return this._actionError('Item not in inventory.');

    const sub = this._getCurrentSubHex();
    if (sub) {
      sub.materials.push({
        id: item.itemId,
        name: item.name || item.itemId,
        quantity: 1,
        weight: item.weight,
        dropped: true,
        ...item,
      });
    }

    this._log(`Dropped ${item.name || item.itemId}.`);
    return { success: true, item, state: this.getGameState() };
  }

  // ---------- Query Methods ----------

  /**
   * Returns the world hex position {q, r} for a given biome + sub-hex index.
   * Sub-hex 0 is the biome center; 1-6 are its six neighbours.
   */
  getSubHexWorldPos(bq, br, subIndex) {
    // Hex-7 tiling using Eisenstein integer vectors (2,1) and (-1,3).
    // This tiles the plane perfectly: no gaps, no overlaps.
    // Biome (a,b) center at world (2a - b, a + 3b).
    const cq = 2 * bq - br;
    const cr = bq + 3 * br;
    if (subIndex === 0) return { q: cq, r: cr };
    const dirs = hexNeighbors(cq, cr);
    return dirs[Math.min(subIndex - 1, dirs.length - 1)] || { q: cq, r: cr };
  }

  /**
   * Returns info about a world-hex at (q, r) for the UI tooltip.
   */
  getHexInfo(wq, wr) {
    // Determine which biome & sub-hex this world coord belongs to
    const loc = this._worldToSubHex(wq, wr);
    if (!loc) return null;
    const biome = this.world.getBiome(loc.bq, loc.br);
    if (!biome) return null;
    const sub = this.world.getSubHex(loc.bq, loc.br, loc.si);
    return {
      biomeType: biome.biomeType,
      height: biome.height,
      biomeQ: loc.bq,
      biomeR: loc.br,
      subIndex: loc.si,
      visited: sub ? sub.visited : false,
      contents: sub ? {
        animals: sub.animals || [],
        plants: sub.plants || [],
        materials: sub.materials || [],
      } : null,
    };
  }

  /**
   * Returns an iterable of all biome hexes in the world as
   * { bq, br, biomeType, height, worldHexes: [{q,r,subIndex}] }
   */
  getAllBiomeHexes() {
    const result = [];
    if (!this.world || !this.world.biomes) return result;
    for (const [key, biome] of this.world.biomes) {
      const [bqs, brs] = key.split(',');
      const bq = parseInt(bqs);
      const br = parseInt(brs);
      const worldHexes = [];
      for (let si = 0; si < 7; si++) {
        const pos = this.getSubHexWorldPos(bq, br, si);
        worldHexes.push({ ...pos, subIndex: si });
      }
      result.push({
        bq, br,
        biomeType: biome.biomeType,
        height: biome.height,
        worldHexes,
      });
    }
    return result;
  }

  /**
   * Returns a flat list of ALL sub-hexes in the world for rendering.
   * Each entry: { q, r, biomeType, biomeQ, biomeR, subIndex, height }
   */
  getAllSubHexes() {
    const result = [];
    if (!this.world || !this.world.biomes) return result;
    for (const [key, biome] of this.world.biomes) {
      const [bqs, brs] = key.split(',');
      const bq = parseInt(bqs);
      const br = parseInt(brs);
      for (let si = 0; si < 7; si++) {
        const pos = this.getSubHexWorldPos(bq, br, si);
        result.push({
          q: pos.q, r: pos.r,
          biomeType: biome.biomeType,
          biomeQ: bq, biomeR: br,
          subIndex: si,
          height: biome.height,
        });
      }
    }
    return result;
  }

  /**
   * Returns a simple map of "bq,br" -> biomeType for the grid overlay.
   */
  getBiomeGrid() {
    const grid = {};
    if (!this.world || !this.world.biomes) return grid;
    for (const [key, biome] of this.world.biomes) {
      grid[key] = biome.biomeType;
    }
    return grid;
  }

  /** Returns the height at a world hex coord */
  getHexHeight(wq, wr) {
    const loc = this._worldToSubHex(wq, wr);
    if (!loc) return 0;
    const biome = this.world.getBiome(loc.bq, loc.br);
    return biome ? biome.height : 0;
  }

  /** Convert world hex coords back to biome + sub-hex index */
  _worldToSubHex(wq, wr) {
    // Inverse of hex-7 tiling: wq = 2*bq - br, wr = bq + 3*br
    // Solving: bq = (wr + 3*wq) / 7, br = (2*wr - wq) / 7
    const approxBq = Math.round((wr + 3 * wq) / 7);
    const approxBr = Math.round((2 * wr - wq) / 7);
    // Check nearby biomes (approximate may be off by 1)
    for (let dq = -1; dq <= 1; dq++) {
      for (let dr = -1; dr <= 1; dr++) {
        const bq = approxBq + dq;
        const br = approxBr + dr;
        for (let si = 0; si < 7; si++) {
          const pos = this.getSubHexWorldPos(bq, br, si);
          if (pos.q === wq && pos.r === wr) {
            return { bq, br, si };
          }
        }
      }
    }
    return null;
  }

  /**
   * Returns the player's current world-hex position {q, r}
   */
  getPlayerWorldPos() {
    return this.getSubHexWorldPos(
      this.player.biomePos.q,
      this.player.biomePos.r,
      this.player.subHexIndex
    );
  }

  getCurrentHexContents() {
    const sub = this._getCurrentSubHex();
    if (!sub) return null;

    const biomeData = this.world.getBiome(this.player.biomePos.q, this.player.biomePos.r);
    const biomeDef = biomeData ? BIOMES[biomeData.biomeType] : null;

    return {
      biomeType: biomeData ? biomeData.biomeType : 'unknown',
      biomeName: biomeDef ? biomeDef.name : 'Unknown',
      biomeDescription: biomeDef ? biomeDef.description : '',
      height: biomeData ? biomeData.height : 0,
      subHexIndex: this.player.subHexIndex,
      animals: sub.animals.map(a => ({
        id: a.id,
        instanceId: a.instanceId,
        name: a.name || a.id,
        attackLevel: a.attackLevel || 0,
        dangerous: (a.attackLevel || 0) > 2,
      })),
      plants: sub.plants.map(p => ({
        id: p.id,
        name: p.name || p.id,
        quantity: p.quantity || 1,
        edible: p.edible,
        poisonous: p.poisonous,
      })),
      materials: sub.materials.map(m => ({
        id: m.id,
        name: m.name || m.id,
        quantity: m.quantity || 1,
        rare: m.rare || false,
      })),
      structures: sub.structures,
      features: {
        hasWater: sub.hasWater,
        hasCave: sub.hasCave,
        hasTree: sub.hasTree,
        hasRiver: biomeData ? biomeData.rivers : false,
        hasLake: biomeData ? biomeData.lakes : false,
      },
      searched: sub.searched,
    };
  }

  getVisibleBiomes() {
    const { biomePos } = this.player;
    const currentBiome = this.world.getBiome(biomePos.q, biomePos.r);
    const currentHeight = currentBiome ? currentBiome.height : 0;
    const biomeDef = currentBiome ? BIOMES[currentBiome.biomeType] : null;
    const visibility = biomeDef ? biomeDef.visibility : 2;

    const visible = [];

    // Always see current biome
    if (currentBiome) {
      this.player.discovered.biomes.add(currentBiome.biomeType);
      visible.push({
        q: biomePos.q,
        r: biomePos.r,
        biomeType: currentBiome.biomeType,
        biomeName: biomeDef ? biomeDef.name : 'Unknown',
        height: currentBiome.height,
        current: true,
      });
    }

    // Adjacent biomes: visible if at same or higher height
    const neighbors = hexNeighbors(biomePos.q, biomePos.r);
    for (const n of neighbors) {
      const nData = this.world.getBiome(n.q, n.r);
      if (!nData) continue;
      if (nData.height <= currentHeight) {
        const nDef = BIOMES[nData.biomeType];
        this.player.discovered.biomes.add(nData.biomeType);
        visible.push({
          q: n.q,
          r: n.r,
          biomeType: nData.biomeType,
          biomeName: nDef ? nDef.name : 'Unknown',
          height: nData.height,
          current: false,
        });

        // In direction of lower height, can see 1 extra biome
        if (nData.height < currentHeight) {
          const dir = { q: n.q - biomePos.q, r: n.r - biomePos.r };
          const farHex = { q: n.q + dir.q, r: n.r + dir.r };
          const farData = this.world.getBiome(farHex.q, farHex.r);
          if (farData) {
            const farDef = BIOMES[farData.biomeType];
            this.player.discovered.biomes.add(farData.biomeType);
            visible.push({
              q: farHex.q,
              r: farHex.r,
              biomeType: farData.biomeType,
              biomeName: farDef ? farDef.name : 'Unknown',
              height: farData.height,
              current: false,
            });
          }
        }
      } else if (nData.height === currentHeight + 1) {
        // Can see biomes at same height even if slightly higher
        const nDef = BIOMES[nData.biomeType];
        visible.push({
          q: n.q,
          r: n.r,
          biomeType: nData.biomeType,
          biomeName: nDef ? nDef.name : 'Unknown',
          height: nData.height,
          current: false,
          partial: true,
        });
      }
    }

    return visible;
  }

  getAvailableMoves() {
    const { biomePos, subHexIndex } = this.player;
    const moves = [];

    if (subHexIndex === 0) {
      // From center, can move to any ring sub-hex (direction 0-5)
      for (let d = 0; d < 6; d++) {
        moves.push({ direction: d, targetSubHex: d + 1, type: 'within_biome' });
      }
    } else {
      // From ring hex: can go to center, adjacent ring hexes, or cross biome boundary
      moves.push({ direction: 'center', targetSubHex: 0, type: 'within_biome' });

      const adj = SUB_HEX_ADJACENCY[subHexIndex].filter(a => a !== 0);
      for (const a of adj) {
        moves.push({ direction: a - 1, targetSubHex: a, type: 'within_biome' });
      }

      // Biome crossing
      const exitDir = SUB_HEX_EXIT_DIRECTION[subHexIndex];
      if (exitDir !== undefined) {
        const neighborHexes = hexNeighbors(biomePos.q, biomePos.r);
        const target = neighborHexes[exitDir];
        if (this.world.isInBounds(target.q, target.r)) {
          const nData = this.world.getBiome(target.q, target.r);
          if (nData) {
            const nDef = BIOMES[nData.biomeType];
            moves.push({
              direction: exitDir,
              targetBiome: target,
              targetSubHex: entrySubHexFromDirection(oppositeDirection(exitDir)),
              type: 'cross_biome',
              biomeName: nDef ? nDef.name : 'Unknown',
              movementCost: nDef ? nDef.movementCost : 1,
            });
          }
        }
      }
    }

    return moves;
  }

  getAvailableCrafts() {
    try {
      const available = getAvailableRecipes(this.player.inventory);
      return available || [];
    } catch (e) {
      // Recipes module not loaded; check manually
      if (!RECIPES) return [];
      return Object.entries(RECIPES)
        .filter(([id, recipe]) => {
          const ingredients = recipe.ingredients || recipe.materials || [];
          return ingredients.every(req =>
            this.player.hasItem(req.itemId || req.id, req.count || req.quantity || 1)
          );
        })
        .map(([id, recipe]) => ({ id, ...recipe }));
    }
  }

  // ---------- State ----------

  isGameOver() {
    return this.player.strength <= 0;
  }

  hasWon() {
    return this.victory;
  }

  getGameState() {
    // Check threshold achievements each time state is read
    this._checkThresholdAchievements();

    return {
      initialized: this._initialized,
      gameOver: this.isGameOver(),
      victory: this.victory,
      survivalGoalDays: this.survivalGoalDays,
      turn: this.turnManager.getState(),
      player: {
        biomePos: { ...this.player.biomePos },
        subHexIndex: this.player.subHexIndex,
        position: this.getPlayerWorldPos(),
        strength: this.player.strength,
        maxStrength: this.player.maxStrength,
        positionType: this.player.position,
        equipment: { ...this.player.equipment },
        inventory: this.player.inventory.map(i => ({ ...i })),
        inventoryWeight: this.player.inventoryWeight,
        maxCarryWeight: this.player.currentCarryWeight,
        actionsThisTurn: this.player.actionsThisTurn,
        maxActions: this.player.maxActions,
        canAct: this.player.canAct(),
        totalDefense: this.player.totalDefense,
        attackLevel: this.player.attackLevel,
        hasFire: this.player.hasFire,
        hasShelter: this.player.hasShelter,
        discovered: {
          animals: [...this.player.discovered.animals],
          plants: [...this.player.discovered.plants],
          materials: [...this.player.discovered.materials],
          biomes: [...this.player.discovered.biomes],
        },
      },
      currentHex: this.getCurrentHexContents(),
      currentBiome: this.getCurrentHexContents(),
      visibleBiomes: this.getVisibleBiomes(),
      visitedHexes: this._visitedWorldHexes || new Set(),
      visibleHexes: this._getVisibleHexKeys(),
      achievements: Object.values(this.achievements).filter(a => a.unlocked).map(a => ({ id:a.id, name:a.name, desc:a.desc, day:a.unlockedDay })),
      allAchievements: Object.values(this.achievements).map(a => ({ id:a.id, name:a.name, desc:a.desc, category:a.category, unlocked:a.unlocked, day:a.unlockedDay })),
      log: this.log.slice(-20),
    };
  }

  // ---------- Internal Helpers ----------

  _getCurrentSubHex() {
    return this.world.getSubHex(
      this.player.biomePos.q, this.player.biomePos.r, this.player.subHexIndex
    );
  }

  _revealCurrentHex() {
    const sub = this._getCurrentSubHex();
    if (!sub) return;
    sub.visited = true;
    this._markCurrentHexVisited();
    const biomeData = this.world.getBiome(this.player.biomePos.q, this.player.biomePos.r);
    if (biomeData) {
      this.player.discovered.biomes.add(biomeData.biomeType);
    }
    for (const a of sub.animals) this.player.discovered.animals.add(a.id);
    for (const p of sub.plants) this.player.discovered.plants.add(p.id);
    for (const m of sub.materials) this.player.discovered.materials.add(m.id);
  }

  _markCurrentHexVisited() {
    if (!this._visitedWorldHexes) this._visitedWorldHexes = new Set();
    const pos = this.getPlayerWorldPos();
    this._visitedWorldHexes.add(`${pos.q},${pos.r}`);
  }

  /** Returns the set of visible world hex keys from current position */
  _getVisibleHexKeys() {
    const visible = new Set();
    // Current hex always visible
    const pos = this.getPlayerWorldPos();
    visible.add(`${pos.q},${pos.r}`);
    // All 7 sub-hexes of current biome
    const bp = this.player.biomePos;
    for (let si = 0; si < 7; si++) {
      const p = this.getSubHexWorldPos(bp.q, bp.r, si);
      visible.add(`${p.q},${p.r}`);
    }
    // Adjacent biomes' hexes
    const neighbors = hexNeighbors(bp.q, bp.r);
    const currentBiome = this.world.getBiome(bp.q, bp.r);
    const currentHeight = currentBiome ? currentBiome.height : 0;
    for (const nb of neighbors) {
      const adjBiome = this.world.getBiome(nb.q, nb.r);
      if (!adjBiome) continue;
      // Can see adjacent biome if at same or higher height
      if (adjBiome.height <= currentHeight) {
        for (let si = 0; si < 7; si++) {
          const p = this.getSubHexWorldPos(nb.q, nb.r, si);
          visible.add(`${p.q},${p.r}`);
        }
      }
    }
    return visible;
  }

  _canDoAction() {
    if (this.isGameOver()) return false;
    return this.player.canAct();
  }

  _actionError(reason) {
    return { success: false, reason, state: this.getGameState() };
  }

  _log(message) {
    this.log.push({
      turn: this.turnManager.turnNumber,
      phase: this.turnManager.phase,
      day: this.turnManager.day,
      message,
    });
  }

  _checkAnimalReactions(action) {
    const sub = this._getCurrentSubHex();
    if (!sub) return [];
    const reactions = [];
    for (const animal of sub.animals) {
      if (this.combatResolver.shouldAnimalReact(animal, action, this.rng)) {
        const result = this.combatResolver.resolveAnimalAttack(animal, this.player);
        reactions.push({ animal: animal.name || animal.id, ...result });
        if (result.hit) {
          this._log(result.message);
        }
        if (this.isGameOver()) break;
      }
    }
    return reactions;
  }

  _updateFireShelterStatus() {
    const sub = this._getCurrentSubHex();
    if (!sub) {
      this.player.hasFire = false;
      this.player.hasShelter = false;
      return;
    }
    this.player.hasFire = sub.structures.some(s => s.type === 'fire' || s.id === 'campfire');
    this.player.hasShelter = sub.structures.some(s =>
      s.type === 'shelter' || s.id === 'shelter' || s.id === 'lean_to'
    );
  }

  _applyEndOfPhaseEffects() {
    // Temperature effects
    const tempDamage = this._calculateTemperatureDamage();
    if (tempDamage > 0) {
      this.player.strength = Math.max(0, this.player.strength - tempDamage);
      this._log(`Temperature exposure: -${tempDamage} strength.`);
    }

    // Water needs
    const sub = this._getCurrentSubHex();
    const hasWaterAccess = (sub && sub.hasWater) ||
      this.player.inventory.some(i => i.type === 'water_container' || i.type === 'water' || i.waterLevel);
    if (!hasWaterAccess) {
      this.player.strength = Math.max(0, this.player.strength - 1);
      this._log('Dehydration: -1 strength.');
    }

    // Night rest bonus
    if (this.turnManager.phase === 'night') {
      this.player.strength = Math.min(this.player.maxStrength, this.player.strength + 1);
      this._log('Night rest: +1 strength.');
    }
  }

  _applyStartOfPhaseEffects() {
    // Temperature check (informational)
    const tempInfo = this._getTemperatureInfo();
    if (tempInfo.level !== 'comfortable') {
      this._log(`It feels ${tempInfo.level}. ${tempInfo.description}`);
    }
  }

  _calculateTemperatureDamage() {
    const biomeData = this.world.getBiome(this.player.biomePos.q, this.player.biomePos.r);
    if (!biomeData) return 0;
    const biomeDef = BIOMES[biomeData.biomeType];
    if (!biomeDef) return 0;

    const baseTemp = biomeDef.temperature;
    const timeModifier = getBiomeTemperatureModifier(biomeData.biomeType, this.turnManager.hourOfDay);
    const effectiveTemp = baseTemp + timeModifier;

    // Player warmth from clothing
    let warmth = 0;
    for (const slot of Object.values(this.player.equipment)) {
      if (slot && slot.warmth) warmth += slot.warmth;
    }

    // Fire warmth
    if (this.player.hasFire) warmth += 10;
    // Shelter blocks wind
    if (this.player.hasShelter) warmth += 5;
    // Cave provides insulation
    if (this.player.position === 'cave') warmth += 8;

    const feltTemp = effectiveTemp + warmth;

    // Comfort zone: 10-30 C
    if (feltTemp >= 10 && feltTemp <= 30) return 0;

    if (feltTemp < 10) {
      const coldLevel = Math.ceil((10 - feltTemp) / 10);
      return Math.min(3, coldLevel);
    }
    if (feltTemp > 30) {
      const heatLevel = Math.ceil((feltTemp - 30) / 10);
      return Math.min(3, heatLevel);
    }

    return 0;
  }

  _getTemperatureInfo() {
    const biomeData = this.world.getBiome(this.player.biomePos.q, this.player.biomePos.r);
    if (!biomeData) return { level: 'comfortable', description: '' };
    const biomeDef = BIOMES[biomeData.biomeType];
    if (!biomeDef) return { level: 'comfortable', description: '' };

    const baseTemp = biomeDef.temperature;
    const timeModifier = getBiomeTemperatureModifier(biomeData.biomeType, this.turnManager.hourOfDay);
    const effectiveTemp = baseTemp + timeModifier;

    let warmth = 0;
    for (const slot of Object.values(this.player.equipment)) {
      if (slot && slot.warmth) warmth += slot.warmth;
    }
    if (this.player.hasFire) warmth += 10;
    if (this.player.hasShelter) warmth += 5;
    if (this.player.position === 'cave') warmth += 8;

    const feltTemp = effectiveTemp + warmth;

    if (feltTemp < 0) return { level: 'freezing', description: 'You are dangerously cold. Find warmth immediately.' };
    if (feltTemp < 10) return { level: 'cold', description: 'The chill saps your energy.' };
    if (feltTemp > 40) return { level: 'scorching', description: 'The heat is unbearable. Find shade or water.' };
    if (feltTemp > 30) return { level: 'hot', description: 'The heat wears you down.' };
    return { level: 'comfortable', description: '' };
  }
}

// ---------------------------------------------------------------------------
//  Exports
// ---------------------------------------------------------------------------

export { Game, World, Player, CombatResolver, TurnManager, SeededRNG };
export { hexDistance, hexNeighbors, hexToPixel, pixelToHex, hexRing, hexesInRange };
