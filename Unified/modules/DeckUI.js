import { GAME_CONFIG, FACTION_NAMES } from "./gameConstants.js";

/**
 * Unified DeckUI - Complete UI controller for Deck Realms
 * Combines deck management (CMS), battle system (Banner/Explore), and optional features
 *
 * Features:
 * - Deck management with multi-card selection
 * - Pack opening with animation support
 * - Battle system with drag & drop
 * - Coin flip for turn order
 * - Optional AR/Map integration (lazy loaded)
 */
export class DeckUI {
  constructor(deckManager, options = {}) {
    this.deckManager = deckManager;
    this.currentFaction = null;
    this.selectedCards = new Set();
    this.isSelectionMode = false;
    this.selectedCard = null;

    // Optional dependencies (lazy loaded)
    this.battleSystem = null;
    this.coinFlip = null;
    this.packOpening = null;
    this.mapManager = null;
    this.arManager = null;

    // Feature flags
    this.features = {
      battle: options.enableBattle !== false, // Default: true
      packOpening: options.enablePackOpening !== false, // Default: true
      coinFlip: options.enableCoinFlip !== false, // Default: true
      map: options.enableMap === true, // Default: false
      ar: options.enableAR === true, // Default: false
    };

    // Battle state
    this.battleState = {
      phase: "setup",
      currentRound: 0,
      playerScore: 0,
      enemyScore: 0,
      playerHand: [],
      enemyHand: [],
      selectedFaction: null,
      turnOrder: null,
      playerTurn: false,
    };

    this.initializeElements();
    this.bindEvents();
    this.loadOptionalModules();
    this.updateAllFactionCounters();
    this.updatePlayerProfile();
  }

  // ========== INITIALIZATION ==========

  async loadOptionalModules() {
    // Load BattleSystem if enabled
    if (this.features.battle) {
      try {
        const { BattleSystem } = await import("./BattleSystem.js");
        this.battleSystem = new BattleSystem("poker", this.deckManager);
        console.log("✅ BattleSystem loaded");
      } catch (e) {
        console.warn("⚠️ BattleSystem not available:", e.message);
        this.features.battle = false;
      }
    }

    // Load CoinFlip if enabled
    if (this.features.coinFlip) {
      try {
        const { CoinFlip } = await import("./CoinFlip.js");
        this.coinFlip = new CoinFlip();
        console.log("✅ CoinFlip loaded");
      } catch (e) {
        console.warn("⚠️ CoinFlip not available:", e.message);
        this.features.coinFlip = false;
      }
    }

    // Load PackOpening if enabled
    if (this.features.packOpening) {
      try {
        const { PackOpening } = await import("./PackOpening.js");
        this.packOpening = new PackOpening(this.deckManager);
        console.log("✅ PackOpening loaded");
      } catch (e) {
        console.warn("⚠️ PackOpening not available:", e.message);
        this.features.packOpening = false;
      }
    }

    // Load MapManager if enabled (lazy - only on explore system)
    if (this.features.map) {
      // Will be loaded when switching to explore system
      console.log("🗺️ MapManager will load on demand");
    }
  }

  initializeElements() {
    // Main navigation
    this.gameInterface = document.getElementById("gameInterface");
    this.systemTabs = document.querySelectorAll(".system-tab");
    this.gameSystems = document.querySelectorAll(".game-system");

    // Battle system elements
    this.battleFactionSelect = document.getElementById("battleFactionSelect");
    this.playerDeckCount = document.getElementById("playerDeckCount");
    this.startBattleBtn = document.getElementById("startBattleBtn");
    this.battleStatusBar = document.getElementById("battleStatusBar");
    this.currentRound = document.getElementById("currentRound");
    this.battleScore = document.getElementById("battleScore");
    this.battlePhase = document.getElementById("battlePhase");
    this.playerHand = document.getElementById("handCards");
    this.battleLogContent = document.getElementById("battleLogContent");
    this.dealCardsBtn = document.getElementById("dealCardsBtn");
    this.endRoundBtn = document.getElementById("endRoundBtn");
    this.nextRoundBtn = document.getElementById("nextRoundBtn");

    // Management system elements
    this.factionSelect = document.getElementById("factionSelect");
    this.currentFactionTitle = document.getElementById("currentFactionTitle");
    this.deckCount = document.getElementById("deckCount");
    this.currentDeck = document.getElementById("currentDeck");
    this.cardCollection = document.getElementById("cardCollection");
    this.generateCardsBtn = document.getElementById("generateCardsBtn");
    this.addAllCardsBtn = document.getElementById("addAllCardsBtn");
    this.sortFilter = document.getElementById("sortFilter");
    this.selectedCardStats = document.getElementById("selectedCardStats");
    this.cardActions = document.getElementById("cardActions");
    this.moveToDeckBtn = document.getElementById("moveToDeckBtn");
    this.moveToCollectionBtn = document.getElementById("moveToCollectionBtn");
    this.promoteCardBtn = document.getElementById("promoteCardBtn");

    // Shop elements
    this.shopBtn = document.getElementById("shopBtn");
    this.shopModal = document.getElementById("shopModal");
    this.closeShopBtn = document.getElementById("closeShopBtn");
    this.buyPackBtn = document.getElementById("buyPackBtn");
    this.consoleBuyPackBtn = document.getElementById("consoleBuyPackBtn");
    this.consoleBuySingleBtn = document.getElementById("consoleBuySingleBtn");
    this.consoleBuy5Btn = document.getElementById("consoleBuy5Btn");
    this.consoleBuy10Btn = document.getElementById("consoleBuy10Btn");

    // Pack opening modal
    this.packOpeningModal = document.getElementById("packOpeningModal");
    this.cardPack = document.getElementById("cardPack");
    this.cardRevealGrid = document.getElementById("cardRevealGrid");
    this.packDoneBtn = document.getElementById("packDoneBtn");

    // Faction counters
    this.factionCounters = {
      HEARTS: document.getElementById("heartsQuickCount"),
      DIAMONDS: document.getElementById("diamondsQuickCount"),
      CLUBS: document.getElementById("clubsQuickCount"),
      SPADES: document.getElementById("spadesQuickCount"),
    };

    // Ante selector
    this.anteValue = document.getElementById("anteValue");
    this.anteUp = document.getElementById("anteUp");
    this.anteDown = document.getElementById("anteDown");

    // Reset button
    this.resetDataBtn = document.getElementById("resetDataBtn");
  }

  bindEvents() {
    // System tabs
    this.systemTabs?.forEach((tab) => {
      tab.addEventListener("click", (e) => {
        const system = e.currentTarget.dataset.system;
        this.switchToSystem(system);
      });
    });

    // Quick action buttons
    document.querySelectorAll(".quick-action-btn")?.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const system = e.currentTarget.dataset.system;
        this.switchToSystem(system);
      });
    });

    // Battle system events
    if (this.features.battle) {
      this.battleFactionSelect?.addEventListener("change", () =>
        this.updateBattleFactionInfo()
      );
      this.startBattleBtn?.addEventListener("click", () => this.startBattle());
      this.dealCardsBtn?.addEventListener("click", () => this.dealCards());
      this.endRoundBtn?.addEventListener("click", () => this.endRound());
      this.nextRoundBtn?.addEventListener("click", () => this.nextRound());
    }

    // Management system events
    this.factionSelect?.addEventListener("change", () =>
      this.selectFaction(this.factionSelect.value)
    );
    this.generateCardsBtn?.addEventListener("click", () =>
      this.generateCards()
    );
    this.addAllCardsBtn?.addEventListener("click", () =>
      this.toggleSelectAllCards()
    );
    this.sortFilter?.addEventListener("change", () =>
      this.updateCollectionDisplay()
    );
    this.moveToDeckBtn?.addEventListener("click", () =>
      this.moveSelectedCardToDeck()
    );
    this.moveToCollectionBtn?.addEventListener("click", () =>
      this.moveSelectedCardToCollection()
    );
    this.promoteCardBtn?.addEventListener("click", () =>
      this.promoteSelectedCard()
    );

    // Ante selector events
    this.anteUp?.addEventListener("click", () => this.adjustAnte(100));
    this.anteDown?.addEventListener("click", () => this.adjustAnte(-100));

    // Shop events
    this.shopBtn?.addEventListener("click", () => this.showShop());
    this.closeShopBtn?.addEventListener("click", () => this.hideShop());
    this.buyPackBtn?.addEventListener("click", () => this.buyPack());
    this.consoleBuyPackBtn?.addEventListener("click", () => this.buyPack());
    this.consoleBuySingleBtn?.addEventListener("click", () => this.buyCards(1));
    this.consoleBuy5Btn?.addEventListener("click", () => this.buyCards(5));
    this.consoleBuy10Btn?.addEventListener("click", () => this.buyCards(10));

    // Reset button
    this.resetDataBtn?.addEventListener("click", () => this.confirmReset());

    // Initialize with Hearts faction
    this.selectFaction("HEARTS");
    this.updateOverallBattleAnte();
  }

  // ========== SYSTEM SWITCHING ==========

  enterGame() {
    this.gameInterface?.classList.remove("hidden");
    this.switchToSystem("command");
  }

  switchToSystem(systemName) {
    // Update tabs
    this.systemTabs?.forEach((tab) => {
      tab.classList.remove("active");
      if (tab.dataset.system === systemName) {
        tab.classList.add("active");
      }
    });

    // Update systems
    this.gameSystems?.forEach((system) => {
      system.classList.remove("active");
      if (system.id === `${systemName}System`) {
        system.classList.add("active");
      }
    });

    // Handle faction background videos
    const factionVideos = {
      HEARTS: document.getElementById("heartsBackgroundVideo"),
      DIAMONDS: document.getElementById("diamondsBackgroundVideo"),
      CLUBS: document.getElementById("clubsBackgroundVideo"),
      SPADES: document.getElementById("spadesBackgroundVideo"),
    };

    if (systemName === "manage" && this.currentFaction) {
      const currentVideo = factionVideos[this.currentFaction];
      if (currentVideo) {
        currentVideo.classList.remove("hidden");
        currentVideo.classList.add("active");
        currentVideo
          .play()
          .catch((err) => console.log("Video autoplay prevented"));
      }
    } else {
      Object.values(factionVideos).forEach((video) => {
        if (video) {
          video.classList.remove("active");
          video.classList.add("hidden");
        }
      });
    }

    // Update quick stats when returning to command
    if (systemName === "command") {
      this.updateQuickStats();
    }

    // Initialize explore map if needed
    if (systemName === "explore" && this.features.map) {
      this.initializeExploreMap();
    }
  }

  async initializeExploreMap() {
    if (!window.google || !window.google.maps) {
      console.log("⏳ Waiting for Google Maps to load...");
      const checkInterval = setInterval(() => {
        if (window.google && window.google.maps) {
          clearInterval(checkInterval);
          this.createMapManager();
        }
      }, 100);
      return;
    }

    this.createMapManager();
  }

  async createMapManager() {
    if (!this.mapManager) {
      try {
        const { MapManager } = await import("./MapManager.js");
        this.mapManager = new MapManager();
        this.mapManager.initializeMap();
        console.log("🗺️ Map Manager initialized");

        if (this.features.ar && !this.arManager) {
          const { ARManager } = await import("./ARManager.js");
          this.arManager = new ARManager(this.mapManager);
          console.log("📱 AR Manager initialized");
        }
      } catch (e) {
        console.warn("⚠️ Map/AR features not available:", e.message);
        this.features.map = false;
        this.features.ar = false;
      }
    }
  }

  // ========== DECK MANAGEMENT ==========

  selectFaction(faction) {
    this.currentFaction = faction;
    if (!faction) return;

    const factionInfo = GAME_CONFIG.FACTIONS[faction];

    // Update faction display
    if (this.currentFactionTitle) {
      this.currentFactionTitle.innerHTML = `
                <span class="panel-icon">${factionInfo.symbol}</span>
                <h3>${factionInfo.name} Deck</h3>
            `;
    }

    // Update Battle Console faction indicator (if exists)
    const currentFactionIndicator = document.getElementById(
      "currentFactionIndicator"
    );
    if (currentFactionIndicator) {
      currentFactionIndicator.textContent = faction;
    }

    // Apply faction data attribute for CSS theming
    const manageInterface = document.querySelector(".manage-interface");
    if (manageInterface) {
      manageInterface.setAttribute("data-faction", faction);
    }

    // Toggle faction background videos
    const factionVideos = {
      HEARTS: document.getElementById("heartsBackgroundVideo"),
      DIAMONDS: document.getElementById("diamondsBackgroundVideo"),
      CLUBS: document.getElementById("clubsBackgroundVideo"),
      SPADES: document.getElementById("spadesBackgroundVideo"),
    };

    const detailsPanel = document.getElementById("detailsPanel");
    const idleVideos = {
      HEARTS: detailsPanel?.querySelector(".hearts-idle"),
      DIAMONDS: detailsPanel?.querySelector(".diamonds-idle"),
      CLUBS: detailsPanel?.querySelector(".clubs-idle"),
      SPADES: detailsPanel?.querySelector(".spades-idle"),
    };

    // Hide all videos first
    Object.values(factionVideos).forEach((video) => {
      if (video) {
        video.classList.remove("active");
        video.classList.add("hidden");
      }
    });

    Object.values(idleVideos).forEach((video) => {
      if (video) {
        video.classList.remove("active");
        video.classList.add("hidden");
      }
    });

    // Show videos for selected faction
    const bgVideo = factionVideos[faction];
    const idleVideo = idleVideos[faction];

    if (bgVideo) {
      bgVideo.classList.remove("hidden");
      bgVideo.classList.add("active");
      bgVideo.play().catch((err) => console.log("Video autoplay prevented"));
    }

    if (idleVideo) {
      idleVideo.classList.remove("hidden");
      idleVideo.classList.add("active");
      idleVideo.play().catch((err) => console.log("Video autoplay prevented"));
    }

    this.updateDeckDisplay();
    this.updateCollectionDisplay();
    this.updateGenerateButton();
    this.updateAnteDisplay();
    this.clearCardSelection();
  }

  updateDeckDisplay() {
    if (!this.currentFaction || !this.currentDeck) return;

    const deckStructure = this.deckManager.getDeckStructure(
      this.currentFaction
    );
    const deckStats = this.deckManager.getDeckStats(this.currentFaction);
    const ranks = Object.keys(GAME_CONFIG.RANKS);

    // Update deck count
    if (this.deckCount) {
      this.deckCount.textContent = `${deckStats.totalCards}/52`;
    }

    // Update completion bar
    const completionFill = document.getElementById("completionFill");
    if (completionFill) {
      const percentage = (deckStats.totalCards / 52) * 100;
      completionFill.style.width = `${percentage}%`;
    }

    // Clear and populate deck grid
    this.currentDeck.innerHTML = "";

    if (deckStats.totalCards === 0) {
      this.currentDeck.innerHTML = `
                <div class="empty-deck">
                    <div class="empty-icon">🎴</div>
                    <h4>Empty Deck</h4>
                    <p>Add cards from your collection to build this deck</p>
                </div>
            `;
      return;
    }

    // Display cards in rank rows with council columns
    ranks.forEach((rank) => {
      const rankGroup = document.createElement("div");
      rankGroup.className = "rank-row";

      const rankLabel = document.createElement("div");
      rankLabel.className = "rank-label";
      rankLabel.textContent = rank;
      rankGroup.appendChild(rankLabel);

      const councilSlots = document.createElement("div");
      councilSlots.className = "council-slots";

      Object.keys(GAME_CONFIG.COUNCILS).forEach((council) => {
        const card = deckStructure[rank][council];
        if (card) {
          const cardElement = this.createCardElement(
            card.getDisplayInfo(),
            "deck"
          );
          councilSlots.appendChild(cardElement);
        } else {
          const emptySlot = this.createEmptySlot(rank, council);
          councilSlots.appendChild(emptySlot);
        }
      });

      rankGroup.appendChild(councilSlots);
      this.currentDeck.appendChild(rankGroup);
    });
  }

  updateCollectionDisplay() {
    if (!this.currentFaction || !this.cardCollection) return;

    const collection = this.deckManager.getCollection(this.currentFaction);
    const sortedCollection = this.sortCollection(collection);

    this.cardCollection.innerHTML = "";

    if (sortedCollection.length === 0) {
      this.cardCollection.innerHTML = `
                <div class="empty-collection">
                    <div class="empty-icon">📦</div>
                    <h4>No Cards in Collection</h4>
                    <p>Generate cards or buy packs to start building your collection</p>
                </div>
            `;
      return;
    }

    sortedCollection.forEach((card) => {
      const cardElement = this.createCardElement(card, "collection");
      this.cardCollection.appendChild(cardElement);
    });
  }

  createCardElement(card, location) {
    const cardEl = document.createElement("div");
    const isSelected = this.selectedCards.has(card.id);
    cardEl.className = `card-item ${this.currentFaction.toLowerCase()} ${location} ${isSelected ? "card-selected" : ""}`;
    cardEl.dataset.cardId = card.id;

    const faction = GAME_CONFIG.FACTIONS[this.currentFaction];

    cardEl.innerHTML = `
            ${location === "collection" ? `<div class="card-checkbox ${isSelected ? "checked" : ""}"><span class="checkbox-icon">${isSelected ? "✓" : ""}</span></div>` : ""}
            <div class="card-header">
                <span class="card-rank">${card.rank}</span>
                <span class="card-suit" style="color: ${faction.color}">${faction.symbol}</span>
            </div>
            <div class="card-body">
                <div class="card-council">${card.council}</div>
                <div class="card-promotion">${card.promotionLevel}</div>
                <div class="card-stars">${"⭐".repeat(card.stars || 0)}</div>
            </div>
        `;

    cardEl.addEventListener("click", (e) => {
      if (location === "collection") {
        const clickedCheckbox = e.target.closest(".card-checkbox");
        if (clickedCheckbox || this.isSelectionMode) {
          e.stopPropagation();
          this.toggleCardSelection(card.id);
        } else {
          this.selectCard(card);
        }
      } else {
        this.selectCard(card);
      }
    });

    return cardEl;
  }

  createEmptySlot(rank, council) {
    const slotEl = document.createElement("div");
    slotEl.className = `card-item empty-slot ${this.currentFaction.toLowerCase()}`;

    const faction = GAME_CONFIG.FACTIONS[this.currentFaction];

    slotEl.innerHTML = `
            <div class="card-header">
                <span class="card-rank">${rank}</span>
                <span class="card-suit" style="color: ${faction.color}">${faction.symbol}</span>
            </div>
            <div class="card-body">
                <div class="card-council">${council}</div>
                <div class="empty-label">Empty</div>
            </div>
        `;

    return slotEl;
  }

  // ========== CARD SELECTION ==========

  toggleCardSelection(cardId) {
    const isSelected = this.selectedCards.has(cardId);

    if (isSelected) {
      this.selectedCards.delete(cardId);
    } else {
      this.selectedCards.add(cardId);
    }

    // Update visual state
    const cardElement = this.cardCollection.querySelector(
      `[data-card-id="${cardId}"]`
    );
    if (cardElement) {
      if (isSelected) {
        cardElement.classList.remove("card-selected");
        const checkbox = cardElement.querySelector(".card-checkbox");
        if (checkbox) {
          checkbox.classList.remove("checked");
          checkbox.querySelector(".checkbox-icon").textContent = "";
        }
      } else {
        cardElement.classList.add("card-selected");
        const checkbox = cardElement.querySelector(".card-checkbox");
        if (checkbox) {
          checkbox.classList.add("checked");
          checkbox.querySelector(".checkbox-icon").textContent = "✓";
        }
      }
    }

    if (this.selectedCards.size === 0) {
      this.isSelectionMode = false;
      if (this.addAllCardsBtn) {
        this.addAllCardsBtn.innerHTML =
          '<span class="btn-icon">☑️</span>Select All';
      }
    }
  }

  toggleSelectAllCards() {
    if (!this.isSelectionMode) {
      this.isSelectionMode = true;
      const collection = this.deckManager.getCollection(this.currentFaction);
      collection.forEach((card) => this.selectedCards.add(card.id));

      if (this.addAllCardsBtn) {
        this.addAllCardsBtn.innerHTML =
          '<span class="btn-icon">➕</span>Add All';
      }

      // Update all card checkboxes visually
      collection.forEach((card) => {
        const cardElement = this.cardCollection.querySelector(
          `[data-card-id="${card.id}"]`
        );
        if (cardElement) {
          cardElement.classList.add("card-selected");
          const checkbox = cardElement.querySelector(".card-checkbox");
          if (checkbox) {
            checkbox.classList.add("checked");
            checkbox.querySelector(".checkbox-icon").textContent = "✓";
          }
        }
      });

      this.showMessage(`${this.selectedCards.size} cards selected`, "info");
    } else {
      this.addSelectedCardsToDeck();
    }
  }

  addSelectedCardsToDeck() {
    if (!this.currentFaction || this.selectedCards.size === 0) return;

    let addedCount = 0;
    let skippedCount = 0;

    this.selectedCards.forEach((cardId) => {
      try {
        this.deckManager.addCardToDeck(this.currentFaction, cardId);
        addedCount++;
      } catch (error) {
        skippedCount++;
      }
    });

    this.selectedCards.clear();
    this.isSelectionMode = false;
    if (this.addAllCardsBtn) {
      this.addAllCardsBtn.innerHTML =
        '<span class="btn-icon">☑️</span>Select All';
    }

    this.updateDeckDisplay();
    this.updateCollectionDisplay();
    this.updateAllFactionCounters();
    this.clearCardSelection();

    if (addedCount > 0) {
      this.showMessage(
        `Added ${addedCount} cards to deck! ${skippedCount > 0 ? `(${skippedCount} already in deck)` : ""}`,
        "success"
      );
    } else {
      this.showMessage("All selected cards are already in the deck!", "info");
    }
  }

  selectCard(card) {
    this.selectedCard = card;
    this.showCardDetails(card);

    if (this.cardActions) {
      this.cardActions.style.display = "flex";
    }

    const isInDeck = this.isCardInDeck(card.id);

    if (this.moveToDeckBtn) {
      this.moveToDeckBtn.style.display = isInDeck ? "none" : "flex";
    }
    if (this.moveToCollectionBtn) {
      this.moveToCollectionBtn.style.display = isInDeck ? "flex" : "none";
    }
    if (this.promoteCardBtn) {
      this.promoteCardBtn.style.display = card.canPromote ? "flex" : "none";
    }
  }

  showCardDetails(card) {
    if (!this.selectedCardStats) return;

    const faction = GAME_CONFIG.FACTIONS[this.currentFaction];

    this.selectedCardStats.innerHTML = `
            <div class="card-detail-view">
                <div class="flip-card-container">
                    <div class="flip-card" id="flipCard">
                        <div class="flip-card-inner">
                            <div class="flip-card-front">
                                <div class="detail-card-display" style="background: linear-gradient(135deg, ${faction.color}22, ${faction.color}44); border: 2px solid ${faction.color};">
                                    <div class="detail-card-header">
                                        <span class="detail-rank">${card.rank}</span>
                                        <span class="detail-symbol" style="color: ${faction.color}">${faction.symbol}</span>
                                    </div>
                                    <div class="detail-card-center">
                                        <div class="detail-large-symbol" style="color: ${faction.color}">${faction.symbol}</div>
                                        <div class="detail-faction-name">${card.faction}</div>
                                        <div class="detail-council-badge">${card.council}</div>
                                    </div>
                                    <div class="detail-card-footer">
                                        <span class="detail-symbol" style="color: ${faction.color}">${faction.symbol}</span>
                                        <span class="detail-rank">${card.rank}</span>
                                    </div>
                                    <div class="detail-card-stars">${"⭐".repeat(card.stars || 0)}</div>
                                </div>
                            </div>
                            <div class="flip-card-back">
                                <div class="detail-card-display card-back-design">
                                    <div class="card-back-pattern"></div>
                                    <div class="card-back-logo">Deck Realms</div>
                                    <div class="card-back-decorative"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <button class="flip-card-btn" id="flipCardBtn">
                        <span class="flip-icon">🔄</span>
                        Flip Card
                    </button>
                </div>
                
                <div class="card-stats-grid">
                    <div class="stat-item">
                        <span class="stat-label">Promotion</span>
                        <span class="stat-value">${card.promotionLevel}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Stars</span>
                        <span class="stat-value">${card.stars || 0} ⭐</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Battles Won</span>
                        <span class="stat-value">${card.battlesWon || 0}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Experience</span>
                        <span class="stat-value">${card.xp || 0} XP</span>
                    </div>
                </div>
                ${card.canPromote ? '<div class="promote-indicator">🚀 Ready to Promote!</div>' : ""}
            </div>
        `;

    const flipCardBtn = document.getElementById("flipCardBtn");
    const flipCard = document.getElementById("flipCard");

    if (flipCardBtn && flipCard) {
      flipCardBtn.addEventListener("click", () => {
        flipCard.classList.toggle("flipped");
      });
    }
  }

  clearCardSelection() {
    this.selectedCard = null;

    if (this.selectedCardStats) {
      this.selectedCardStats.innerHTML = `
                <div class="no-selection">
                    <div class="selection-icon">🎯</div>
                    <h4>Select a Card</h4>
                    <p>Click on any card to view detailed information</p>
                </div>
            `;
    }

    if (this.cardActions) {
      this.cardActions.style.display = "none";
    }
  }

  isCardInDeck(cardId) {
    const deckStructure = this.deckManager.getDeckStructure(
      this.currentFaction
    );

    for (const rank of Object.keys(deckStructure)) {
      for (const council of Object.keys(deckStructure[rank])) {
        const card = deckStructure[rank][council];
        if (card && card.id === cardId) {
          return true;
        }
      }
    }

    return false;
  }

  // ========== CARD ACTIONS ==========

  moveSelectedCardToDeck() {
    if (!this.selectedCard) return;

    try {
      this.deckManager.addCardToDeck(this.currentFaction, this.selectedCard.id);
      this.updateDeckDisplay();
      this.updateCollectionDisplay();
      this.updateAllFactionCounters();
      this.clearCardSelection();
      this.showMessage("Card added to deck!", "success");
    } catch (error) {
      this.showMessage(error.message, "error");
    }
  }

  moveSelectedCardToCollection() {
    if (!this.selectedCard) return;

    try {
      this.deckManager.removeCardFromDeck(
        this.currentFaction,
        this.selectedCard.id
      );
      this.updateDeckDisplay();
      this.updateCollectionDisplay();
      this.updateAllFactionCounters();
      this.clearCardSelection();
      this.showMessage("Card removed from deck!", "success");
    } catch (error) {
      this.showMessage(error.message, "error");
    }
  }

  promoteSelectedCard() {
    if (!this.selectedCard) return;

    try {
      const success = this.deckManager.promoteCard(this.selectedCard.id);
      if (success) {
        this.updateDeckDisplay();
        this.updateCollectionDisplay();
        this.showCardDetails(
          this.deckManager.getCard(this.selectedCard.id).getDisplayInfo()
        );
        this.showMessage("Card promoted!", "success");
      }
    } catch (error) {
      this.showMessage(error.message, "error");
    }
  }

  generateCards() {
    if (!this.currentFaction) return;

    try {
      const cards = this.deckManager.generateCards(this.currentFaction, 20);
      this.updateCollectionDisplay();
      this.updateAllFactionCounters();
      this.updateGenerateButton();
      this.showMessage(`Generated ${cards.length} new cards!`, "success");
    } catch (error) {
      this.showMessage(error.message, "error");
    }
  }

  updateGenerateButton() {
    if (!this.currentFaction || !this.generateCardsBtn) return;

    const canGenerate = this.deckManager.canGenerateCards(this.currentFaction);
    this.generateCardsBtn.disabled = !canGenerate;

    if (canGenerate) {
      this.generateCardsBtn.innerHTML =
        '<span class="btn-icon">✨</span>Generate';
      this.generateCardsBtn.style.opacity = "1";
    } else {
      this.generateCardsBtn.innerHTML =
        '<span class="btn-icon">✓</span>Generated';
      this.generateCardsBtn.style.opacity = "0.5";
    }
  }

  sortCollection(collection) {
    const sortBy = this.sortFilter?.value || "rank";

    return [...collection].sort((a, b) => {
      switch (sortBy) {
        case "rank":
          return (
            Object.keys(GAME_CONFIG.RANKS).indexOf(a.rank) -
            Object.keys(GAME_CONFIG.RANKS).indexOf(b.rank)
          );
        case "council":
          return a.council.localeCompare(b.council);
        case "promotion":
          return (b.stars || 0) - (a.stars || 0);
        case "xp":
          return (b.xp || 0) - (a.xp || 0);
        default:
          return 0;
      }
    });
  }

  // ========== ANTE MANAGEMENT ==========

  updateAnteDisplay() {
    if (!this.currentFaction || !this.anteValue) return;
    const currentAnte = this.deckManager.getAnte(this.currentFaction);
    this.anteValue.textContent = currentAnte.toLocaleString();
  }

  adjustAnte(amount) {
    if (!this.currentFaction) return;

    const currentAnte = this.deckManager.getAnte(this.currentFaction);
    const newAnte = currentAnte + amount;
    const finalAnte = this.deckManager.setAnte(this.currentFaction, newAnte);

    this.updateAnteDisplay();
    this.updateOverallBattleAnte();
    this.updatePlayerProfile();
  }

  updateOverallBattleAnte() {
    const heartsAnte = this.deckManager.getAnte("HEARTS");
    const diamondsAnte = this.deckManager.getAnte("DIAMONDS");
    const clubsAnte = this.deckManager.getAnte("CLUBS");
    const spadesAnte = this.deckManager.getAnte("SPADES");

    const totalAnte = heartsAnte + diamondsAnte + clubsAnte + spadesAnte;
    const averageAnte = Math.floor(totalAnte / 4);

    // Update overall battle ante display (if exists)
    const overallAnteDisplay = document.getElementById("overallBattleAnte");
    if (overallAnteDisplay) {
      overallAnteDisplay.textContent = averageAnte.toLocaleString();
    }

    // Update individual deck ante chips (if exists)
    const heartsChip = document.getElementById("heartsAnteChip");
    const diamondsChip = document.getElementById("diamondsAnteChip");
    const clubsChip = document.getElementById("clubsAnteChip");
    const spadesChip = document.getElementById("spadesAnteChip");

    if (heartsChip)
      heartsChip.textContent = `♥ ${heartsAnte.toLocaleString()}`;
    if (diamondsChip)
      diamondsChip.textContent = `♦ ${diamondsAnte.toLocaleString()}`;
    if (clubsChip) clubsChip.textContent = `♣ ${clubsAnte.toLocaleString()}`;
    if (spadesChip)
      spadesChip.textContent = `♠ ${spadesAnte.toLocaleString()}`;
  }

  // ========== SHOP & PACK OPENING ==========

  showShop() {
    this.shopModal?.classList.remove("hidden");
    this.updatePlayerProfile();
  }

  hideShop() {
    this.shopModal?.classList.add("hidden");
  }

  buyPack() {
    try {
      const result = this.deckManager.buyCardPack(true);
      this.updateCollectionDisplay();
      this.updateAllFactionCounters();
      this.updatePlayerProfile();
      this.hideShop();

      const factionCounts = {};
      result.cards.forEach((card) => {
        const factionName = GAME_CONFIG.FACTIONS[card.faction].name;
        factionCounts[factionName] = (factionCounts[factionName] || 0) + 1;
      });

      const factionBreakdown = Object.entries(factionCounts)
        .map(([faction, count]) => `${count} ${faction}`)
        .join(", ");

      this.showMessage(
        `Pack opened! Got ${result.cards.length} cards: ${factionBreakdown}`,
        "success"
      );
    } catch (error) {
      this.showMessage(error.message, "error");
    }
  }

  buyCards(count) {
    if (!this.packOpening) {
      // Fallback if PackOpening not available
      this.buyPack();
      return;
    }

    const result = this.packOpening.buyCards(count);

    if (!result.success) {
      this.showMessage(result.message, "error");
      return;
    }

    // Hook into PackOpening close to update UI
    const originalClose = this.packOpening.closePackOpening.bind(
      this.packOpening
    );
    this.packOpening.closePackOpening = () => {
      const cardCount = originalClose();
      this.updateCollectionDisplay();
      this.updateAllFactionCounters();
      this.updatePlayerProfile();
      this.showMessage(
        `Collected ${cardCount} card${cardCount !== 1 ? "s" : ""}!`,
        "success"
      );
      this.packOpening.closePackOpening = originalClose;
    };

    this.updatePlayerProfile();
  }

  // ========== BATTLE SYSTEM ==========

  updateBattleFactionInfo() {
    if (!this.features.battle || !this.battleSystem) return;

    const selectedFaction = this.battleFactionSelect?.value;

    if (!selectedFaction) {
      if (this.playerDeckCount)
        this.playerDeckCount.textContent = "Select faction";
      if (this.startBattleBtn) this.startBattleBtn.disabled = true;
      return;
    }

    const deckStats = this.deckManager.getDeckStats(selectedFaction);
    if (this.playerDeckCount) {
      this.playerDeckCount.textContent = `${deckStats.totalCards} cards`;
    }

    if (this.startBattleBtn) {
      this.startBattleBtn.disabled = deckStats.totalCards === 0;
    }

    if (deckStats.totalCards === 0) {
      this.addBattleLogEntry(
        "No cards in selected faction deck. Build your deck first!"
      );
    } else {
      this.addBattleLogEntry(
        `${GAME_CONFIG.FACTIONS[selectedFaction].name} deck ready with ${deckStats.totalCards} cards.`
      );
    }
  }

  async startBattle() {
    if (!this.features.battle || !this.battleSystem) {
      this.showMessage("Battle system not available", "error");
      return;
    }

    const selectedFaction = this.battleFactionSelect?.value;
    if (!selectedFaction) return;

    this.battleState.selectedFaction = selectedFaction;

    // Use coin flip if available
    if (this.features.coinFlip && this.coinFlip) {
      this.coinFlip.show((flipResult) => {
        this.battleState.turnOrder = flipResult.turnOrder;
        this.battleState.playerTurn = flipResult.turnOrder === "first";

        this.addBattleLogEntry(
          flipResult.won
            ? `You won the flip! ${flipResult.turnOrder === "first" ? "You go first!" : "Enemy goes first."}`
            : `Enemy won the flip. Enemy goes first.`
        );

        this.initializeBattleAfterFlip();
      });
    } else {
      // No coin flip, default to player first
      this.battleState.turnOrder = "first";
      this.battleState.playerTurn = true;
      this.initializeBattleAfterFlip();
    }
  }

  async initializeBattleAfterFlip() {
    const selectedFaction = this.battleState.selectedFaction;

    this.battleState.phase = "ready";
    this.battleState.currentRound = 1;
    this.battleState.playerScore = 0;
    this.battleState.enemyScore = 0;

    this.updateBattleStatus();
    if (this.startBattleBtn) {
      this.startBattleBtn.disabled = true;
      this.startBattleBtn.textContent = "BATTLE IN PROGRESS...";
    }

    try {
      this.battleSystem.setPlayerFaction(selectedFaction, this.deckManager);
      this.battleSystem.generateEnemyDeck();

      this.addBattleLogEntry("Battle initialized! Preparing for combat...");

      await this.startBattleCountdown();

      this.battleState.phase = "playing";
      this.updateBattleStatus();
      if (this.dealCardsBtn) this.dealCardsBtn.disabled = false;
      this.addBattleLogEntry('🎴 Click "Deal Cards" to start dealing.');
      this.initializeDragAndDrop();
    } catch (error) {
      this.addBattleLogEntry(`Error: ${error.message}`);
      this.resetBattleUI();
    }
  }

  async startBattleCountdown() {
    const faction = GAME_CONFIG.FACTIONS[this.battleState.selectedFaction];

    const overlay = document.createElement("div");
    overlay.className = "countdown-overlay";
    overlay.innerHTML = `
            <div class="countdown-content">
                <div class="countdown-number">3</div>
                <div class="countdown-text">Prepare for Battle!</div>
            </div>
        `;
    document.body.appendChild(overlay);

    // Countdown from 3
    for (let i = 3; i > 0; i--) {
      const numberEl = overlay.querySelector(".countdown-number");
      const textEl = overlay.querySelector(".countdown-text");

      numberEl.textContent = i;
      numberEl.style.animation = "none";
      numberEl.offsetHeight; // Force reflow
      numberEl.style.animation = "countdownPulse 1s ease-out";

      if (i === 1) {
        textEl.textContent = "FOR THE REALM!";
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    // Battle cry
    overlay.innerHTML = `
            <div class="battle-cry">
                <div class="cry-text">FOR THE REALM!</div>
                <div class="cry-faction">FOR ${faction.name.toUpperCase()}!</div>
                <div class="faction-symbol-large" style="color: ${faction.color}">${faction.symbol}</div>
            </div>
        `;

    await new Promise((resolve) => setTimeout(resolve, 2000));
    document.body.removeChild(overlay);
  }

  dealCards() {
    // This would contain the battle card dealing logic
    // Simplified for now - full implementation would mirror Banner/Explore
    this.addBattleLogEntry(
      "Battle dealing not fully implemented in unified version"
    );
  }

  endRound() {
    // Battle round end logic
    this.addBattleLogEntry(
      "Battle round end not fully implemented in unified version"
    );
  }

  nextRound() {
    // Next round logic
    this.addBattleLogEntry(
      "Next round not fully implemented in unified version"
    );
  }

  initializeDragAndDrop() {
    // Drag and drop initialization
    // Full implementation would be added here
  }

  resetBattleUI() {
    this.battleState.phase = "setup";
    this.battleState.currentRound = 0;
    this.battleState.playerScore = 0;
    this.battleState.enemyScore = 0;

    if (this.startBattleBtn) {
      this.startBattleBtn.disabled = false;
      this.startBattleBtn.textContent = "⚔️ START BATTLE";
    }

    this.updateBattleStatus();
  }

  updateBattleStatus() {
    if (this.currentRound) {
      this.currentRound.textContent = this.battleState.currentRound || "-";
    }
    if (this.battleScore) {
      this.battleScore.textContent = `${this.battleState.playerScore} - ${this.battleState.enemyScore}`;
    }
    if (this.battlePhase) {
      this.battlePhase.textContent =
        this.battleState.phase.charAt(0).toUpperCase() +
        this.battleState.phase.slice(1);
    }
  }

  addBattleLogEntry(message) {
    if (!this.battleLogContent) return;

    const logEntry = document.createElement("div");
    logEntry.className = "log-entry";

    const time = new Date().toLocaleTimeString();
    logEntry.innerHTML = `
            <span class="log-time">${time}</span>
            <span class="log-message">${message}</span>
        `;

    this.battleLogContent.appendChild(logEntry);
    this.battleLogContent.scrollTop = this.battleLogContent.scrollHeight;
  }

  // ========== UI UPDATES ==========

  updateAllFactionCounters() {
    FACTION_NAMES.forEach((faction) => {
      const stats = this.deckManager.getDeckStats(faction);
      const counter = this.factionCounters[faction];

      if (counter) {
        counter.textContent = `${stats.totalCards}/52`;
      }
    });
  }

  updateQuickStats() {
    this.updateAllFactionCounters();
  }

  updatePlayerProfile() {
    const profile = this.deckManager.getPlayerProfile();

    const bankrollEl = document.querySelector(".bankroll");
    const xpEl = document.querySelector(".xp");
    const avgAnteEl = document.getElementById("avgAnteDisplay");

    if (bankrollEl) {
      bankrollEl.textContent = `💰 ${profile.bankroll.toLocaleString()}`;
    }
    if (xpEl) {
      xpEl.textContent = `⭐ ${profile.xp.toLocaleString()} XP`;
    }
    if (avgAnteEl) {
      const avgAnte = this.deckManager.getAverageAnte();
      avgAnteEl.textContent = `🎲 Avg Ante: ${avgAnte.toLocaleString()}`;
    }
  }

  // ========== UTILITY ==========

  confirmReset() {
    if (
      confirm(
        "⚠️ WARNING: This will delete ALL your decks, cards, and progress!\n\nAre you absolutely sure you want to reset everything?"
      )
    ) {
      this.deckManager.resetData();
      this.updateDeckDisplay();
      this.updateCollectionDisplay();
      this.updateAllFactionCounters();
      this.updatePlayerProfile();
      this.showMessage("All data has been reset!", "info");
      location.reload();
    }
  }

  showMessage(message, type = "info") {
    const messageEl = document.createElement("div");
    messageEl.className = `message ${type}`;
    messageEl.textContent = message;

    Object.assign(messageEl.style, {
      position: "fixed",
      top: "20px",
      right: "20px",
      padding: "15px 20px",
      borderRadius: "10px",
      color: "white",
      fontWeight: "600",
      zIndex: "9999",
      transform: "translateX(100%)",
      transition: "transform 0.3s ease",
    });

    if (type === "success") {
      messageEl.style.background = "linear-gradient(45deg, #4ecdc4, #45b7d1)";
    } else if (type === "error") {
      messageEl.style.background = "linear-gradient(45deg, #ff6b6b, #ff4757)";
    } else {
      messageEl.style.background = "linear-gradient(45deg, #ffa726, #ff9f43)";
    }

    document.body.appendChild(messageEl);

    setTimeout(() => {
      messageEl.style.transform = "translateX(0)";
    }, 100);

    setTimeout(() => {
      messageEl.style.transform = "translateX(100%)";
      setTimeout(() => {
        document.body.removeChild(messageEl);
      }, 300);
    }, 3000);
  }
}
