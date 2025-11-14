// ============================================================================
// LAYOUT CONFIGURATION - Edit values here to adjust positioning on screen
// ============================================================================
//
// HOW TO USE:
// 1. Edit the values below
// 2. Save the file
// 3. Refresh your browser
//
// TIPS:
// - offsetY: positive = down, negative = up
// - offsetX: positive = right, negative = left
// - scale: 1.0 = normal, 1.5 = 150% bigger, 0.8 = 80% smaller
// ============================================================================

export const LayoutConfig = {

    // ============================================================================
    // CARD SLOTS - Size and appearance of empty card slots
    // ============================================================================
    cardSlots: {
        width: 56,          // Width of each card slot (pixels)
        height: 70,         // Height of each card slot (pixels)
        scale: 1.0,         // Overall size (1.0 = normal, 1.5 = 50% bigger)
    },

    // ============================================================================
    // ENEMY ROWS - Position enemy cards (top of screen)
    // ============================================================================
    enemy: {
        backRow: {
            scale: 1.0,         // Size (1.0 = normal)
            scaleX: .35,        // Width only (1.0 = normal, 1.5 = 50% wider)
            offsetX: 0,         // Move left(-) or right(+) in pixels
            offsetY: 1400,         // Move up(-) or down(+) in pixels
        },
        midRow: {
            scale: 1.0,
            scaleX: .35,
            offsetX: 0,
            offsetY: 1400,
        },
        frontRow: {
            scale: 1.0,
            scaleX: .35,
            offsetX: 0,
            offsetY: 1400,
        }
    },

    // ============================================================================
    // PLAYER ROWS - Position your cards (bottom of screen)
    // ============================================================================
    player: {
        frontRow: {
            scale: 1.0,         // Size (1.0 = normal)
            scaleX: .6,        // Width only (1.0 = normal, 1.5 = 50% wider)
            offsetX: 0,         // Move left(-) or right(+) in pixels
            offsetY: 800,         // Move up(-) or down(+) in pixels
        },
        midRow: {
            scale: 1.0,
            scaleX: .6,
            offsetX: 0,
            offsetY: 800,
        },
        backRow: {
            scale: 1.0,
            scaleX: .6,
            offsetX: 0,
            offsetY: 800,
        }
    },

    // ============================================================================
    // PLAYER HAND - Cards at the very bottom
    // ============================================================================
    playerHand: {
        scale: 1.0,         // Size of cards in hand
        offsetX: 0,         // Move left(-) or right(+)
        offsetY: 0,         // Move up(-) or down(+)
        marginTop: 16,      // Space above the hand area
        cardGap: 8,         // Space between cards in hand
    },

    // ============================================================================
    // BATTLEFIELD - The entire game board
    // ============================================================================
    battlefield: {
        scale: 1.0,         // Overall board size
        offsetX: 0,         // Move entire board left(-) or right(+)
        offsetY: 0,         // Move entire board up(-) or down(+)
    },

    // ============================================================================
    // UI PANELS - Side panels (usually don't need to adjust these)
    // ============================================================================
    battleSetupPanel: {
        width: 280,         // Width of left panel
        scale: 1.0,         // Size of left panel
    },

    battleLogContainer: {
        width: 280,         // Width of right panel
        scale: 1.0,         // Size of right panel
    },

    // ============================================================================
    // ADVANCED - Only change if you know what you're doing
    // ============================================================================
    battleRows: {
        gap: 8,             // Vertical space between rows
        groupGap: 16,       // Space between card groups in mid/front rows
    },

    // Internal 3D depth values (leave as-is for normal use)
    _advanced: {
        enemy: {
            backRow: { translateZ: 40 },
            midRow: { translateZ: 20 },
            frontRow: { translateZ: 0 }
        },
        player: {
            frontRow: { translateZ: 0, zIndex: 30 },
            midRow: { translateZ: 0, zIndex: 20 },
            backRow: { translateZ: 0, zIndex: 10 }
        },
        battlefield: {
            perspective: 1000
        }
    }
};

// ============================================================================
// QUICK ADJUSTMENTS - Uncomment and edit these for common changes
// ============================================================================

// Make all cards bigger
// LayoutConfig.cardSlots.scale = 1.2;

// Move player rows up closer to enemy
// LayoutConfig.player.frontRow.offsetY = -30;
// LayoutConfig.player.midRow.offsetY = -30;
// LayoutConfig.player.backRow.offsetY = -30;

// Make player hand cards bigger
// LayoutConfig.playerHand.scale = 1.3;

// Move entire battlefield down
// LayoutConfig.battlefield.offsetY = 50;

// Make enemy rows smaller (further away effect)
// LayoutConfig.enemy.backRow.scale = 0.9;
// LayoutConfig.enemy.midRow.scale = 0.95;
// LayoutConfig.enemy.frontRow.scale = 1.0;

// ============================================================================
// DO NOT EDIT BELOW THIS LINE (unless you're a developer)
// ============================================================================

export function applyLayoutConfig(config = LayoutConfig) {
    const root = document.documentElement;

    // Apply card slot settings
    root.style.setProperty('--card-slot-width', `${config.cardSlots.width}px`);
    root.style.setProperty('--card-slot-height', `${config.cardSlots.height}px`);
    root.style.setProperty('--card-slot-scale', config.cardSlots.scale);
    root.style.setProperty('--card-slot-gap', `${config.cardSlots.gap || 4}px`);
    root.style.setProperty('--card-slot-border-radius', `${config.cardSlots.borderRadius || 4}px`);
    root.style.setProperty('--card-slot-border-width', `${config.cardSlots.borderWidth || 2}px`);

    // Apply row spacing
    root.style.setProperty('--battle-row-gap', `${config.battleRows.gap}px`);
    root.style.setProperty('--battle-row-group-gap', `${config.battleRows.groupGap}px`);

    // Apply enemy row settings
    const enemyAdvanced = config._advanced?.enemy || {};
    root.style.setProperty('--enemy-back-translateZ', `${enemyAdvanced.backRow?.translateZ || 40}px`);
    root.style.setProperty('--enemy-back-scale', config.enemy.backRow.scale);
    root.style.setProperty('--enemy-back-scaleX', config.enemy.backRow.scaleX || 1.0);
    root.style.setProperty('--enemy-back-offsetX', `${config.enemy.backRow.offsetX}px`);
    root.style.setProperty('--enemy-back-offsetY', `${config.enemy.backRow.offsetY}px`);

    root.style.setProperty('--enemy-mid-translateZ', `${enemyAdvanced.midRow?.translateZ || 20}px`);
    root.style.setProperty('--enemy-mid-scale', config.enemy.midRow.scale);
    root.style.setProperty('--enemy-mid-scaleX', config.enemy.midRow.scaleX || 1.0);
    root.style.setProperty('--enemy-mid-offsetX', `${config.enemy.midRow.offsetX}px`);
    root.style.setProperty('--enemy-mid-offsetY', `${config.enemy.midRow.offsetY}px`);

    root.style.setProperty('--enemy-front-translateZ', `${enemyAdvanced.frontRow?.translateZ || 0}px`);
    root.style.setProperty('--enemy-front-scale', config.enemy.frontRow.scale);
    root.style.setProperty('--enemy-front-scaleX', config.enemy.frontRow.scaleX || 1.0);
    root.style.setProperty('--enemy-front-offsetX', `${config.enemy.frontRow.offsetX}px`);
    root.style.setProperty('--enemy-front-offsetY', `${config.enemy.frontRow.offsetY}px`);

    // Apply player row settings
    const playerAdvanced = config._advanced?.player || {};
    root.style.setProperty('--player-front-translateZ', `${playerAdvanced.frontRow?.translateZ || 0}px`);
    root.style.setProperty('--player-front-scale', config.player.frontRow.scale);
    root.style.setProperty('--player-front-scaleX', config.player.frontRow.scaleX || 1.0);
    root.style.setProperty('--player-front-offsetX', `${config.player.frontRow.offsetX}px`);
    root.style.setProperty('--player-front-offsetY', `${config.player.frontRow.offsetY}px`);
    root.style.setProperty('--player-front-zIndex', playerAdvanced.frontRow?.zIndex || 30);

    root.style.setProperty('--player-mid-translateZ', `${playerAdvanced.midRow?.translateZ || 0}px`);
    root.style.setProperty('--player-mid-scale', config.player.midRow.scale);
    root.style.setProperty('--player-mid-scaleX', config.player.midRow.scaleX || 1.0);
    root.style.setProperty('--player-mid-offsetX', `${config.player.midRow.offsetX}px`);
    root.style.setProperty('--player-mid-offsetY', `${config.player.midRow.offsetY}px`);
    root.style.setProperty('--player-mid-zIndex', playerAdvanced.midRow?.zIndex || 20);

    root.style.setProperty('--player-back-translateZ', `${playerAdvanced.backRow?.translateZ || 0}px`);
    root.style.setProperty('--player-back-scale', config.player.backRow.scale);
    root.style.setProperty('--player-back-scaleX', config.player.backRow.scaleX || 1.0);
    root.style.setProperty('--player-back-offsetX', `${config.player.backRow.offsetX}px`);
    root.style.setProperty('--player-back-offsetY', `${config.player.backRow.offsetY}px`);
    root.style.setProperty('--player-back-zIndex', playerAdvanced.backRow?.zIndex || 10);

    // Apply battlefield settings
    root.style.setProperty('--battlefield-perspective', `${config._advanced?.battlefield?.perspective || 1000}px`);
    root.style.setProperty('--battlefield-scale', config.battlefield.scale);
    root.style.setProperty('--battlefield-offsetX', `${config.battlefield.offsetX}px`);
    root.style.setProperty('--battlefield-offsetY', `${config.battlefield.offsetY}px`);

    // Apply player hand settings
    root.style.setProperty('--player-hand-margin-top', `${config.playerHand.marginTop}px`);
    root.style.setProperty('--player-hand-card-gap', `${config.playerHand.cardGap}px`);
    root.style.setProperty('--player-hand-scale', config.playerHand.scale);
    root.style.setProperty('--player-hand-offsetX', `${config.playerHand.offsetX}px`);
    root.style.setProperty('--player-hand-offsetY', `${config.playerHand.offsetY}px`);

    // Apply UI panel settings
    root.style.setProperty('--setup-panel-width', `${config.battleSetupPanel.width}px`);
    root.style.setProperty('--setup-panel-gap', `${config.battleSetupPanel.gap || 32}px`);
    root.style.setProperty('--setup-panel-scale', config.battleSetupPanel.scale);

    root.style.setProperty('--log-container-width', `${config.battleLogContainer.width}px`);
    root.style.setProperty('--log-container-gap', `${config.battleLogContainer.gap || 16}px`);
    root.style.setProperty('--log-container-scale', config.battleLogContainer.scale);

    console.log('✅ Layout configuration applied successfully');
}

export function updateLayout(updates) {
    const mergedConfig = deepMerge(LayoutConfig, updates);
    applyLayoutConfig(mergedConfig);
    return mergedConfig;
}

function deepMerge(target, source) {
    const result = { ...target };
    for (const key in source) {
        if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
            result[key] = deepMerge(target[key] || {}, source[key]);
        } else {
            result[key] = source[key];
        }
    }
    return result;
}

if (typeof window !== 'undefined') {
    window.updateLayout = updateLayout;
    window.LayoutConfig = LayoutConfig;
}
