/**
 * Deck Realms - Unified Entry Point
 * Handles splash screen, mode selection, and system initialization
 */

import { DeckManager } from "./modules/DeckManager.js";
import { DeckUI } from "./modules/DeckUI.js";
import { MarketUI } from "./modules/MarketUI.js";

// Game state
const GameState = {
  currentMode: null, // 'cms', 'battle', 'explore'
  systems: {
    deckManager: null,
    deckUI: null,
    marketUI: null,
    battleSystem: null,
    mapManager: null,
    arManager: null,
    cardGenerator: null,
  },
};

// ========== SPLASH SCREEN (Banner) ==========

function initializeSplashScreen() {
  console.log("🎮 Deck Realms - Splash Screen");

  const videoFrames = document.querySelectorAll(".video-glassmorphic-frame");
  const enterDeckRealmsBtn = document.getElementById("enterDeckRealmsBtn");
  const enterGameNowBtn = document.getElementById("enterGameNowBtn");
  const storyBtn = document.getElementById("storyBtn");
  const storyModal = document.getElementById("storyModal");
  const storyCloseBtn = document.querySelector(".story-close-btn");

  // Video frame interactions
  videoFrames.forEach((frame) => {
    const video = frame.querySelector(".featured-video");
    const closeBtn = frame.querySelector(".close-banner-btn");

    if (video) {
      frame.addEventListener("click", (e) => {
        if (e.target === closeBtn || closeBtn.contains(e.target)) {
          return;
        }

        if (
          !frame.classList.contains("generated") &&
          !frame.classList.contains("expanded")
        ) {
          videoFrames.forEach((f) => f.classList.remove("expanded"));
          frame.classList.add("expanded");
          video.muted = false;
          video.play().catch((err) => console.log("Video play error:", err));

          const faction = frame.getAttribute("data-faction");
          document.body.className = `faction-${faction.toLowerCase()}`;
        }
      });

      if (closeBtn) {
        closeBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          frame.classList.remove("expanded");
          video.pause();
          video.currentTime = 0;
          video.muted = true;
          document.body.className = "";
        });
      }

      frame.style.cursor = "pointer";
    }
  });

  // Story modal
  if (storyBtn && storyModal) {
    storyBtn.addEventListener("click", () => {
      storyModal.classList.remove("hidden");
    });
  }

  if (storyCloseBtn && storyModal) {
    storyCloseBtn.addEventListener("click", () => {
      storyModal.classList.add("hidden");
    });
  }

  if (storyModal) {
    storyModal.addEventListener("click", (e) => {
      if (e.target === storyModal) {
        storyModal.classList.add("hidden");
      }
    });
  }

  // Enter game buttons - show mode selector
  if (enterDeckRealmsBtn) {
    enterDeckRealmsBtn.addEventListener("click", showModeSelector);
  }
  if (enterGameNowBtn) {
    enterGameNowBtn.addEventListener("click", showModeSelector);
  }
}

// ========== MODE SELECTOR ==========

function showModeSelector() {
  // Hide splash screen
  const splashScreen =
    document.querySelector(".intro-screen") ||
    document.querySelector(".splash-container");
  if (splashScreen) {
    splashScreen.style.display = "none";
  }

  // Show or create mode selector
  let modeSelector = document.getElementById("modeSelector");

  if (!modeSelector) {
    modeSelector = document.createElement("div");
    modeSelector.id = "modeSelector";
    modeSelector.className = "mode-selector";
    modeSelector.innerHTML = `
            <div class="mode-selector-content">
                <h1 class="mode-selector-title">Choose Your Experience</h1>
                <p class="mode-selector-subtitle">Select a game mode to begin</p>
                
                <div class="mode-cards">
                    <div class="mode-card" data-mode="cms">
                        <div class="mode-icon">🎴</div>
                        <h3>Card Management</h3>
                        <p>Build decks, manage your collection, and trade cards</p>
                        <ul class="mode-features">
                            <li>✓ Deck Builder</li>
                            <li>✓ Card Shop</li>
                            <li>✓ Online Trading</li>
                            <li>✓ Pack Opening</li>
                        </ul>
                        <button class="mode-btn" data-mode="cms">Enter CMS</button>
                    </div>

                    <div class="mode-card" data-mode="battle">
                        <div class="mode-icon">⚔️</div>
                        <h3>Tactical Battle</h3>
                        <p>Strategic 3-row poker combat system</p>
                        <ul class="mode-features">
                            <li>✓ Tactical Grid Combat</li>
                            <li>✓ Poker Hand Mechanics</li>
                            <li>✓ AI Opponents</li>
                            <li>✓ 12-Round Battles</li>
                        </ul>
                        <button class="mode-btn" data-mode="battle">Enter Battle</button>
                    </div>

                    <div class="mode-card" data-mode="explore">
                        <div class="mode-icon">🗺️</div>
                        <h3>Explore Mode</h3>
                        <p>AR and location-based card collection</p>
                        <ul class="mode-features">
                            <li>✓ Google Maps Integration</li>
                            <li>✓ AR Camera View</li>
                            <li>✓ GPS Card Spawning</li>
                            <li>✓ Faction Spires</li>
                        </ul>
                        <button class="mode-btn" data-mode="explore">Enter Explore</button>
                    </div>
                </div>

                <div class="mode-back">
                    <button id="backToSplash" class="back-btn">← Back to Splash</button>
                </div>
            </div>
        `;
    document.body.appendChild(modeSelector);

    // Add mode selector styles
    if (!document.getElementById("modeSelectorStyles")) {
      const styles = document.createElement("style");
      styles.id = "modeSelectorStyles";
      styles.textContent = `
                .mode-selector {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 10000;
                    padding: 2rem;
                }

                .mode-selector-content {
                    max-width: 1200px;
                    width: 100%;
                }

                .mode-selector-title {
                    font-size: 3rem;
                    font-weight: 700;
                    text-align: center;
                    background: linear-gradient(135deg, #60a5fa, #a78bfa);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    margin-bottom: 0.5rem;
                }

                .mode-selector-subtitle {
                    text-align: center;
                    color: #94a3b8;
                    font-size: 1.2rem;
                    margin-bottom: 3rem;
                }

                .mode-cards {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
                    gap: 2rem;
                    margin-bottom: 2rem;
                }

                .mode-card {
                    background: rgba(30, 41, 59, 0.5);
                    border: 2px solid rgba(100, 116, 139, 0.3);
                    border-radius: 1rem;
                    padding: 2rem;
                    text-align: center;
                    transition: all 0.3s ease;
                    backdrop-filter: blur(10px);
                }

                .mode-card:hover {
                    transform: translateY(-8px);
                    border-color: #60a5fa;
                    box-shadow: 0 20px 40px rgba(96, 165, 250, 0.3);
                }

                .mode-icon {
                    font-size: 4rem;
                    margin-bottom: 1rem;
                }

                .mode-card h3 {
                    font-size: 1.8rem;
                    font-weight: 600;
                    color: #f1f5f9;
                    margin-bottom: 0.5rem;
                }

                .mode-card p {
                    color: #94a3b8;
                    margin-bottom: 1.5rem;
                    line-height: 1.6;
                }

                .mode-features {
                    list-style: none;
                    padding: 0;
                    margin: 1.5rem 0;
                    text-align: left;
                }

                .mode-features li {
                    color: #cbd5e1;
                    padding: 0.5rem 0;
                    font-size: 0.95rem;
                }

                .mode-btn {
                    width: 100%;
                    padding: 1rem 2rem;
                    font-size: 1.1rem;
                    font-weight: 600;
                    background: linear-gradient(135deg, #3b82f6, #8b5cf6);
                    color: white;
                    border: none;
                    border-radius: 0.5rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .mode-btn:hover {
                    transform: scale(1.05);
                    box-shadow: 0 8px 20px rgba(59, 130, 246, 0.4);
                }

                .mode-back {
                    text-align: center;
                    margin-top: 2rem;
                }

                .back-btn {
                    padding: 0.75rem 2rem;
                    font-size: 1rem;
                    background: rgba(51, 65, 85, 0.5);
                    color: #94a3b8;
                    border: 1px solid rgba(100, 116, 139, 0.3);
                    border-radius: 0.5rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .back-btn:hover {
                    background: rgba(71, 85, 105, 0.5);
                    color: #f1f5f9;
                }
            `;
      document.head.appendChild(styles);
    }
  }

  modeSelector.style.display = "flex";

  // Bind mode selection buttons
  const modeButtons = modeSelector.querySelectorAll(".mode-btn");
  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.mode;
      selectMode(mode);
    });
  });

  // Back button
  const backBtn = document.getElementById("backToSplash");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      modeSelector.style.display = "none";
      if (splashScreen) {
        splashScreen.style.display = "flex";
      }
    });
  }
}

// ========== MODE INITIALIZATION ==========

async function selectMode(mode) {
  console.log(`🎮 Loading ${mode.toUpperCase()} mode...`);

  // Hide mode selector
  const modeSelector = document.getElementById("modeSelector");
  if (modeSelector) {
    modeSelector.style.display = "none";
  }

  GameState.currentMode = mode;

  switch (mode) {
    case "cms":
      await initializeCMS();
      break;
    case "battle":
      await initializeBattle();
      break;
    case "explore":
      await initializeExplore();
      break;
    default:
      console.error("Unknown mode:", mode);
  }
}

// ========== CMS INITIALIZATION ==========

async function initializeCMS() {
  console.log("🎴 Initializing Card Management System...");

  // Initialize core systems
  GameState.systems.deckManager = new DeckManager();
  GameState.systems.deckUI = new DeckUI(GameState.systems.deckManager, {
    enableBattle: false, // CMS mode doesn't need battle
    enablePackOpening: true,
    enableCoinFlip: false,
    enableMap: false,
    enableAR: false,
  });
  GameState.systems.marketUI = new MarketUI(GameState.systems.deckManager);

  // Expose to window for debugging
  window.deckManager = GameState.systems.deckManager;
  window.deckUI = GameState.systems.deckUI;
  window.marketUI = GameState.systems.marketUI;

  // Show game interface
  const gameInterface = document.getElementById("gameInterface");
  if (gameInterface) {
    gameInterface.classList.remove("hidden");
    gameInterface.style.display = "block";
  }

  // Initialize deck management UI
  GameState.systems.deckUI.switchToSystem("manage");
  GameState.systems.deckUI.selectFaction("HEARTS");

  // Initialize market UI
  await GameState.systems.marketUI.initialize();
  const marketWindow = document.getElementById("marketWindow");
  if (marketWindow) {
    marketWindow.innerHTML = GameState.systems.marketUI.render();
    GameState.systems.marketUI.attachEventListeners();
    if (
      GameState.systems.marketUI.isInitialized &&
      GameState.systems.marketUI.currentView === "browse"
    ) {
      GameState.systems.marketUI.loadBrowseView();
    }
  }

  console.log("✅ Card Management System ready");
}

// ========== BATTLE INITIALIZATION ==========

async function initializeBattle() {
  console.log("⚔️ Initializing Battle System...");

  try {
    // Dynamically import battle modules
    const { BattleSystem } = await import("./modules/BattleSystem.js");

    GameState.systems.deckManager = new DeckManager();
    GameState.systems.battleSystem = new BattleSystem(
      "poker",
      GameState.systems.deckManager
    );

    // Initialize battle UI
    GameState.systems.deckUI = new DeckUI(GameState.systems.deckManager, {
      enableBattle: true,
      enablePackOpening: false,
      enableCoinFlip: true,
      enableMap: false,
      enableAR: false,
    });

    // Expose to window
    window.deckManager = GameState.systems.deckManager;
    window.battleSystem = GameState.systems.battleSystem;
    window.deckUI = GameState.systems.deckUI;

    // Show game interface
    const gameInterface = document.getElementById("gameInterface");
    if (gameInterface) {
      gameInterface.classList.remove("hidden");
      gameInterface.style.display = "block";
    }

    // Switch to battle system
    GameState.systems.deckUI.switchToSystem("battle");

    console.log("✅ Battle System ready");
  } catch (error) {
    console.error("❌ Error loading Battle System:", error);
    alert("Failed to load Battle System. Please check console.");
  }
}

// ========== EXPLORE INITIALIZATION ==========

async function initializeExplore() {
  console.log("🗺️ Initializing Explore Mode...");

  try {
    // Dynamically import explore modules
    const { MapManager } = await import("./modules/MapManager.js");
    const { ARManager } = await import("./modules/ARManager.js");
    const { CardGenerator } = await import("./modules/CardGenerator.js");

    GameState.systems.cardGenerator = new CardGenerator();
    GameState.systems.mapManager = new MapManager(
      GameState.systems.cardGenerator
    );
    GameState.systems.arManager = new ARManager(GameState.systems.mapManager);

    // Expose to window
    window.mapManager = GameState.systems.mapManager;
    window.arManager = GameState.systems.arManager;
    window.cardGenerator = GameState.systems.cardGenerator;

    // Initialize map if Google Maps is ready
    if (window.google && window.google.maps) {
      GameState.systems.mapManager.initializeMap();
    } else {
      console.log("⏳ Waiting for Google Maps API...");
      window.initMap = function () {
        console.log("✅ Google Maps API loaded");
        GameState.systems.mapManager.initializeMap();
      };
    }

    // Show explore interface
    const exploreInterface =
      document.getElementById("exploreInterface") ||
      document.getElementById("gameInterface");
    if (exploreInterface) {
      exploreInterface.classList.remove("hidden");
      exploreInterface.style.display = "block";
    }

    // Check card count
    const cardCount = await GameState.systems.cardGenerator.getCardCount();
    console.log(`📊 Total cards in database: ${cardCount}`);

    if (cardCount === 0) {
      console.log("🎴 No cards found. Auto-generating 10,000 cards...");
      try {
        await GameState.systems.cardGenerator.generateAndSaveCards(
          10000,
          40.7128,
          -74.006,
          50
        );
        console.log("✅ Card generation complete!");
      } catch (error) {
        console.error("❌ Error generating cards:", error);
      }
    }

    console.log("✅ Explore Mode ready");
  } catch (error) {
    console.error("❌ Error loading Explore Mode:", error);
    alert("Failed to load Explore Mode. Please check console.");
  }
}

// ========== INITIALIZATION ==========

document.addEventListener("DOMContentLoaded", () => {
  console.log("🎮 Deck Realms - Unified Entry Point");

  // Check if we should skip splash screen (for testing)
  const urlParams = new URLSearchParams(window.location.search);
  const skipSplash = urlParams.get("mode");

  if (skipSplash) {
    // Direct mode loading for testing: ?mode=cms or ?mode=battle or ?mode=explore
    selectMode(skipSplash);
  } else {
    // Normal flow: show splash screen
    initializeSplashScreen();
  }

  console.log("✅ Initialization complete");
});

// Expose game state for debugging
window.GameState = GameState;
