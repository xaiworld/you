// Aftermath - Main Entry Point

let Game, UI;
let game = null;
let ui = null;
let loadError = null;

// Load modules with error handling
try {
    const engineMod = await import('./engine.js');
    Game = engineMod.Game;
    const uiMod = await import('./ui.js');
    UI = uiMod.UI;
    console.log('[Aftermath] All modules loaded successfully');
} catch (e) {
    loadError = e;
    console.error('[Aftermath] Failed to load modules:', e);
    document.body.innerHTML = `<div style="color:#e74c3c;padding:40px;font-family:monospace;">
        <h1>Aftermath - Load Error</h1>
        <p>Failed to load game modules:</p>
        <pre style="color:#ff6b6b;background:#1a1a1a;padding:16px;border-radius:4px;overflow:auto;">${e.message}\n${e.stack || ''}</pre>
        <p style="color:#888;">Make sure you're serving this from a web server (e.g., <code>npx serve</code> or <code>python3 -m http.server</code>)</p>
    </div>`;
}

if (!loadError) {
    initNewGameDialog();
    setupGlobalUI();
}

function initNewGameDialog() {
    const overlay = document.getElementById('new-game-overlay');
    const startBtn = document.getElementById('btn-start-game');
    const strengthSlider = document.getElementById('strength-select');
    const strengthValue = document.getElementById('strength-value');
    const newGameBtn = document.getElementById('btn-new-game');

    if (!startBtn) {
        console.error('[Aftermath] btn-start-game not found!');
        return;
    }

    // Slider value displays
    const sliders = [
        ['strength-select', 'strength-value'],
        ['animal-density', 'animal-density-value'],
        ['plant-density', 'plant-density-value'],
        ['aggression-ratio', 'aggression-ratio-value'],
    ];
    for (const [sliderId, displayId] of sliders) {
        const sl = document.getElementById(sliderId);
        const disp = document.getElementById(displayId);
        if (sl && disp) {
            sl.addEventListener('input', () => { disp.textContent = sl.value; });
        }
    }

    startBtn.addEventListener('click', () => {
        console.log('[Aftermath] Begin Survival clicked');
        try {
            const val = (id, fallback) => {
                const el = document.getElementById(id);
                return el ? el.value : fallback;
            };
            const config = {
                difficulty: parseInt(val('difficulty-select', '5')),
                mapSize: val('mapsize-select', 'medium'),
                startingStrength: parseInt(val('strength-select', '10')),
                seed: val('seed-input', '') || String(Date.now()),
                // World configuration
                animalVariety: val('animal-variety', 'medium'),
                plantVariety: val('plant-variety', 'medium'),
                animalDensity: parseInt(val('animal-density', '5')),
                plantDensity: parseInt(val('plant-density', '5')),
                materialAbundance: val('material-abundance', 'normal'),
                aggressionRatio: parseInt(val('aggression-ratio', '5')),
                waterFrequency: val('water-frequency', 'normal'),
                rareChance: val('rare-chance', 'normal'),
            };
            startGame(config);
            overlay.classList.add('hidden');
        } catch (e) {
            console.error('[Aftermath] Error starting game:', e);
            alert('Error starting game: ' + e.message);
        }
    });

    newGameBtn.addEventListener('click', () => {
        overlay.classList.remove('hidden');
    });
}

function startGame(config) {
    console.log('[Aftermath] Starting game with config:', config);

    // Clean up previous game
    if (ui) {
        ui.destroy?.();
    }

    game = new Game(config);
    game.init();
    console.log('[Aftermath] Game initialized');

    ui = new UI(game);
    console.log('[Aftermath] UI created');
    ui.update();
    console.log('[Aftermath] UI updated');

    // Log initial state
    ui.gameLog.addEntry('You awaken in an unfamiliar landscape. The world as you knew it is gone.', 'info');
    ui.gameLog.addEntry(`Difficulty: ${config.difficulty}/10 | Strength: ${config.startingStrength}/10`, 'info');

    const state = game.getGameState();
    const biome = state.currentBiome;
    if (biome && biome.biomeName) {
        ui.gameLog.addEntry(`You find yourself in ${biome.biomeName}.`, 'info');
    }
    ui.gameLog.addEntry(`Goal: Survive ${game.survivalGoalDays} days.`, 'warning');
    const goalEl = document.getElementById('goal-text');
    if (goalEl) goalEl.textContent = `Survive ${game.survivalGoalDays} days`;

    // Expose game globally for debugging
    window.__game = game;
    window.__ui = ui;
}

function setupGlobalUI() {
    // Handle canvas resize
    function resizeCanvas() {
        const canvas = document.getElementById('map-canvas');
        const container = document.getElementById('map-area');
        if (canvas && container) {
            canvas.width = container.clientWidth;
            canvas.height = container.clientHeight;
        }
        if (ui) {
            ui.mapRenderer.resize();
            ui.mapRenderer.render();
        }
    }

    window.addEventListener('resize', resizeCanvas);
    // Initial resize after a small delay to ensure layout is done
    setTimeout(resizeCanvas, 100);

    // Wiki button
    document.getElementById('btn-wiki')?.addEventListener('click', () => {
        if (ui) ui.wiki.show();
    });

    // Achievements button
    document.getElementById('btn-achievements')?.addEventListener('click', () => {
        if (ui && game) {
            const state = game.getGameState();
            const all = state.allAchievements || [];
            const categories = [...new Set(all.map(a => a.category))];
            let html = '<div style="max-height:60vh;overflow-y:auto;">';
            for (const cat of categories) {
                html += `<h3 style="color:#e74c3c;margin:12px 0 6px;text-transform:capitalize;font-size:13px;">${cat}</h3>`;
                const catAch = all.filter(a => a.category === cat);
                for (const a of catAch) {
                    const icon = a.unlocked ? '&#9733;' : '&#9734;';
                    const color = a.unlocked ? '#27ae60' : '#555';
                    const dayText = a.unlocked ? ` (Day ${a.day})` : '';
                    html += `<div style="padding:4px 8px;border-bottom:1px solid #222;color:${color};font-size:12px;">
                        <span style="font-size:14px;">${icon}</span> <b>${a.name}</b> - ${a.desc}${dayText}</div>`;
                }
            }
            html += '</div>';
            const unlocked = all.filter(a => a.unlocked).length;
            ui.modal.show(`Achievements (${unlocked}/${all.length})`, html);
        }
    });

    // Settings button
    document.getElementById('btn-settings')?.addEventListener('click', () => {
        if (ui) {
            ui.modal.show('Settings', `
                <div style="padding: 16px;">
                    <h3 style="color: #888; margin-bottom: 12px;">Game Settings</h3>
                    <div style="margin: 8px 0;">
                        <label style="color: #aaa;">Show Grid Lines</label>
                        <input type="checkbox" id="setting-grid" checked style="margin-left: 8px;">
                    </div>
                    <div style="margin-top: 20px; padding-top: 12px; border-top: 1px solid #333;">
                        <h4 style="color: #666; margin-bottom: 8px;">Controls</h4>
                        <p style="color: #888; font-size: 11px; line-height: 1.6;">
                            <b>Map:</b> Drag to pan, scroll to zoom<br>
                            <b>Move:</b> Click Move button, then click adjacent hex<br>
                            <b>Actions:</b> Use buttons on the right panel<br>
                            <b>Items:</b> Click items in inventory for options<br>
                            <b>Equip:</b> Click body slot to equip/unequip<br>
                            <b>Keyboard:</b> M=Move S=Search G=Gather C=Craft A=Attack R=Rest E=End Phase W=Wiki<br>
                        </p>
                    </div>
                </div>
            `);
        }
    });
}
