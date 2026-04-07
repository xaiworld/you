/**
 * Aftermath - UI Rendering System
 *
 * Complete UI layer for the turn-based survival game.
 * Manages canvas hex-map rendering, DOM panels, modals, and all player interaction.
 */

import { Game, hexToPixel, pixelToHex, hexNeighbors } from './engine.js';
import { BIOMES } from './data/biomes.js';
import { RAW_MATERIALS, CRAFTED_ITEMS } from './data/materials.js';
import { RECIPES, getAvailableRecipes } from './data/recipes.js';

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------

/** Clamp a number between min and max. */
function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/** Lighten or darken a hex color by a factor (-1 to 1). */
function adjustBrightness(hex, factor) {
  let r = parseInt(hex.slice(1, 3), 16);
  let g = parseInt(hex.slice(3, 5), 16);
  let b = parseInt(hex.slice(5, 7), 16);
  if (factor > 0) {
    r = Math.round(r + (255 - r) * factor);
    g = Math.round(g + (255 - g) * factor);
    b = Math.round(b + (255 - b) * factor);
  } else {
    r = Math.round(r * (1 + factor));
    g = Math.round(g * (1 + factor));
    b = Math.round(b * (1 + factor));
  }
  r = clamp(r, 0, 255);
  g = clamp(g, 0, 255);
  b = clamp(b, 0, 255);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/** Create a DOM element with optional classes and text. */
function el(tag, classes, text) {
  const e = document.createElement(tag);
  if (classes) {
    (Array.isArray(classes) ? classes : [classes]).forEach(c => e.classList.add(c));
  }
  if (text !== undefined) e.textContent = text;
  return e;
}

/** Hex key for map lookups. */
function hexKey(q, r) {
  return `${q},${r}`;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const BASE_HEX_SIZE = 30;
const SQRT3 = Math.sqrt(3);

// Flat-top hex pixel conversion (matches engine expectations)
function hexToPixelLocal(q, r, size) {
  const x = size * (3 / 2 * q);
  const y = size * (SQRT3 / 2 * q + SQRT3 * r);
  return { x, y };
}

function pixelToHexLocal(px, py, size) {
  const q = (2 / 3 * px) / size;
  const r = (-1 / 3 * px + SQRT3 / 3 * py) / size;
  // Cube round
  let x = q, z = r, y = -x - z;
  let rx = Math.round(x), ry = Math.round(y), rz = Math.round(z);
  const dx = Math.abs(rx - x), dy = Math.abs(ry - y), dz = Math.abs(rz - z);
  if (dx > dy && dx > dz) rx = -ry - rz;
  else if (dy > dz) ry = -rx - rz;
  else rz = -rx - ry;
  return { q: rx, r: rz };
}

// ---------------------------------------------------------------------------
// class MapRenderer
// ---------------------------------------------------------------------------

class MapRenderer {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {Game} game
   */
  constructor(canvas, game) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.game = game;
    this.camera = { x: 0, y: 0, zoom: 1 };
    this.hoveredHex = null;
    this.selectedHex = null;
    this.moveMode = false;
    this._moveableHexes = new Set();
    this._dragging = false;
    this._dragStart = null;
    this._cameraStart = null;
    this._tooltip = null;
    this._animFrame = null;
    this.setupEvents();
    this.resize();
  }

  // ---- Event wiring ----

  setupEvents() {
    const c = this.canvas;

    // Pan: mouse drag
    c.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        this._dragging = false;
        this._dragStart = { x: e.clientX, y: e.clientY };
        this._cameraStart = { x: this.camera.x, y: this.camera.y };
      }
    });
    window.addEventListener('mousemove', (e) => {
      if (this._dragStart) {
        const dx = e.clientX - this._dragStart.x;
        const dy = e.clientY - this._dragStart.y;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this._dragging = true;
        this.camera.x = this._cameraStart.x + dx;
        this.camera.y = this._cameraStart.y + dy;
        this._scheduleRender();
      }
      this._updateHover(e);
    });
    window.addEventListener('mouseup', (e) => {
      if (this._dragStart && !this._dragging) {
        this._handleClick(e);
      }
      this._dragStart = null;
    });

    // Zoom: scroll wheel
    c.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = c.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      const oldZoom = this.camera.zoom;
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      this.camera.zoom = clamp(this.camera.zoom * delta, 0.2, 5);
      const ratio = this.camera.zoom / oldZoom;

      // Zoom towards cursor
      this.camera.x = mx - ratio * (mx - this.camera.x);
      this.camera.y = my - ratio * (my - this.camera.y);

      this._scheduleRender();
    }, { passive: false });

    // Resize
    window.addEventListener('resize', () => this.resize());
  }

  _scheduleRender() {
    if (this._animFrame) return;
    this._animFrame = requestAnimationFrame(() => {
      this._animFrame = null;
      this.render();
    });
  }

  _updateHover(e) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const wh = this.screenToWorld(sx, sy);
    const prev = this.hoveredHex;
    this.hoveredHex = wh;
    if (!prev || prev.q !== wh.q || prev.r !== wh.r) {
      this._scheduleRender();
      this._showTooltip(wh, e.clientX, e.clientY);
    }
  }

  _showTooltip(hex, px, py) {
    this._hideTooltip();
    if (!this.game || !this.game.getSubHexWorldPos) return;
    const state = this.game.getGameState ? this.game.getGameState() : null;
    if (!state) return;

    // Try to find what biome/sub-hex this world coord belongs to
    const info = this.game.getHexInfo ? this.game.getHexInfo(hex.q, hex.r) : null;
    if (!info) return;

    const tip = document.createElement('div');
    tip.className = 'map-tooltip';
    tip.style.cssText = `position:fixed;left:${px + 14}px;top:${py + 14}px;
      background:#1a1a2e;color:#e0e0e0;padding:6px 10px;border-radius:4px;
      font-size:12px;pointer-events:none;z-index:9999;border:1px solid #444;
      max-width:220px;box-shadow:0 2px 8px rgba(0,0,0,.5)`;
    const biome = BIOMES[info.biomeType];
    const biomeName = biome ? biome.name : info.biomeType;
    let html = `<strong>${biomeName}</strong>`;
    if (info.height !== undefined) html += `<br>Height: ${info.height}`;
    if (info.contents) {
      if (info.contents.animals && info.contents.animals.length) {
        html += `<br>Animals: ${info.contents.animals.length}`;
      }
      if (info.contents.plants && info.contents.plants.length) {
        html += `<br>Plants: ${info.contents.plants.length}`;
      }
      if (info.contents.materials && info.contents.materials.length) {
        html += `<br>Materials: ${info.contents.materials.length}`;
      }
    }
    tip.innerHTML = html;
    document.body.appendChild(tip);
    this._tooltip = tip;
  }

  _hideTooltip() {
    if (this._tooltip) {
      this._tooltip.remove();
      this._tooltip = null;
    }
  }

  _handleClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const wh = this.screenToWorld(sx, sy);

    if (this.moveMode && this._moveableHexes.has(hexKey(wh.q, wh.r))) {
      // Move player
      if (this.onMoveRequest) this.onMoveRequest(wh.q, wh.r);
      return;
    }

    // Select hex
    this.selectedHex = wh;
    if (this.onHexSelect) this.onHexSelect(wh.q, wh.r);
    this._scheduleRender();
  }

  // ---- Coordinate transforms ----

  worldToScreen(q, r) {
    const size = BASE_HEX_SIZE * this.camera.zoom;
    const p = hexToPixelLocal(q, r, size);
    return {
      x: p.x + this.camera.x,
      y: p.y + this.camera.y,
    };
  }

  screenToWorld(sx, sy) {
    const size = BASE_HEX_SIZE * this.camera.zoom;
    const wx = sx - this.camera.x;
    const wy = sy - this.camera.y;
    return pixelToHexLocal(wx, wy, size);
  }

  centerOnPlayer() {
    const state = this.game.getGameState ? this.game.getGameState() : null;
    if (!state || !state.player) return;
    const pq = state.player.position.q;
    const pr = state.player.position.r;
    const size = BASE_HEX_SIZE * this.camera.zoom;
    const p = hexToPixelLocal(pq, pr, size);
    this.camera.x = this.canvas.width / 2 - p.x;
    this.camera.y = this.canvas.height / 2 - p.y;
    this._scheduleRender();
  }

  setMoveMode(enabled) {
    this.moveMode = enabled;
    this._moveableHexes.clear();
    if (enabled) {
      const state = this.game.getGameState ? this.game.getGameState() : null;
      if (state && state.player) {
        const pos = state.player.position;
        const neighbors = hexNeighbors(pos.q, pos.r);
        neighbors.forEach(n => this._moveableHexes.add(hexKey(n.q, n.r)));
      }
    }
    this._scheduleRender();
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (parent) {
      this.canvas.width = parent.clientWidth;
      this.canvas.height = parent.clientHeight;
    } else {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }
    this._scheduleRender();
  }

  // ---- Drawing helpers ----

  drawHex(cx, cy, size, fillColor, strokeColor, lineWidth) {
    const ctx = this.ctx;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 180) * (60 * i);
      const x = cx + size * Math.cos(angle);
      const y = cy + size * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    if (fillColor) {
      ctx.fillStyle = fillColor;
      ctx.fill();
    }
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth || 1;
      ctx.stroke();
    }
  }

  // ---- Main render ----

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const size = BASE_HEX_SIZE * this.camera.zoom;

    // Clear
    ctx.fillStyle = '#0a0a14';
    ctx.fillRect(0, 0, w, h);

    const state = this.game.getGameState ? this.game.getGameState() : null;
    if (!state) return;

    const visited = state.visitedHexes || new Set();
    const visible = state.visibleHexes || new Set();
    const playerPos = state.player ? state.player.position : null;

    // Determine which hexes are on screen (rough bounds)
    const margin = size * 4;
    const topLeft = this.screenToWorld(-margin, -margin);
    const bottomRight = this.screenToWorld(w + margin, h + margin);
    const minQ = topLeft.q - 2;
    const maxQ = bottomRight.q + 2;
    const minR = topLeft.r - 2;
    const maxR = bottomRight.r + 2;

    // Gather all sub-hexes from the world
    const worldHexes = this.game.getAllSubHexes ? this.game.getAllSubHexes() : [];

    // First pass: draw hex fills
    for (const hex of worldHexes) {
      const { q, r, biomeType, biomeQ, biomeR, subIndex, height } = hex;
      if (q < minQ || q > maxQ || r < minR || r > maxR) continue;
      this._renderHexFill(q, r, biomeType, height, visited, visible, size);
    }

    // If no explicit hex list available, try grid-based fallback
    if (worldHexes.length === 0 && this.game.getSubHexWorldPos) {
      const biomes = this.game.getBiomeGrid ? this.game.getBiomeGrid() : {};
      for (const key of Object.keys(biomes)) {
        const [bq, br] = key.split(',').map(Number);
        const biomeType = biomes[key];
        for (let si = 0; si < 7; si++) {
          const pos = this.game.getSubHexWorldPos(bq, br, si);
          if (!pos) continue;
          if (pos.q < minQ || pos.q > maxQ || pos.r < minR || pos.r > maxR) continue;
          const hexHeight = this.game.getHexHeight ? this.game.getHexHeight(pos.q, pos.r) : 0;
          this._renderHexFill(pos.q, pos.r, biomeType, hexHeight, visited, visible, size);
        }
      }
    }

    // Second pass: biome boundaries (thicker outlines between different biomes)
    this._renderBiomeBoundaries(worldHexes, size);

    // Third pass: entities on hexes
    for (const hex of worldHexes) {
      const { q, r } = hex;
      if (q < minQ || q > maxQ || r < minR || r > maxR) continue;
      const key = hexKey(q, r);
      if (!visible.has || (visible instanceof Set && !visible.has(key))) continue;
      this._renderEntitiesOnHex(q, r, size);
    }

    // Move mode overlay
    if (this.moveMode) {
      for (const key of this._moveableHexes) {
        const [mq, mr] = key.split(',').map(Number);
        const sp = this.worldToScreen(mq, mr);
        this.drawHex(sp.x, sp.y, size, 'rgba(0,200,255,0.2)', '#00c8ff', 2);
      }
    }

    // Selected hex outline
    if (this.selectedHex) {
      const sp = this.worldToScreen(this.selectedHex.q, this.selectedHex.r);
      this.drawHex(sp.x, sp.y, size, null, '#ffffff', 2);
    }

    // Hovered hex outline
    if (this.hoveredHex) {
      const sp = this.worldToScreen(this.hoveredHex.q, this.hoveredHex.r);
      this.drawHex(sp.x, sp.y, size, null, 'rgba(255,255,255,0.5)', 1);
    }

    // Player
    this.renderPlayer(size);
  }

  _renderHexFill(q, r, biomeType, height, visited, visible, size) {
    const sp = this.worldToScreen(q, r);
    const key = hexKey(q, r);
    const biome = BIOMES[biomeType];
    let baseColor = biome ? biome.color : '#555555';

    // Height brightness: higher = brighter
    const heightFactor = height !== undefined ? clamp(height / 10, -0.3, 0.3) : 0;
    baseColor = adjustBrightness(baseColor, heightFactor);

    // Water overrides
    if (biome && biome.waterType === 'saltwater') {
      baseColor = adjustBrightness('#1a4a8a', heightFactor);
    }

    const isVisible = visible instanceof Set ? visible.has(key) :
                      (visible && typeof visible.has === 'function' ? visible.has(key) : true);
    const isVisited = visited instanceof Set ? visited.has(key) :
                      (visited && typeof visited.has === 'function' ? visited.has(key) : false);

    let fillColor;
    if (isVisible) {
      fillColor = isVisited ? adjustBrightness(baseColor, 0.08) : baseColor;
    } else if (isVisited) {
      fillColor = adjustBrightness(baseColor, -0.35);
    } else {
      // Fog of war
      fillColor = '#1a1a24';
    }

    const strokeColor = isVisible ? adjustBrightness(baseColor, -0.25) : '#1e1e28';
    this.drawHex(sp.x, sp.y, size, fillColor, strokeColor, 0.5);
  }

  _renderBiomeBoundaries(worldHexes, size) {
    if (!worldHexes.length) return;
    const hexBiomeMap = new Map();
    for (const hex of worldHexes) {
      hexBiomeMap.set(hexKey(hex.q, hex.r), hex.biomeType);
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = 'rgba(200,200,200,0.3)';
    ctx.lineWidth = 2 * this.camera.zoom;

    for (const hex of worldHexes) {
      const neighbors = hexNeighbors(hex.q, hex.r);
      for (let i = 0; i < 6; i++) {
        const n = neighbors[i];
        const nBiome = hexBiomeMap.get(hexKey(n.q, n.r));
        if (nBiome !== undefined && nBiome !== hex.biomeType) {
          // Draw the edge between hex center and this neighbor direction
          const sp = this.worldToScreen(hex.q, hex.r);
          const angle1 = (Math.PI / 180) * (60 * i);
          const angle2 = (Math.PI / 180) * (60 * ((i + 1) % 6));
          const x1 = sp.x + size * Math.cos(angle1);
          const y1 = sp.y + size * Math.sin(angle1);
          const x2 = sp.x + size * Math.cos(angle2);
          const y2 = sp.y + size * Math.sin(angle2);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  _renderEntitiesOnHex(q, r, size) {
    const info = this.game.getHexInfo ? this.game.getHexInfo(q, r) : null;
    if (!info || !info.contents) return;
    const sp = this.worldToScreen(q, r);
    const ctx = this.ctx;
    const dotSize = Math.max(2, size * 0.12);
    const contents = info.contents;

    let offsetIndex = 0;
    const offsets = [
      { dx: -0.3, dy: -0.3 }, { dx: 0.3, dy: -0.3 },
      { dx: -0.3, dy: 0.3 }, { dx: 0.3, dy: 0.3 },
      { dx: 0, dy: -0.4 }, { dx: 0, dy: 0.4 },
    ];

    const placeIndicator = (color, shape) => {
      if (offsetIndex >= offsets.length) return;
      const o = offsets[offsetIndex++];
      const ix = sp.x + o.dx * size;
      const iy = sp.y + o.dy * size;
      ctx.fillStyle = color;
      if (shape === 'square') {
        ctx.fillRect(ix - dotSize, iy - dotSize, dotSize * 2, dotSize * 2);
      } else if (shape === 'circle') {
        ctx.beginPath();
        ctx.arc(ix, iy, dotSize, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === 'wave') {
        ctx.beginPath();
        ctx.moveTo(ix - dotSize * 1.5, iy);
        ctx.quadraticCurveTo(ix - dotSize * 0.5, iy - dotSize * 1.5, ix + dotSize * 0.5, iy);
        ctx.quadraticCurveTo(ix + dotSize * 1.5, iy + dotSize * 1.5, ix + dotSize * 2.5, iy);
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1, dotSize * 0.6);
        ctx.stroke();
      } else if (shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(ix, iy - dotSize * 1.2);
        ctx.lineTo(ix + dotSize, iy);
        ctx.lineTo(ix, iy + dotSize * 1.2);
        ctx.lineTo(ix - dotSize, iy);
        ctx.closePath();
        ctx.fill();
      }
    };

    // Animals
    if (contents.animals) {
      for (const animal of contents.animals) {
        const color = animal.aggressive ? '#ff4444' : (animal.beneficial ? '#44dd44' : '#dddd44');
        placeIndicator(color, 'circle');
      }
    }

    // Plants
    if (contents.plants && contents.plants.length) {
      placeIndicator('#44cc44', 'diamond');
    }

    // Structures
    if (contents.structures && contents.structures.length) {
      placeIndicator('#aa44dd', 'square');
    }

    // Water sources
    if (contents.waterSource) {
      placeIndicator('#4488ff', 'wave');
    }

    // Caves
    if (contents.cave) {
      const o = offsets[Math.min(offsetIndex, offsets.length - 1)];
      offsetIndex++;
      const ix = sp.x + o.dx * size;
      const iy = sp.y + o.dy * size;
      ctx.fillStyle = '#222222';
      ctx.beginPath();
      ctx.arc(ix, iy, dotSize * 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#555555';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Fire / camp
    if (contents.fire || contents.camp) {
      ctx.save();
      const glowRadius = size * 0.6;
      const grad = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, glowRadius);
      grad.addColorStop(0, 'rgba(255,160,40,0.3)');
      grad.addColorStop(1, 'rgba(255,160,40,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  renderPlayer(size) {
    const state = this.game.getGameState ? this.game.getGameState() : null;
    if (!state || !state.player) return;
    const pos = state.player.position;
    const sp = this.worldToScreen(pos.q, pos.r);
    const ctx = this.ctx;
    const r = size * 0.35;

    // Glow
    ctx.save();
    const glow = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, size * 0.8);
    glow.addColorStop(0, 'rgba(255,60,60,0.35)');
    glow.addColorStop(1, 'rgba(255,60,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, size * 0.8, 0, Math.PI * 2);
    ctx.fill();

    // Marker
    ctx.fillStyle = '#ff2222';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  renderEntities(hex) {
    // Public wrapper
    const size = BASE_HEX_SIZE * this.camera.zoom;
    this._renderEntitiesOnHex(hex.q, hex.r, size);
  }

  renderHex(q, r, biomeQ, biomeR, subIndex) {
    const state = this.game.getGameState ? this.game.getGameState() : null;
    const visited = state ? (state.visitedHexes || new Set()) : new Set();
    const visible = state ? (state.visibleHexes || new Set()) : new Set();
    const info = this.game.getHexInfo ? this.game.getHexInfo(q, r) : null;
    const biomeType = info ? info.biomeType : null;
    const height = info ? info.height : 0;
    const size = BASE_HEX_SIZE * this.camera.zoom;
    this._renderHexFill(q, r, biomeType, height, visited, visible, size);
  }
}

// ---------------------------------------------------------------------------
// class PlayerPanel
// ---------------------------------------------------------------------------

class PlayerPanel {
  constructor(game) {
    this.game = game;
    this._container = document.getElementById('player-panel');
    this._contextMenu = null;
    this.setupSlotEvents();
    this.setupInventoryEvents();
  }

  update(gameState) {
    if (!gameState || !gameState.player) return;
    this.updateBody(gameState.player.equipment);
    this.updateStats(gameState.player);
    this.updateInventory(gameState.player.inventory);
  }

  updateBody(equipment) {
    const container = document.getElementById('body-slots');
    if (!container) return;
    container.innerHTML = '';

    const slots = ['head', 'torso', 'legs', 'feet', 'hands', 'back', 'neck', 'waist'];
    for (const slot of slots) {
      const div = el('div', 'body-slot');
      const item = equipment ? equipment[slot] : null;
      if (item) {
        div.classList.add('equipped');
        div.style.borderColor = '#44aa44';
        const nameSpan = el('span', 'slot-item-name', item.name || item.id);
        div.appendChild(nameSpan);
        div.dataset.slot = slot;
        div.dataset.itemId = item.id;
      } else {
        div.textContent = slot.charAt(0).toUpperCase() + slot.slice(1);
        div.style.borderColor = '#555';
      }
      // Damaged slot
      if (equipment && equipment._damaged && equipment._damaged.includes(slot)) {
        div.style.borderColor = '#cc3333';
        div.classList.add('damaged');
      }
      container.appendChild(div);
    }
  }

  updateStats(player) {
    // Strength
    this._updateBar('strength-bar', player.strength, player.maxStrength, '#cc3333');
    const strengthLabel = document.getElementById('strength-label');
    if (strengthLabel) strengthLabel.textContent = `${player.strength}/${player.maxStrength}`;

    // Temperature
    this._updateBar('temperature-bar', 50, 100, '#4488cc'); // normalized
    const tempLabel = document.getElementById('temperature-label');
    if (tempLabel) {
      const cold = player.coldLevel || 0;
      const hot = player.hotLevel || 0;
      if (cold > 0) tempLabel.textContent = `Cold Lv.${cold}`;
      else if (hot > 0) tempLabel.textContent = `Hot Lv.${hot}`;
      else tempLabel.textContent = 'Comfortable';
    }
    if (player.coldLevel > 0) {
      this._updateBar('temperature-bar', Math.max(0, 50 - player.coldLevel * 15), 100, '#2266aa');
    } else if (player.hotLevel > 0) {
      this._updateBar('temperature-bar', Math.min(100, 50 + player.hotLevel * 15), 100, '#cc6622');
    }

    // Hydration
    const hydration = player.hydration !== undefined ? player.hydration : 100;
    const maxHydration = player.maxHydration || 100;
    this._updateBar('hydration-bar', hydration, maxHydration, '#4488cc');
    const hydLabel = document.getElementById('hydration-label');
    if (hydLabel) {
      hydLabel.textContent = hydration < maxHydration * 0.3 ? 'Dehydrated' : 'OK';
    }

    // Actions remaining
    const actionsEl = document.getElementById('actions-remaining');
    if (actionsEl) {
      actionsEl.textContent = `Actions: ${player.actionsRemaining !== undefined ? player.actionsRemaining : '?'}`;
    }
  }

  _updateBar(id, current, max, color) {
    const bar = document.getElementById(id);
    if (!bar) return;
    const pct = max > 0 ? clamp((current / max) * 100, 0, 100) : 0;
    bar.style.width = pct + '%';
    bar.style.backgroundColor = color;
  }

  updateInventory(inventory) {
    const container = document.getElementById('inventory-grid');
    if (!container) return;
    container.innerHTML = '';

    const items = inventory ? (Array.isArray(inventory) ? inventory : inventory.items || []) : [];
    const totalWeight = items.reduce((sum, it) => sum + (it.weight || 0) * (it.count || 1), 0);
    const maxWeight = this.game.getGameState ? (this.game.getGameState().player.maxCarryWeight || 50) : 50;

    for (const item of items) {
      const slot = el('div', 'inventory-slot');
      const tooHeavy = totalWeight > maxWeight;
      if (tooHeavy && item._justAdded) slot.classList.add('dimmed');
      const abbrev = (item.name || item.id || '???').substring(0, 12);
      slot.innerHTML = `<span class="inv-item-name">${abbrev}</span>` +
        (item.count > 1 ? `<span class="inv-item-count">x${item.count}</span>` : '');
      slot.dataset.itemId = item.id;
      slot.title = item.name || item.id;
      container.appendChild(slot);
    }

    const weightEl = document.getElementById('inventory-weight');
    if (weightEl) {
      weightEl.textContent = `Weight: ${totalWeight.toFixed(1)} / ${maxWeight}`;
      weightEl.style.color = totalWeight > maxWeight ? '#cc3333' : '#aaaaaa';
    }
  }

  setupSlotEvents() {
    const container = document.getElementById('body-slots');
    if (!container) return;
    container.addEventListener('click', (e) => {
      const slot = e.target.closest('.body-slot');
      if (!slot) return;
      if (slot.dataset.itemId) {
        // Unequip
        if (this.onUnequip) this.onUnequip(slot.dataset.slot, slot.dataset.itemId);
      }
    });
  }

  setupInventoryEvents() {
    const container = document.getElementById('inventory-grid');
    if (!container) return;
    container.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const slot = e.target.closest('.inventory-slot');
      if (!slot || !slot.dataset.itemId) return;
      this._showItemContextMenu(slot.dataset.itemId, e.clientX, e.clientY);
    });
    container.addEventListener('click', (e) => {
      const slot = e.target.closest('.inventory-slot');
      if (!slot || !slot.dataset.itemId) return;
      this._showItemContextMenu(slot.dataset.itemId, e.clientX, e.clientY);
    });
  }

  _showItemContextMenu(itemId, px, py) {
    this._hideContextMenu();
    const menu = el('div', 'item-context-menu');
    menu.style.cssText = `position:fixed;left:${px}px;top:${py}px;
      background:#1a1a2e;border:1px solid #555;border-radius:4px;z-index:10000;
      box-shadow:0 2px 12px rgba(0,0,0,.6);min-width:120px;`;

    const actions = [
      { label: 'Use', action: 'use' },
      { label: 'Equip', action: 'equip' },
      { label: 'Drop', action: 'drop' },
      { label: 'Examine', action: 'examine' },
    ];

    for (const a of actions) {
      const btn = el('div', 'ctx-menu-item', a.label);
      btn.style.cssText = 'padding:6px 14px;cursor:pointer;color:#e0e0e0;font-size:13px;';
      btn.addEventListener('mouseenter', () => { btn.style.backgroundColor = '#2a2a4a'; });
      btn.addEventListener('mouseleave', () => { btn.style.backgroundColor = 'transparent'; });
      btn.addEventListener('click', () => {
        this._hideContextMenu();
        if (this.onItemAction) this.onItemAction(itemId, a.action);
      });
      menu.appendChild(btn);
    }

    document.body.appendChild(menu);
    this._contextMenu = menu;

    const dismiss = (e) => {
      if (!menu.contains(e.target)) {
        this._hideContextMenu();
        document.removeEventListener('mousedown', dismiss);
      }
    };
    setTimeout(() => document.addEventListener('mousedown', dismiss), 0);
  }

  _hideContextMenu() {
    if (this._contextMenu) {
      this._contextMenu.remove();
      this._contextMenu = null;
    }
  }
}

// ---------------------------------------------------------------------------
// class ActionPanel
// ---------------------------------------------------------------------------

class ActionPanel {
  constructor(game, ui) {
    this.game = game;
    this.ui = ui;
    this._container = document.getElementById('action-panel');
    this.setupEvents(game, ui);
  }

  update(gameState) {
    if (!gameState || !gameState.player) return;
    const p = gameState.player;
    const hasActions = p.actionsRemaining > 0;
    const phase = gameState.phase || 'day';
    const hexContents = this.game.getCurrentHexContents ? this.game.getCurrentHexContents() : {};

    this._setEnabled('btn-move', hasActions && phase === 'day');
    this._setEnabled('btn-search', hasActions);
    this._setEnabled('btn-gather', hasActions && !!(hexContents.materials && hexContents.materials.length));
    this._setEnabled('btn-craft', hasActions && this._hasCraftableRecipes());
    this._setEnabled('btn-attack', hasActions && !!(hexContents.animals && hexContents.animals.length));
    this._setEnabled('btn-use-item', hasActions && this._hasUsableItems(p));
    this._setEnabled('btn-climb', hasActions && !!hexContents.climbable);
    this._setEnabled('btn-build', hasActions && this._hasBuildableRecipes());
    this._setEnabled('btn-rest', true);
    this._setEnabled('btn-end-phase', true);
  }

  _setEnabled(id, enabled) {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.disabled = !enabled;
    btn.classList.toggle('disabled', !enabled);
  }

  _hasCraftableRecipes() {
    try {
      const state = this.game.getGameState();
      const recipes = getAvailableRecipes(state.player.inventory, state.player.equipment);
      return recipes && recipes.length > 0;
    } catch (_) { return false; }
  }

  _hasBuildableRecipes() {
    try {
      const state = this.game.getGameState();
      const recipes = getAvailableRecipes(state.player.inventory, state.player.equipment);
      return recipes && recipes.some(r => r.type === 'build');
    } catch (_) { return false; }
  }

  _hasUsableItems(player) {
    const inv = player.inventory;
    const items = Array.isArray(inv) ? inv : (inv ? inv.items || [] : []);
    return items.some(i => i.usable);
  }

  setupEvents(game, ui) {
    this._bind('btn-move', () => {
      ui.mapRenderer.setMoveMode(true);
    });
    this._bind('btn-search', () => {
      const result = game.search ? game.search() : null;
      if (result) ui.onAction(result);
    });
    this._bind('btn-gather', () => {
      ui.showGatherUI();
    });
    this._bind('btn-craft', () => {
      ui.showCraftingUI();
    });
    this._bind('btn-attack', () => {
      ui.showAttackUI();
    });
    this._bind('btn-use-item', () => {
      // Open inventory -- clicking item will show use option
      const invGrid = document.getElementById('inventory-grid');
      if (invGrid) invGrid.classList.add('use-mode');
    });
    this._bind('btn-climb', () => {
      const result = game.climb ? game.climb() : null;
      if (result) ui.onAction(result);
    });
    this._bind('btn-build', () => {
      ui.showCraftingUI('build');
    });
    this._bind('btn-rest', () => {
      const result = game.rest ? game.rest() : null;
      if (result) ui.onAction(result);
    });
    this._bind('btn-end-phase', () => {
      const result = game.endPhase ? game.endPhase() : null;
      if (result) ui.onAction(result);
    });
  }

  _bind(id, handler) {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', handler);
  }

  showMoveDirections() {
    this.ui.mapRenderer.setMoveMode(true);
  }

  showCraftingModal() {
    this.ui.showCraftingUI();
  }

  showGatherOptions() {
    this.ui.showGatherUI();
  }

  showAttackTargets() {
    this.ui.showAttackUI();
  }
}

// ---------------------------------------------------------------------------
// class HexInfo
// ---------------------------------------------------------------------------

class HexInfo {
  constructor() {
    this._container = document.getElementById('hex-info');
  }

  update(hexContents) {
    if (!this._container) return;
    this._container.innerHTML = '';
    if (!hexContents) {
      this._container.innerHTML = '<p class="hex-empty">No hex selected</p>';
      return;
    }

    if (hexContents.biomeName) {
      const header = el('h3', 'hex-biome-name', hexContents.biomeName);
      this._container.appendChild(header);
    }

    if (hexContents.height !== undefined) {
      const heightEl = el('div', 'hex-height', `Elevation: ${hexContents.height}`);
      this._container.appendChild(heightEl);
    }

    if (hexContents.animals && hexContents.animals.length) {
      this.renderAnimals(hexContents.animals);
    }
    if (hexContents.plants && hexContents.plants.length) {
      this.renderPlants(hexContents.plants);
    }
    if (hexContents.materials && hexContents.materials.length) {
      this.renderMaterials(hexContents.materials);
    }
    if (hexContents.structures && hexContents.structures.length) {
      this.renderStructures(hexContents.structures);
    }
    this.renderFeatures(hexContents);
  }

  renderAnimals(animals) {
    const section = el('div', 'hex-section');
    section.appendChild(el('h4', 'hex-section-title', 'Animals'));
    const list = el('ul', 'hex-list');
    for (const animal of animals) {
      const li = el('li', 'hex-list-item');
      const dot = el('span', 'behavior-dot');
      dot.style.backgroundColor = animal.aggressive ? '#ff4444' :
        (animal.beneficial ? '#44dd44' : '#dddd44');
      li.appendChild(dot);
      li.appendChild(document.createTextNode(` ${animal.name || animal.id}`));
      if (animal.count && animal.count > 1) {
        li.appendChild(el('span', 'count-badge', ` x${animal.count}`));
      }
      li.dataset.entityType = 'animal';
      li.dataset.entityId = animal.id;
      li.style.cursor = 'pointer';
      list.appendChild(li);
    }
    section.appendChild(list);
    this._container.appendChild(section);
  }

  renderPlants(plants) {
    const section = el('div', 'hex-section');
    section.appendChild(el('h4', 'hex-section-title', 'Plants'));
    const list = el('ul', 'hex-list');
    for (const plant of plants) {
      const li = el('li', 'hex-list-item');
      const indicator = el('span', 'plant-indicator');
      if (plant.edible) indicator.textContent = '[E] ';
      else if (plant.poisonous) { indicator.textContent = '[!] '; indicator.style.color = '#cc3333'; }
      li.appendChild(indicator);
      li.appendChild(document.createTextNode(plant.name || plant.id));
      li.dataset.entityType = 'plant';
      li.dataset.entityId = plant.id;
      li.style.cursor = 'pointer';
      list.appendChild(li);
    }
    section.appendChild(list);
    this._container.appendChild(section);
  }

  renderMaterials(materials) {
    const section = el('div', 'hex-section');
    section.appendChild(el('h4', 'hex-section-title', 'Materials'));
    const list = el('ul', 'hex-list');
    for (const mat of materials) {
      const li = el('li', 'hex-list-item');
      li.textContent = `${mat.name || mat.id}${mat.amount ? ' (' + mat.amount + ')' : ''}`;
      li.dataset.entityType = 'material';
      li.dataset.entityId = mat.id;
      li.style.cursor = 'pointer';
      list.appendChild(li);
    }
    section.appendChild(list);
    this._container.appendChild(section);
  }

  renderStructures(structures) {
    const section = el('div', 'hex-section');
    section.appendChild(el('h4', 'hex-section-title', 'Structures'));
    const list = el('ul', 'hex-list');
    for (const s of structures) {
      const li = el('li', 'hex-list-item');
      li.textContent = s.name || s.id;
      li.dataset.entityType = 'structure';
      li.dataset.entityId = s.id;
      li.style.cursor = 'pointer';
      list.appendChild(li);
    }
    section.appendChild(list);
    this._container.appendChild(section);
  }

  renderFeatures(contents) {
    const features = [];
    if (contents.waterSource) features.push({ icon: '~', label: `Water: ${contents.waterSource.type || 'freshwater'}`, color: '#4488ff' });
    if (contents.cave) features.push({ icon: 'O', label: 'Cave entrance', color: '#888888' });
    if (contents.fire) features.push({ icon: '*', label: 'Fire burning', color: '#ff8833' });
    if (contents.camp) features.push({ icon: '^', label: 'Camp', color: '#cc9944' });
    if (contents.shelter) features.push({ icon: '#', label: contents.shelter.name || 'Shelter', color: '#aa88cc' });

    if (!features.length) return;
    const section = el('div', 'hex-section');
    section.appendChild(el('h4', 'hex-section-title', 'Features'));
    for (const f of features) {
      const div = el('div', 'hex-feature');
      const icon = el('span', 'feature-icon', f.icon);
      icon.style.color = f.color;
      icon.style.marginRight = '6px';
      icon.style.fontWeight = 'bold';
      div.appendChild(icon);
      div.appendChild(document.createTextNode(f.label));
      section.appendChild(div);
    }
    this._container.appendChild(section);
  }
}

// ---------------------------------------------------------------------------
// class GameLog
// ---------------------------------------------------------------------------

class GameLog {
  constructor() {
    this._container = document.getElementById('game-log');
    this._entries = [];
    this._maxEntries = 200;
  }

  addEntry(text, type) {
    if (!this._container) return;
    type = type || 'info';
    this._entries.push({ text, type });
    if (this._entries.length > this._maxEntries) {
      this._entries.shift();
      if (this._container.firstChild) this._container.removeChild(this._container.firstChild);
    }

    const colors = {
      info: '#cccccc',
      danger: '#ff4444',
      success: '#44cc44',
      warning: '#ddaa33',
    };

    const entry = el('div', ['log-entry', `log-${type}`]);
    entry.style.color = colors[type] || colors.info;
    entry.style.padding = '2px 0';
    entry.style.fontSize = '12px';
    entry.style.borderBottom = '1px solid #1a1a2e';
    entry.textContent = text;
    this._container.appendChild(entry);
    this._container.scrollTop = this._container.scrollHeight;
  }

  clear() {
    if (!this._container) return;
    this._container.innerHTML = '';
    this._entries = [];
  }
}

// ---------------------------------------------------------------------------
// class WikiUI
// ---------------------------------------------------------------------------

class WikiUI {
  constructor(game) {
    this.game = game;
    this._currentCategory = 'biomes';
    this._searchTerm = '';
    this._viewMode = 'list'; // 'list' or 'grid'
  }

  render(modal) {
    const wrapper = el('div', 'wiki-wrapper');
    wrapper.style.cssText = 'display:flex;height:70vh;';

    // Sidebar
    const sidebar = el('div', 'wiki-sidebar');
    sidebar.style.cssText = 'width:180px;border-right:1px solid #444;overflow-y:auto;flex-shrink:0;';

    const categories = [
      { id: 'biomes', label: 'Biomes' },
      { id: 'animals', label: 'Animals' },
      { id: 'plants', label: 'Plants' },
      { id: 'materials', label: 'Materials' },
      { id: 'crafted', label: 'Crafted Items' },
      { id: 'recipes', label: 'Recipes / Tech Tree' },
      { id: 'guide', label: 'Game Guide' },
    ];

    for (const cat of categories) {
      const item = el('div', 'wiki-cat-item', cat.label);
      item.style.cssText = 'padding:8px 12px;cursor:pointer;color:#ccc;font-size:13px;';
      if (cat.id === this._currentCategory) {
        item.style.backgroundColor = '#2a2a4a';
        item.style.color = '#ffffff';
      }
      item.addEventListener('mouseenter', () => { item.style.backgroundColor = '#2a2a4a'; });
      item.addEventListener('mouseleave', () => {
        if (cat.id !== this._currentCategory) item.style.backgroundColor = 'transparent';
      });
      item.addEventListener('click', () => {
        this._currentCategory = cat.id;
        this.render(modal);
        modal.setContent(wrapper);
      });
      sidebar.appendChild(item);
    }

    // Main area
    const main = el('div', 'wiki-main');
    main.style.cssText = 'flex:1;overflow-y:auto;padding:12px;';

    // Search bar
    const searchRow = el('div', 'wiki-search-row');
    searchRow.style.cssText = 'display:flex;gap:8px;margin-bottom:12px;align-items:center;';
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Search...';
    searchInput.value = this._searchTerm;
    searchInput.style.cssText = 'flex:1;padding:6px 10px;background:#111;color:#eee;border:1px solid #555;border-radius:4px;font-size:13px;';
    searchInput.addEventListener('input', () => {
      this._searchTerm = searchInput.value.toLowerCase();
      renderContent();
    });
    searchRow.appendChild(searchInput);

    // View toggle
    const toggleBtn = el('button', 'wiki-view-toggle', this._viewMode === 'list' ? 'Grid' : 'List');
    toggleBtn.style.cssText = 'padding:6px 10px;background:#2a2a4a;color:#ccc;border:1px solid #555;border-radius:4px;cursor:pointer;font-size:12px;';
    toggleBtn.addEventListener('click', () => {
      this._viewMode = this._viewMode === 'list' ? 'grid' : 'list';
      toggleBtn.textContent = this._viewMode === 'list' ? 'Grid' : 'List';
      renderContent();
    });
    searchRow.appendChild(toggleBtn);
    main.appendChild(searchRow);

    const contentArea = el('div', 'wiki-content');
    main.appendChild(contentArea);

    const renderContent = () => {
      contentArea.innerHTML = '';
      switch (this._currentCategory) {
        case 'biomes': this._renderBiomes(contentArea); break;
        case 'animals': this._renderAnimals(contentArea); break;
        case 'plants': this._renderPlants(contentArea); break;
        case 'materials': this._renderMaterials(contentArea); break;
        case 'crafted': this._renderCrafted(contentArea); break;
        case 'recipes': this._renderRecipes(contentArea); break;
        case 'guide': this._renderGuide(contentArea); break;
      }
    };
    renderContent();

    wrapper.appendChild(sidebar);
    wrapper.appendChild(main);
    return wrapper;
  }

  _isDiscovered(type, id) {
    if (!this.game.getDiscoveredEntries) return true;
    const discovered = this.game.getDiscoveredEntries();
    return discovered && discovered[type] && discovered[type].has(id);
  }

  _filterBySearch(name) {
    if (!this._searchTerm) return true;
    return name.toLowerCase().includes(this._searchTerm);
  }

  _renderBiomes(container) {
    const biomeKeys = Object.keys(BIOMES).filter(k => this._filterBySearch(BIOMES[k].name));
    if (this._viewMode === 'grid') {
      const grid = el('div', 'wiki-grid');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;';
      for (const key of biomeKeys) {
        grid.appendChild(this._biomeTile(key));
      }
      container.appendChild(grid);
    } else {
      for (const key of biomeKeys) {
        container.appendChild(this._biomeListItem(key));
      }
    }
  }

  _biomeTile(key) {
    const b = BIOMES[key];
    const discovered = this._isDiscovered('biome', key);
    const tile = el('div', 'wiki-tile');
    tile.style.cssText = `padding:10px;border:1px solid #444;border-radius:6px;cursor:pointer;background:#111;`;
    const swatch = el('div', 'biome-swatch');
    swatch.style.cssText = `width:100%;height:30px;border-radius:3px;margin-bottom:6px;background:${discovered ? b.color : '#333'};`;
    tile.appendChild(swatch);
    tile.appendChild(el('div', 'tile-name', discovered ? b.name : '???'));
    if (discovered) {
      const desc = el('div', 'tile-desc', b.description.substring(0, 80) + '...');
      desc.style.cssText = 'font-size:11px;color:#999;margin-top:4px;';
      tile.appendChild(desc);
    }
    tile.addEventListener('click', () => this._showBiomeDetail(key));
    return tile;
  }

  _biomeListItem(key) {
    const b = BIOMES[key];
    const discovered = this._isDiscovered('biome', key);
    const row = el('div', 'wiki-list-item');
    row.style.cssText = 'display:flex;align-items:center;padding:8px;border-bottom:1px solid #222;cursor:pointer;';
    const swatch = el('span', 'biome-dot');
    swatch.style.cssText = `display:inline-block;width:14px;height:14px;border-radius:50%;margin-right:10px;background:${discovered ? b.color : '#333'};`;
    row.appendChild(swatch);
    row.appendChild(el('span', null, discovered ? b.name : '???'));
    row.addEventListener('mouseenter', () => { row.style.backgroundColor = '#1a1a2e'; });
    row.addEventListener('mouseleave', () => { row.style.backgroundColor = 'transparent'; });
    row.addEventListener('click', () => this._showBiomeDetail(key));
    return row;
  }

  _showBiomeDetail(key) {
    const b = BIOMES[key];
    const discovered = this._isDiscovered('biome', key);
    const detail = el('div', 'wiki-detail');
    detail.style.cssText = 'padding:12px;';
    if (!discovered) {
      detail.innerHTML = '<h3>???</h3><p>This biome has not been discovered yet.</p>';
    } else {
      detail.innerHTML = `
        <h3 style="color:${b.color};margin:0 0 8px">${b.name}</h3>
        <p style="color:#ccc;font-size:13px;margin-bottom:12px;">${b.description}</p>
        <table style="width:100%;font-size:12px;color:#aaa;">
          <tr><td>Temperature</td><td>${b.temperature} C</td></tr>
          <tr><td>Humidity</td><td>${b.humidity}%</td></tr>
          <tr><td>Vegetation</td><td>${b.vegetationDensity}/10</td></tr>
          <tr><td>Animal density</td><td>${b.animalDensity}/10</td></tr>
          <tr><td>Danger level</td><td>${b.dangerLevel}/10</td></tr>
          <tr><td>Movement cost</td><td>${b.movementCost}</td></tr>
          <tr><td>Visibility</td><td>${b.visibility}</td></tr>
          <tr><td>Water</td><td>${b.hasWater ? b.waterType : 'None'}</td></tr>
          <tr><td>Common materials</td><td>${b.commonMaterials.join(', ')}</td></tr>
          <tr><td>Rare materials</td><td>${b.rareMaterials.join(', ')}</td></tr>
        </table>`;
    }
    // Replace content in closest wiki-main
    const main = document.querySelector('.wiki-main .wiki-content');
    if (main) {
      main.innerHTML = '';
      const backBtn = el('button', 'wiki-back', 'Back');
      backBtn.style.cssText = 'padding:4px 12px;margin-bottom:10px;background:#2a2a4a;color:#ccc;border:1px solid #555;border-radius:4px;cursor:pointer;';
      backBtn.addEventListener('click', () => { this._renderBiomes(main); });
      main.appendChild(backBtn);
      main.appendChild(detail);
    }
  }

  _renderAnimals(container) {
    const state = this.game.getGameState ? this.game.getGameState() : null;
    const animalData = this.game.getAllAnimals ? this.game.getAllAnimals() : [];
    const animalCategories = {};
    for (const a of animalData) {
      if (!this._filterBySearch(a.name || a.id)) continue;
      const cat = a.category || 'other';
      if (!animalCategories[cat]) animalCategories[cat] = [];
      animalCategories[cat].push(a);
    }
    for (const [cat, animals] of Object.entries(animalCategories)) {
      container.appendChild(el('h4', 'wiki-subheading', cat.charAt(0).toUpperCase() + cat.slice(1)));
      const list = el('div', this._viewMode === 'grid' ? 'wiki-grid' : 'wiki-list');
      if (this._viewMode === 'grid') {
        list.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;margin-bottom:12px;';
      }
      for (const animal of animals) {
        const discovered = this._isDiscovered('animal', animal.id);
        const item = el('div', 'wiki-entry');
        item.style.cssText = 'padding:8px;border:1px solid #333;border-radius:4px;cursor:pointer;margin-bottom:4px;';
        item.innerHTML = discovered
          ? `<strong>${animal.name}</strong><div style="font-size:11px;color:#999;">${animal.category || ''} - ${animal.biomes ? animal.biomes.join(', ') : ''}</div>`
          : `<strong>???</strong><div style="font-size:11px;color:#666;">Undiscovered</div>`;
        item.addEventListener('click', () => this._showAnimalDetail(animal, discovered));
        item.addEventListener('mouseenter', () => { item.style.backgroundColor = '#1a1a2e'; });
        item.addEventListener('mouseleave', () => { item.style.backgroundColor = 'transparent'; });
        list.appendChild(item);
      }
      container.appendChild(list);
    }
    if (animalData.length === 0) {
      container.appendChild(el('p', null, 'No animal data available.'));
    }
  }

  _showAnimalDetail(animal, discovered) {
    const main = document.querySelector('.wiki-main .wiki-content');
    if (!main) return;
    main.innerHTML = '';
    const backBtn = el('button', 'wiki-back', 'Back');
    backBtn.style.cssText = 'padding:4px 12px;margin-bottom:10px;background:#2a2a4a;color:#ccc;border:1px solid #555;border-radius:4px;cursor:pointer;';
    backBtn.addEventListener('click', () => {
      main.innerHTML = '';
      this._renderAnimals(main);
    });
    main.appendChild(backBtn);

    const detail = el('div', 'wiki-detail');
    detail.style.padding = '12px';
    if (!discovered) {
      detail.innerHTML = '<h3>???</h3><p>This animal has not been encountered yet.</p>';
    } else {
      detail.innerHTML = `
        <h3 style="margin:0 0 8px">${animal.name}</h3>
        <p style="color:#ccc;font-size:13px;">${animal.description || ''}</p>
        <table style="width:100%;font-size:12px;color:#aaa;margin-top:10px;">
          <tr><td>Category</td><td>${animal.category || '?'}</td></tr>
          <tr><td>Biomes</td><td>${(animal.biomes || []).join(', ')}</td></tr>
          <tr><td>Attack</td><td>${animal.attack !== undefined ? animal.attack : '?'}</td></tr>
          <tr><td>Move speed</td><td>${animal.moveSpeed !== undefined ? animal.moveSpeed : '?'}</td></tr>
          <tr><td>Size</td><td>${animal.size || '?'}</td></tr>
          <tr><td>Behavior</td><td>${animal.behavior || animal.aggressive ? 'Aggressive' : 'Neutral'}</td></tr>
          <tr><td>Drops</td><td>${(animal.drops || []).map(d => d.name || d.id || d).join(', ') || 'None'}</td></tr>
        </table>`;
    }
    main.appendChild(detail);
  }

  _renderPlants(container) {
    const plantData = this.game.getAllPlants ? this.game.getAllPlants() : [];
    const plantCategories = {};
    for (const p of plantData) {
      if (!this._filterBySearch(p.name || p.id)) continue;
      const cat = p.category || 'other';
      if (!plantCategories[cat]) plantCategories[cat] = [];
      plantCategories[cat].push(p);
    }
    for (const [cat, plants] of Object.entries(plantCategories)) {
      container.appendChild(el('h4', 'wiki-subheading', cat.charAt(0).toUpperCase() + cat.slice(1)));
      const list = el('div', this._viewMode === 'grid' ? 'wiki-grid' : 'wiki-list');
      if (this._viewMode === 'grid') {
        list.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;margin-bottom:12px;';
      }
      for (const plant of plants) {
        const discovered = this._isDiscovered('plant', plant.id);
        const item = el('div', 'wiki-entry');
        item.style.cssText = 'padding:8px;border:1px solid #333;border-radius:4px;cursor:pointer;margin-bottom:4px;';
        item.innerHTML = discovered
          ? `<strong>${plant.name}</strong><div style="font-size:11px;color:#999;">${plant.category || ''}</div>`
          : `<strong>???</strong><div style="font-size:11px;color:#666;">Undiscovered</div>`;
        item.addEventListener('click', () => this._showPlantDetail(plant, discovered));
        item.addEventListener('mouseenter', () => { item.style.backgroundColor = '#1a1a2e'; });
        item.addEventListener('mouseleave', () => { item.style.backgroundColor = 'transparent'; });
        list.appendChild(item);
      }
      container.appendChild(list);
    }
    if (plantData.length === 0) {
      container.appendChild(el('p', null, 'No plant data available.'));
    }
  }

  _showPlantDetail(plant, discovered) {
    const main = document.querySelector('.wiki-main .wiki-content');
    if (!main) return;
    main.innerHTML = '';
    const backBtn = el('button', 'wiki-back', 'Back');
    backBtn.style.cssText = 'padding:4px 12px;margin-bottom:10px;background:#2a2a4a;color:#ccc;border:1px solid #555;border-radius:4px;cursor:pointer;';
    backBtn.addEventListener('click', () => {
      main.innerHTML = '';
      this._renderPlants(main);
    });
    main.appendChild(backBtn);

    const detail = el('div', 'wiki-detail');
    detail.style.padding = '12px';
    if (!discovered) {
      detail.innerHTML = '<h3>???</h3><p>This plant has not been encountered yet.</p>';
    } else {
      detail.innerHTML = `
        <h3 style="margin:0 0 8px">${plant.name}</h3>
        <p style="color:#ccc;font-size:13px;">${plant.description || ''}</p>
        <table style="width:100%;font-size:12px;color:#aaa;margin-top:10px;">
          <tr><td>Category</td><td>${plant.category || '?'}</td></tr>
          <tr><td>Biomes</td><td>${(plant.biomes || []).join(', ')}</td></tr>
          <tr><td>Edible</td><td>${plant.edible ? 'Yes' : 'No'}</td></tr>
          <tr><td>Poisonous</td><td>${plant.poisonous ? 'Yes' : 'No'}</td></tr>
          <tr><td>Medicinal</td><td>${plant.medicinal ? 'Yes' : 'No'}</td></tr>
          <tr><td>Uses</td><td>${(plant.uses || []).join(', ') || 'None known'}</td></tr>
        </table>`;
    }
    main.appendChild(detail);
  }

  _renderMaterials(container) {
    let matKeys;
    try { matKeys = Object.keys(RAW_MATERIALS); } catch (_) { matKeys = []; }
    matKeys = matKeys.filter(k => {
      const m = RAW_MATERIALS[k];
      return this._filterBySearch(m.name || k);
    });
    const list = el('div', this._viewMode === 'grid' ? 'wiki-grid' : 'wiki-list');
    if (this._viewMode === 'grid') {
      list.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px;';
    }
    for (const key of matKeys) {
      const m = RAW_MATERIALS[key];
      const discovered = this._isDiscovered('material', key);
      const item = el('div', 'wiki-entry');
      item.style.cssText = 'padding:8px;border:1px solid #333;border-radius:4px;cursor:pointer;margin-bottom:4px;';
      item.textContent = discovered ? (m.name || key) : '???';
      item.addEventListener('mouseenter', () => { item.style.backgroundColor = '#1a1a2e'; });
      item.addEventListener('mouseleave', () => { item.style.backgroundColor = 'transparent'; });
      list.appendChild(item);
    }
    container.appendChild(list);
    if (matKeys.length === 0) container.appendChild(el('p', null, 'No material data available.'));
  }

  _renderCrafted(container) {
    let keys;
    try { keys = Object.keys(CRAFTED_ITEMS); } catch (_) { keys = []; }
    keys = keys.filter(k => {
      const c = CRAFTED_ITEMS[k];
      return this._filterBySearch(c.name || k);
    });
    const list = el('div', this._viewMode === 'grid' ? 'wiki-grid' : 'wiki-list');
    if (this._viewMode === 'grid') {
      list.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px;';
    }
    for (const key of keys) {
      const c = CRAFTED_ITEMS[key];
      const discovered = this._isDiscovered('crafted', key);
      const item = el('div', 'wiki-entry');
      item.style.cssText = 'padding:8px;border:1px solid #333;border-radius:4px;cursor:pointer;margin-bottom:4px;';
      item.textContent = discovered ? (c.name || key) : '???';
      item.addEventListener('mouseenter', () => { item.style.backgroundColor = '#1a1a2e'; });
      item.addEventListener('mouseleave', () => { item.style.backgroundColor = 'transparent'; });
      list.appendChild(item);
    }
    container.appendChild(list);
    if (keys.length === 0) container.appendChild(el('p', null, 'No crafted item data available.'));
  }

  _renderRecipes(container) {
    let recipeList;
    try { recipeList = Array.isArray(RECIPES) ? RECIPES : Object.values(RECIPES); } catch (_) { recipeList = []; }
    recipeList = recipeList.filter(r => this._filterBySearch(r.name || r.result || r.id || ''));

    // Group by tier
    const tiers = {};
    for (const r of recipeList) {
      const tier = r.tier || 0;
      if (!tiers[tier]) tiers[tier] = [];
      tiers[tier].push(r);
    }

    for (const [tier, recipes] of Object.entries(tiers).sort((a, b) => a[0] - b[0])) {
      container.appendChild(el('h4', 'wiki-subheading', `Tier ${tier}`));
      const list = el('div', 'wiki-list');
      for (const recipe of recipes) {
        const discovered = this._isDiscovered('recipe', recipe.id || recipe.result);
        const item = el('div', 'wiki-entry');
        item.style.cssText = 'padding:8px;border:1px solid #333;border-radius:4px;cursor:pointer;margin-bottom:4px;';
        if (discovered) {
          const ingredients = (recipe.ingredients || []).map(i => `${i.name || i.id || i} x${i.amount || 1}`).join(', ');
          item.innerHTML = `<strong>${recipe.name || recipe.result}</strong>
            <div style="font-size:11px;color:#999;">Needs: ${ingredients}</div>
            ${recipe.tools ? `<div style="font-size:11px;color:#888;">Tools: ${recipe.tools.join(', ')}</div>` : ''}`;
        } else {
          item.innerHTML = '<strong>???</strong>';
        }
        item.addEventListener('mouseenter', () => { item.style.backgroundColor = '#1a1a2e'; });
        item.addEventListener('mouseleave', () => { item.style.backgroundColor = 'transparent'; });
        list.appendChild(item);
      }
      container.appendChild(list);
    }
    if (recipeList.length === 0) container.appendChild(el('p', null, 'No recipe data available.'));
  }

  _renderGuide(container) {
    container.innerHTML = `
      <div style="color:#ccc;font-size:13px;line-height:1.6;">
        <h3>Aftermath - Survival Guide</h3>
        <h4>Core Loop</h4>
        <p>Each day has two phases: <strong>Day</strong> and <strong>Night</strong>. During the day you have a limited number of actions to explore, gather, craft, and build. At night, temperature drops, nocturnal predators appear, and you should seek shelter.</p>
        <h4>Actions</h4>
        <ul>
          <li><strong>Move</strong> - Travel to an adjacent hex. Movement cost depends on biome terrain.</li>
          <li><strong>Search</strong> - Examine your current hex more thoroughly to reveal hidden items, animals, or features.</li>
          <li><strong>Gather</strong> - Collect available raw materials from the hex.</li>
          <li><strong>Craft</strong> - Combine materials into tools, weapons, clothing, and structures.</li>
          <li><strong>Attack</strong> - Engage an animal in combat.</li>
          <li><strong>Build</strong> - Construct shelters, fires, and other structures.</li>
          <li><strong>Rest</strong> - Recover some strength. Costs an action during the day, free at night if sheltered.</li>
          <li><strong>Climb</strong> - Scale heights for better visibility or to access high-elevation features.</li>
        </ul>
        <h4>Survival Stats</h4>
        <ul>
          <li><strong>Strength</strong> - Your health and physical power. Reaches zero and you die.</li>
          <li><strong>Temperature</strong> - Affected by biome, elevation, clothing, and fire. Extremes cause damage.</li>
          <li><strong>Hydration</strong> - You must drink regularly. Dehydration causes increasing penalties.</li>
        </ul>
        <h4>Combat</h4>
        <p>Combat is resolved automatically based on your weapon, strength, and the animal's stats. Aggressive animals may attack first. Equipment provides armor that absorbs damage.</p>
        <h4>Crafting Tiers</h4>
        <p>Recipes are organized into technology tiers. Higher tiers require tools crafted from lower tiers. Explore, gather diverse materials, and work your way up the tech tree.</p>
        <h4>The Map</h4>
        <p>The world is divided into biome regions, each containing 7 sub-hexes. Different biomes provide different resources, dangers, and environmental conditions. Pay attention to biome boundaries -- conditions can change drastically in a single step.</p>
      </div>`;
  }
}

// ---------------------------------------------------------------------------
// class ModalManager
// ---------------------------------------------------------------------------

class ModalManager {
  constructor() {
    this._overlay = null;
    this._modal = null;
    this._contentContainer = null;
    this._build();
    this.setupEvents();
  }

  _build() {
    // Overlay
    this._overlay = el('div', 'modal-overlay');
    this._overlay.style.cssText = `position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:5000;display:none;`;

    // Modal
    this._modal = el('div', 'modal-container');
    this._modal.style.cssText = `position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
      background:#12121e;border:1px solid #444;border-radius:8px;z-index:5001;display:none;
      min-width:400px;max-width:85vw;max-height:85vh;overflow:hidden;
      box-shadow:0 4px 24px rgba(0,0,0,.7);display:none;flex-direction:column;`;

    // Header
    const header = el('div', 'modal-header');
    header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px 16px;border-bottom:1px solid #333;';
    this._titleEl = el('h3', 'modal-title');
    this._titleEl.style.cssText = 'margin:0;color:#eee;font-size:16px;';
    const closeBtn = el('button', 'modal-close', 'X');
    closeBtn.style.cssText = 'background:none;border:none;color:#aaa;font-size:18px;cursor:pointer;padding:4px 8px;';
    closeBtn.addEventListener('click', () => this.hide());
    header.appendChild(this._titleEl);
    header.appendChild(closeBtn);

    // Content
    this._contentContainer = el('div', 'modal-body');
    this._contentContainer.style.cssText = 'padding:16px;overflow-y:auto;flex:1;';

    this._modal.appendChild(header);
    this._modal.appendChild(this._contentContainer);

    document.body.appendChild(this._overlay);
    document.body.appendChild(this._modal);
  }

  setupEvents() {
    this._overlay.addEventListener('click', () => this.hide());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.hide();
    });
  }

  show(title, contentHTML) {
    this._titleEl.textContent = title;
    this._contentContainer.innerHTML = contentHTML;
    this._overlay.style.display = 'block';
    this._modal.style.display = 'flex';
  }

  showComponent(title, renderFn) {
    this._titleEl.textContent = title;
    this._contentContainer.innerHTML = '';
    const content = renderFn(this);
    if (typeof content === 'string') {
      this._contentContainer.innerHTML = content;
    } else if (content instanceof Node) {
      this._contentContainer.appendChild(content);
    }
    this._overlay.style.display = 'block';
    this._modal.style.display = 'flex';
  }

  setContent(node) {
    this._contentContainer.innerHTML = '';
    if (typeof node === 'string') {
      this._contentContainer.innerHTML = node;
    } else if (node instanceof Node) {
      this._contentContainer.appendChild(node);
    }
  }

  hide() {
    this._overlay.style.display = 'none';
    this._modal.style.display = 'none';
    this._contentContainer.innerHTML = '';
  }
}

// ---------------------------------------------------------------------------
// class UI  (Main Controller)
// ---------------------------------------------------------------------------

class UI {
  constructor(game) {
    this.game = game;
    this.modal = new ModalManager();
    this.mapRenderer = new MapRenderer(document.getElementById('map-canvas'), game);
    this.playerPanel = new PlayerPanel(game);
    this.actionPanel = new ActionPanel(game, this);
    this.hexInfo = new HexInfo();
    this.gameLog = new GameLog();
    this.wiki = new WikiUI(game);

    // Wire up map callbacks
    this.mapRenderer.onMoveRequest = (q, r) => this._handleMove(q, r);
    this.mapRenderer.onHexSelect = (q, r) => this._handleHexSelect(q, r);

    // Wire up player panel callbacks
    this.playerPanel.onUnequip = (slot, itemId) => {
      const result = game.unequip ? game.unequip(slot, itemId) : null;
      if (result) this.onAction(result);
    };
    this.playerPanel.onItemAction = (itemId, action) => this._handleItemAction(itemId, action);

    this.setupTopBar();
    this.setupGlobalEvents();
  }

  // ---- Top bar ----

  setupTopBar() {
    this._bind('btn-wiki', () => {
      this.modal.showComponent('Encyclopedia', (modal) => this.wiki.render(modal));
    });
    this._bind('btn-settings', () => this._showSettingsModal());
    this._bind('btn-new-game', () => this._showNewGameModal());
    this._bind('btn-center-player', () => this.mapRenderer.centerOnPlayer());
    this._bind('btn-zoom-in', () => {
      this.mapRenderer.camera.zoom = clamp(this.mapRenderer.camera.zoom * 1.2, 0.2, 5);
      this.mapRenderer._scheduleRender();
    });
    this._bind('btn-zoom-out', () => {
      this.mapRenderer.camera.zoom = clamp(this.mapRenderer.camera.zoom / 1.2, 0.2, 5);
      this.mapRenderer._scheduleRender();
    });
  }

  setupGlobalEvents() {
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      switch (e.key.toLowerCase()) {
        case 'm': document.getElementById('btn-move')?.click(); break;
        case 's': document.getElementById('btn-search')?.click(); break;
        case 'g': document.getElementById('btn-gather')?.click(); break;
        case 'c': document.getElementById('btn-craft')?.click(); break;
        case 'a': document.getElementById('btn-attack')?.click(); break;
        case 'r': document.getElementById('btn-rest')?.click(); break;
        case 'e': document.getElementById('btn-end-phase')?.click(); break;
        case 'w': document.getElementById('btn-wiki')?.click(); break;
        case ' ':
          e.preventDefault();
          this.mapRenderer.centerOnPlayer();
          break;
      }
    });
  }

  _bind(id, handler) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', handler);
  }

  // ---- Update loop ----

  update() {
    const state = this.game.getGameState ? this.game.getGameState() : null;
    this.mapRenderer.render();
    if (state) {
      this.playerPanel.update(state);
      this.actionPanel.update(state);
      this.updateTurnInfo(state);
    }
    const hexContents = this.game.getCurrentHexContents ? this.game.getCurrentHexContents() : null;
    this.hexInfo.update(hexContents);
  }

  onAction(result) {
    if (!result) return;
    if (result.log) {
      const entries = Array.isArray(result.log) ? result.log : [result.log];
      entries.forEach(l => {
        if (typeof l === 'string') this.gameLog.addEntry(l, 'info');
        else this.gameLog.addEntry(l.text, l.type);
      });
    }
    this.update();
    if (result.combat) this.showCombatResult(result.combat);
    if (this.game.isGameOver && this.game.isGameOver()) this.showGameOver();
  }

  updateTurnInfo(state) {
    const turnEl = document.getElementById('turn-number');
    if (turnEl) turnEl.textContent = `Turn ${state.turnNumber || 1}`;
    const timeEl = document.getElementById('time-of-day');
    if (timeEl) {
      const phase = state.phase || 'day';
      timeEl.textContent = phase.charAt(0).toUpperCase() + phase.slice(1);
      timeEl.style.color = phase === 'night' ? '#6688cc' : '#ddcc44';
    }
    const dayEl = document.getElementById('day-count');
    if (dayEl) dayEl.textContent = `Day ${state.day || 1}`;
  }

  // ---- Movement ----

  _handleMove(q, r) {
    this.mapRenderer.setMoveMode(false);
    const result = this.game.move ? this.game.move(q, r) : null;
    if (result) this.onAction(result);
    this.mapRenderer.centerOnPlayer();
  }

  // ---- Hex selection ----

  _handleHexSelect(q, r) {
    const state = this.game.getGameState ? this.game.getGameState() : null;
    if (!state || !state.player) return;
    const pos = state.player.position;
    if (q === pos.q && r === pos.r) {
      // Current hex -- show detailed contents
      const contents = this.game.getCurrentHexContents ? this.game.getCurrentHexContents() : null;
      this.hexInfo.update(contents);
    } else {
      // Remote hex -- show basic info if visible
      const info = this.game.getHexInfo ? this.game.getHexInfo(q, r) : null;
      if (info) this.hexInfo.update(info.contents || info);
    }
  }

  // ---- Item actions ----

  _handleItemAction(itemId, action) {
    let result = null;
    switch (action) {
      case 'use':
        result = this.game.useItem ? this.game.useItem(itemId) : null;
        break;
      case 'equip':
        result = this.game.equip ? this.game.equip(itemId) : null;
        break;
      case 'drop':
        result = this.game.dropItem ? this.game.dropItem(itemId) : null;
        break;
      case 'examine':
        this._showItemDetail(itemId);
        return;
    }
    if (result) this.onAction(result);
  }

  _showItemDetail(itemId) {
    const item = this.game.getItemInfo ? this.game.getItemInfo(itemId) : null;
    if (!item) {
      this.modal.show('Item', '<p>No information available.</p>');
      return;
    }
    let html = `<h3 style="margin:0 0 8px">${item.name || item.id}</h3>`;
    if (item.description) html += `<p style="color:#ccc;font-size:13px;">${item.description}</p>`;
    html += '<table style="width:100%;font-size:12px;color:#aaa;margin-top:10px;">';
    if (item.weight !== undefined) html += `<tr><td>Weight</td><td>${item.weight}</td></tr>`;
    if (item.damage !== undefined) html += `<tr><td>Damage</td><td>${item.damage}</td></tr>`;
    if (item.armor !== undefined) html += `<tr><td>Armor</td><td>${item.armor}</td></tr>`;
    if (item.warmth !== undefined) html += `<tr><td>Warmth</td><td>${item.warmth}</td></tr>`;
    if (item.slot) html += `<tr><td>Equip slot</td><td>${item.slot}</td></tr>`;
    if (item.durability !== undefined) html += `<tr><td>Durability</td><td>${item.durability}/${item.maxDurability || item.durability}</td></tr>`;
    html += '</table>';
    this.modal.show(item.name || 'Item', html);
  }

  // ---- Crafting UI ----

  showCraftingUI(filterType) {
    this.modal.showComponent('Crafting', () => {
      const wrapper = el('div', 'crafting-wrapper');
      wrapper.style.cssText = 'max-height:60vh;overflow-y:auto;';

      let recipes;
      try {
        const state = this.game.getGameState();
        recipes = getAvailableRecipes(state.player.inventory, state.player.equipment);
      } catch (_) {
        recipes = [];
      }

      if (filterType) {
        recipes = recipes.filter(r => r.type === filterType);
      }

      if (recipes.length === 0) {
        wrapper.appendChild(el('p', null, 'No recipes available with current materials.'));
        return wrapper;
      }

      // Group by tier
      const tiers = {};
      for (const r of recipes) {
        const tier = r.tier || 0;
        if (!tiers[tier]) tiers[tier] = [];
        tiers[tier].push(r);
      }

      for (const [tier, tierRecipes] of Object.entries(tiers).sort((a, b) => a[0] - b[0])) {
        wrapper.appendChild(el('h4', null, `Tier ${tier}`));
        for (const recipe of tierRecipes) {
          const row = el('div', 'craft-recipe');
          row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px;border:1px solid #333;border-radius:4px;margin-bottom:6px;';
          const canCraft = recipe.craftable !== false;
          row.style.borderColor = canCraft ? '#338833' : '#333';
          row.style.opacity = canCraft ? '1' : '0.5';

          const info = el('div');
          info.innerHTML = `<strong style="color:#eee;">${recipe.name || recipe.result}</strong>
            <div style="font-size:11px;color:#999;">
              ${(recipe.ingredients || []).map(i => `${i.name || i.id || i} x${i.amount || 1}`).join(', ')}
              ${recipe.tools ? ' | Tools: ' + recipe.tools.join(', ') : ''}
            </div>`;
          row.appendChild(info);

          if (canCraft) {
            const craftBtn = el('button', 'craft-btn', 'Craft');
            craftBtn.style.cssText = 'padding:6px 16px;background:#226622;color:#eee;border:none;border-radius:4px;cursor:pointer;font-size:13px;';
            craftBtn.addEventListener('mouseenter', () => { craftBtn.style.backgroundColor = '#338833'; });
            craftBtn.addEventListener('mouseleave', () => { craftBtn.style.backgroundColor = '#226622'; });
            craftBtn.addEventListener('click', () => {
              const result = this.game.craft ? this.game.craft(recipe.id || recipe.result) : null;
              if (result) {
                this.onAction(result);
                this.modal.hide();
              }
            });
            row.appendChild(craftBtn);
          }

          wrapper.appendChild(row);
        }
      }
      return wrapper;
    });
  }

  // ---- Gather UI ----

  showGatherUI() {
    this.modal.showComponent('Gather Resources', () => {
      const wrapper = el('div', 'gather-wrapper');
      const contents = this.game.getCurrentHexContents ? this.game.getCurrentHexContents() : {};
      const materials = contents.materials || [];

      if (materials.length === 0) {
        wrapper.appendChild(el('p', null, 'Nothing to gather here.'));
        return wrapper;
      }

      for (const mat of materials) {
        const row = el('div', 'gather-item');
        row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px;border:1px solid #333;border-radius:4px;margin-bottom:6px;';

        const info = el('div');
        info.innerHTML = `<strong style="color:#eee;">${mat.name || mat.id}</strong>` +
          (mat.amount ? `<span style="color:#999;font-size:12px;"> (${mat.amount} available)</span>` : '') +
          (mat.weight ? `<div style="font-size:11px;color:#888;">Weight: ${mat.weight}</div>` : '');
        row.appendChild(info);

        const gatherBtn = el('button', 'gather-btn', 'Gather');
        gatherBtn.style.cssText = 'padding:6px 16px;background:#224466;color:#eee;border:none;border-radius:4px;cursor:pointer;font-size:13px;';
        gatherBtn.addEventListener('mouseenter', () => { gatherBtn.style.backgroundColor = '#336688'; });
        gatherBtn.addEventListener('mouseleave', () => { gatherBtn.style.backgroundColor = '#224466'; });
        gatherBtn.addEventListener('click', () => {
          const result = this.game.gather ? this.game.gather(mat.id) : null;
          if (result) {
            this.onAction(result);
            // Refresh the gather list
            if (result.success === false && result.reason === 'too_heavy') {
              this.gameLog.addEntry('Too heavy to carry!', 'warning');
            }
            this.modal.hide();
          }
        });
        row.appendChild(gatherBtn);
        wrapper.appendChild(row);
      }
      return wrapper;
    });
  }

  // ---- Attack UI ----

  showAttackUI() {
    this.modal.showComponent('Choose Target', () => {
      const wrapper = el('div', 'attack-wrapper');
      const contents = this.game.getCurrentHexContents ? this.game.getCurrentHexContents() : {};
      const animals = contents.animals || [];

      if (animals.length === 0) {
        wrapper.appendChild(el('p', null, 'No animals to attack.'));
        return wrapper;
      }

      for (const animal of animals) {
        const row = el('div', 'attack-target');
        row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px;border:1px solid #333;border-radius:4px;margin-bottom:6px;';

        const dangerColor = animal.aggressive ? '#cc3333' : (animal.dangerLevel > 5 ? '#cc8833' : '#44aa44');
        row.style.borderLeftColor = dangerColor;
        row.style.borderLeftWidth = '3px';

        const info = el('div');
        info.innerHTML = `<strong style="color:#eee;">${animal.name || animal.id}</strong>
          <div style="font-size:11px;color:#999;">
            ${animal.aggressive ? '<span style="color:#cc3333;">Aggressive</span>' : '<span style="color:#888;">Neutral</span>'}
            ${animal.attack !== undefined ? ` | ATK: ${animal.attack}` : ''}
            ${animal.size ? ` | Size: ${animal.size}` : ''}
          </div>`;
        row.appendChild(info);

        const attackBtn = el('button', 'attack-btn', 'Attack');
        attackBtn.style.cssText = 'padding:6px 16px;background:#662222;color:#eee;border:none;border-radius:4px;cursor:pointer;font-size:13px;';
        attackBtn.addEventListener('mouseenter', () => { attackBtn.style.backgroundColor = '#883333'; });
        attackBtn.addEventListener('mouseleave', () => { attackBtn.style.backgroundColor = '#662222'; });
        attackBtn.addEventListener('click', () => {
          const result = this.game.attack ? this.game.attack(animal.id) : null;
          if (result) {
            this.onAction(result);
            this.modal.hide();
          }
        });
        row.appendChild(attackBtn);
        wrapper.appendChild(row);
      }
      return wrapper;
    });
  }

  // ---- Combat result ----

  showCombatResult(combat) {
    let html = `<div style="text-align:center;padding:12px;">`;
    if (combat.victory) {
      html += `<h3 style="color:#44cc44;margin-bottom:8px;">Victory!</h3>`;
    } else if (combat.fled) {
      html += `<h3 style="color:#ddaa33;margin-bottom:8px;">Fled!</h3>`;
    } else {
      html += `<h3 style="color:#cc3333;margin-bottom:8px;">Defeated!</h3>`;
    }
    html += `<p style="color:#ccc;font-size:13px;">Target: ${combat.targetName || 'Unknown'}</p>`;
    if (combat.damageDealt !== undefined) html += `<p style="color:#aaa;font-size:12px;">Damage dealt: ${combat.damageDealt}</p>`;
    if (combat.damageTaken !== undefined) html += `<p style="color:#aaa;font-size:12px;">Damage taken: ${combat.damageTaken}</p>`;
    if (combat.drops && combat.drops.length) {
      html += `<p style="color:#aaa;font-size:12px;">Drops: ${combat.drops.map(d => d.name || d.id || d).join(', ')}</p>`;
    }
    html += '</div>';
    this.modal.show('Combat Result', html);
  }

  // ---- Game over ----

  showGameOver() {
    const state = this.game.getGameState ? this.game.getGameState() : {};
    let html = `<div style="text-align:center;padding:20px;">
      <h2 style="color:#cc3333;margin-bottom:12px;">Game Over</h2>
      <p style="color:#ccc;font-size:14px;">You survived ${state.day || 0} day(s).</p>
      <p style="color:#999;font-size:12px;">Turn ${state.turnNumber || 0}</p>`;
    if (state.causeOfDeath) {
      html += `<p style="color:#aa6666;font-size:13px;margin-top:8px;">Cause: ${state.causeOfDeath}</p>`;
    }
    html += `<button id="btn-restart" style="margin-top:16px;padding:10px 24px;background:#224466;color:#eee;border:none;border-radius:4px;cursor:pointer;font-size:14px;">New Game</button>`;
    html += '</div>';
    this.modal.show('Game Over', html);
    const restartBtn = document.getElementById('btn-restart');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        this.modal.hide();
        this._showNewGameModal();
      });
    }
  }

  // ---- Item context menu (public entry point) ----

  showItemContextMenu(itemId, event) {
    this.playerPanel._showItemContextMenu(itemId, event.clientX, event.clientY);
  }

  // ---- Settings modal ----

  _showSettingsModal() {
    this.modal.showComponent('Settings', () => {
      const wrapper = el('div', 'settings-wrapper');
      wrapper.style.cssText = 'min-width:300px;';

      // Sound toggle
      const soundRow = this._settingRow('Sound Effects', 'checkbox', 'setting-sound', true);
      wrapper.appendChild(soundRow);

      // Music toggle
      const musicRow = this._settingRow('Music', 'checkbox', 'setting-music', true);
      wrapper.appendChild(musicRow);

      // Animation speed
      const speedRow = el('div', 'setting-row');
      speedRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #222;';
      speedRow.appendChild(el('label', null, 'Animation Speed'));
      const select = document.createElement('select');
      select.style.cssText = 'padding:4px 8px;background:#111;color:#eee;border:1px solid #555;border-radius:4px;';
      for (const opt of ['Slow', 'Normal', 'Fast', 'Instant']) {
        const o = document.createElement('option');
        o.value = opt.toLowerCase();
        o.textContent = opt;
        if (opt === 'Normal') o.selected = true;
        select.appendChild(o);
      }
      speedRow.appendChild(select);
      wrapper.appendChild(speedRow);

      // Auto-center toggle
      const centerRow = this._settingRow('Auto-center on player', 'checkbox', 'setting-autocenter', true);
      wrapper.appendChild(centerRow);

      // Save button
      const saveBtn = el('button', null, 'Save');
      saveBtn.style.cssText = 'margin-top:16px;padding:8px 20px;background:#224466;color:#eee;border:none;border-radius:4px;cursor:pointer;font-size:13px;width:100%;';
      saveBtn.addEventListener('click', () => {
        this.gameLog.addEntry('Settings saved.', 'info');
        this.modal.hide();
      });
      wrapper.appendChild(saveBtn);

      return wrapper;
    });
  }

  _settingRow(label, type, id, defaultVal) {
    const row = el('div', 'setting-row');
    row.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #222;';
    row.appendChild(el('label', null, label));
    const input = document.createElement('input');
    input.type = type;
    input.id = id;
    if (type === 'checkbox') input.checked = !!defaultVal;
    else input.value = defaultVal || '';
    input.style.cssText = 'accent-color:#4488cc;';
    row.appendChild(input);
    return row;
  }

  // ---- New game modal ----

  _showNewGameModal() {
    this.modal.showComponent('New Game', () => {
      const wrapper = el('div', 'new-game-wrapper');
      wrapper.style.cssText = 'min-width:340px;';

      wrapper.appendChild(el('p', null, 'Start a new survival game. Your current progress will be lost.'));
      wrapper.appendChild(el('br'));

      // Seed input
      const seedRow = el('div', 'setting-row');
      seedRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #222;';
      seedRow.appendChild(el('label', null, 'World Seed'));
      const seedInput = document.createElement('input');
      seedInput.type = 'text';
      seedInput.placeholder = 'Random';
      seedInput.id = 'new-game-seed';
      seedInput.style.cssText = 'padding:4px 8px;background:#111;color:#eee;border:1px solid #555;border-radius:4px;width:140px;';
      seedRow.appendChild(seedInput);
      wrapper.appendChild(seedRow);

      // Difficulty
      const diffRow = el('div', 'setting-row');
      diffRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #222;';
      diffRow.appendChild(el('label', null, 'Difficulty'));
      const diffSelect = document.createElement('select');
      diffSelect.id = 'new-game-difficulty';
      diffSelect.style.cssText = 'padding:4px 8px;background:#111;color:#eee;border:1px solid #555;border-radius:4px;';
      for (const opt of ['Easy', 'Normal', 'Hard', 'Survival']) {
        const o = document.createElement('option');
        o.value = opt.toLowerCase();
        o.textContent = opt;
        if (opt === 'Normal') o.selected = true;
        diffSelect.appendChild(o);
      }
      diffRow.appendChild(diffSelect);
      wrapper.appendChild(diffRow);

      // World size
      const sizeRow = el('div', 'setting-row');
      sizeRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #222;';
      sizeRow.appendChild(el('label', null, 'World Size'));
      const sizeSelect = document.createElement('select');
      sizeSelect.id = 'new-game-size';
      sizeSelect.style.cssText = 'padding:4px 8px;background:#111;color:#eee;border:1px solid #555;border-radius:4px;';
      for (const opt of [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]) {
        const o = document.createElement('option');
        o.value = opt[0];
        o.textContent = opt[1];
        if (opt[0] === 'medium') o.selected = true;
        sizeSelect.appendChild(o);
      }
      sizeRow.appendChild(sizeSelect);
      wrapper.appendChild(sizeRow);

      // Start button
      const startBtn = el('button', null, 'Start Game');
      startBtn.style.cssText = 'margin-top:20px;padding:10px 24px;background:#226622;color:#eee;border:none;border-radius:4px;cursor:pointer;font-size:14px;width:100%;';
      startBtn.addEventListener('mouseenter', () => { startBtn.style.backgroundColor = '#338833'; });
      startBtn.addEventListener('mouseleave', () => { startBtn.style.backgroundColor = '#226622'; });
      startBtn.addEventListener('click', () => {
        const seed = seedInput.value.trim() || undefined;
        const difficulty = diffSelect.value;
        const worldSize = sizeSelect.value;
        if (this.game.newGame) {
          this.game.newGame({ seed, difficulty, worldSize });
        }
        this.gameLog.clear();
        this.gameLog.addEntry('A new world unfolds before you...', 'success');
        this.modal.hide();
        this.mapRenderer.centerOnPlayer();
        this.update();
      });
      wrapper.appendChild(startBtn);

      return wrapper;
    });
  }
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

export { UI, MapRenderer, PlayerPanel, ActionPanel, HexInfo, GameLog, WikiUI, ModalManager };
