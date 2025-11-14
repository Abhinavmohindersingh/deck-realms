/**
 * Deck Realms - Unified Entry Point
 * Simple mode switcher with three integrated systems
 */

import { DeckManager } from "./modules/DeckManager.js";
import { DeckUI } from "./modules/DeckUI.js";
import { MarketUI } from "./modules/MarketUI.js";

// Game state
const GameState = {
  currentMode: 'manage',
  systems: {
    deckManager: null,
    deckUI: null,
    marketUI: null,
  },
};

// ========== INITIALIZATION ==========

function init() {
  console.log("🎮 Deck Realms - Unified App Initializing");

  setupModeSelector();
  initializeManageSystem();

  // Show manage system by default
  switchMode('manage');
}

// ========== MODE SELECTOR ==========

function setupModeSelector() {
  const modeButtons = document.querySelectorAll('.mode-btn');

  modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-mode');
      switchMode(mode);
    });
  });
}

function switchMode(mode) {
  console.log(`Switching to ${mode} mode`);

  // Update active button
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.getAttribute('data-mode') === mode) {
      btn.classList.add('active');
    }
  });

  // Hide all systems
  document.querySelectorAll('.game-system').forEach(system => {
    system.classList.remove('active');
  });

  // Show selected system
  const systemElement = document.getElementById(`${mode}System`);
  if (systemElement) {
    systemElement.classList.add('active');
  }

  // Initialize system if needed
  if (mode === 'manage' && !GameState.systems.deckManager) {
    initializeManageSystem();
  } else if (mode === 'explore' && !GameState.systems.mapInitialized) {
    initializeExploreSystem();
  } else if (mode === 'battle' && !GameState.systems.battleInitialized) {
    initializeBattleSystem();
  }

  GameState.currentMode = mode;
}

// ========== MANAGE SYSTEM (CMS) ==========

function initializeManageSystem() {
  console.log("📦 Initializing Manage System");

  try {
    // Initialize core systems
    GameState.systems.deckManager = new DeckManager();
    GameState.systems.deckUI = new DeckUI(GameState.systems.deckManager);
    GameState.systems.marketUI = new MarketUI(GameState.systems.deckManager);

    // Setup shop button
    const shopBtn = document.getElementById('shopBtn');
    if (shopBtn) {
      shopBtn.addEventListener('click', () => {
        const shopModal = document.getElementById('shopModal');
        if (shopModal) {
          shopModal.classList.remove('hidden');
        }
      });
    }

    // Setup close shop button
    const closeShopBtn = document.getElementById('closeShopBtn');
    if (closeShopBtn) {
      closeShopBtn.addEventListener('click', () => {
        const shopModal = document.getElementById('shopModal');
        if (shopModal) {
          shopModal.classList.add('hidden');
        }
      });
    }

    console.log("✅ Manage System Ready");
  } catch (error) {
    console.error("❌ Failed to initialize Manage System:", error);
  }
}

// ========== EXPLORE SYSTEM ==========

function initializeExploreSystem() {
  console.log("🗺️ Initializing Explore System");

  try {
    // Initialize map
    if (typeof google !== 'undefined' && google.maps) {
      console.log("Google Maps API loaded");
      // Map initialization would go here
    } else {
      console.log("Waiting for Google Maps API...");
    }

    // Setup AR controls
    const enableArBtn = document.getElementById('enableArBtn');
    if (enableArBtn) {
      enableArBtn.addEventListener('click', () => {
        console.log("AR Mode requested");
        alert("AR Mode requires camera permissions. This is a demo.");
      });
    }

    const testSpawnBtn = document.getElementById('testSpawnBtn');
    if (testSpawnBtn) {
      testSpawnBtn.addEventListener('click', () => {
        console.log("Test spawn card");
        alert("Test card spawned! (Demo)");
      });
    }

    // Setup view toggle
    const mapViewBtn = document.getElementById('mapViewBtn');
    const arViewBtn = document.getElementById('arViewBtn');
    const mapView = document.getElementById('mapView');
    const arView = document.getElementById('arView');

    if (mapViewBtn && arViewBtn) {
      mapViewBtn.addEventListener('click', () => {
        mapViewBtn.classList.add('active');
        arViewBtn.classList.remove('active');
        mapView?.classList.add('active');
        arView?.classList.remove('active');
      });

      arViewBtn.addEventListener('click', () => {
        arViewBtn.classList.add('active');
        mapViewBtn.classList.remove('active');
        arView?.classList.add('active');
        mapView?.classList.remove('active');
      });
    }

    GameState.systems.mapInitialized = true;
    console.log("✅ Explore System Ready");
  } catch (error) {
    console.error("❌ Failed to initialize Explore System:", error);
  }
}

// ========== BATTLE SYSTEM ==========

function initializeBattleSystem() {
  console.log("⚔️ Initializing Battle System");

  try {
    // Setup summon faction button
    const summonBtn = document.getElementById('summonFactionBtn');
    if (summonBtn) {
      summonBtn.addEventListener('click', () => {
        console.log("Summon faction requested");
        alert("Select a faction deck from Manage mode first!");
      });
    }

    // Setup start battle button
    const startBattleBtn = document.getElementById('startBattleBtn');
    if (startBattleBtn) {
      startBattleBtn.addEventListener('click', () => {
        console.log("Battle starting...");
        alert("Battle system demo - Full implementation coming soon!");
      });
    }

    GameState.systems.battleInitialized = true;
    console.log("✅ Battle System Ready");
  } catch (error) {
    console.error("❌ Failed to initialize Battle System:", error);
  }
}

// ========== START APPLICATION ==========

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Google Maps callback
window.initMap = function() {
  console.log("Google Maps initialized");
  if (GameState.currentMode === 'explore') {
    initializeExploreSystem();
  }
};
