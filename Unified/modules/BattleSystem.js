import { TacticalBattle } from "./TacticalBattle.js";
import { PokerBattle } from "./PokerBattle.js";

/**
 * Unified BattleSystem - Orchestrates both Tactical and Poker battle modes
 *
 * Two battle modes:
 * 1. TACTICAL - Round-by-round strategic placement (12 rounds, row-based, HP system)
 * 2. POKER - Betting-based quick battles (3 hands, ante/raise/fold, pot system)
 *
 * Usage:
 * const battleSystem = new BattleSystem('tactical'); // or 'poker'
 * const battleSystem = new BattleSystem('poker', deckManager); // poker requires deckManager
 */
export class BattleSystem {
  constructor(mode = "tactical", deckManager = null) {
    this.mode = mode;
    this.battleInstance = null;

    if (mode === "tactical") {
      this.battleInstance = new TacticalBattle();
    } else if (mode === "poker") {
      if (!deckManager) {
        throw new Error("Poker battle mode requires a DeckManager instance");
      }
      this.battleInstance = new PokerBattle(deckManager);
    } else {
      throw new Error(
        `Invalid battle mode: ${mode}. Use 'tactical' or 'poker'`
      );
    }
  }

  // ========== COMMON INTERFACE ==========

  /**
   * Get current battle mode
   */
  getMode() {
    return this.mode;
  }

  /**
   * Get current game state
   */
  getGameState() {
    return this.battleInstance.getGameState();
  }

  /**
   * Reset the battle
   */
  resetBattle() {
    return this.battleInstance.resetBattle();
  }

  /**
   * Set player faction
   * Works for both modes
   */
  setPlayerFaction(faction, deckManager = null) {
    if (this.mode === "tactical") {
      return this.battleInstance.setPlayerFaction(faction);
    } else {
      if (!deckManager) {
        throw new Error("Poker mode requires deckManager for setPlayerFaction");
      }
      return this.battleInstance.initializeBattleWithPlayerDeck(
        faction,
        deckManager
      );
    }
  }

  /**
   * Generate enemy deck
   * Works for both modes
   */
  generateEnemyDeck() {
    return this.battleInstance.generateEnemyDeck();
  }

  // ========== MODE-SPECIFIC FEATURES ==========

  /**
   * Check if feature is available in current mode
   */
  hasFeature(featureName) {
    const tacticalFeatures = [
      "drawCards",
      "placeCard",
      "evaluateAllRows",
      "resolveCombat",
      "nextRound",
      "clearBoard",
      "hp",
      "rows",
      "rounds",
    ];

    const pokerFeatures = [
      "startBetting",
      "playerRaise",
      "playerCall",
      "playerAllIn",
      "playerFold",
      "startBattle",
      "betting",
      "pot",
      "bankroll",
    ];

    if (this.mode === "tactical") {
      return tacticalFeatures.includes(featureName);
    } else {
      return pokerFeatures.includes(featureName);
    }
  }

  /**
   * Get list of available features for current mode
   */
  getAvailableFeatures() {
    if (this.mode === "tactical") {
      return {
        mode: "tactical",
        description: "Strategic round-by-round card placement battle",
        features: [
          "drawCards(roundNum) - Draw cards for the round",
          "placeCard(player, cardIndex, row, slotIndex) - Place a card in a row",
          "evaluateAllRows() - Evaluate all rows for poker hands",
          "resolveCombat() - Resolve combat and apply damage",
          "nextRound() - Advance to next round",
          "clearBoard() - Clear all rows for new hand",
          "HP system (100 HP, damage/shield mechanics)",
          "12 rounds across 3 hands",
          "Front/Mid/Back row positioning",
        ],
      };
    } else {
      return {
        mode: "poker",
        description: "Betting-based battle with ante, raise, fold mechanics",
        features: [
          "startBetting(playerAnte) - Start betting phase with ante",
          "playerRaise(amount) - Raise the bet",
          "playerCall() - Call enemy bet",
          "playerAllIn() - Go all-in with bankroll",
          "playerFold() - Fold and forfeit pot",
          "startBattle() - Play 3-hand showdown",
          "Pot system with winner takes all",
          "Enemy AI for betting decisions",
          "Bankroll integration with DeckManager",
        ],
      };
    }
  }

  // ========== TACTICAL MODE METHODS ==========

  /**
   * TACTICAL ONLY: Draw cards for current round
   */
  drawCards(roundNum) {
    this.assertMode("tactical", "drawCards");
    return this.battleInstance.drawCards(roundNum);
  }

  /**
   * TACTICAL ONLY: Place a card in a row
   */
  placeCard(player, cardIndex, row, slotIndex) {
    this.assertMode("tactical", "placeCard");
    return this.battleInstance.placeCard(player, cardIndex, row, slotIndex);
  }

  /**
   * TACTICAL ONLY: Evaluate all rows
   */
  evaluateAllRows() {
    this.assertMode("tactical", "evaluateAllRows");
    return this.battleInstance.evaluateAllRows();
  }

  /**
   * TACTICAL ONLY: Resolve combat for current round
   */
  resolveCombat() {
    this.assertMode("tactical", "resolveCombat");
    return this.battleInstance.resolveCombat();
  }

  /**
   * TACTICAL ONLY: Advance to next round
   */
  nextRound() {
    this.assertMode("tactical", "nextRound");
    return this.battleInstance.nextRound();
  }

  /**
   * TACTICAL ONLY: Clear the board
   */
  clearBoard() {
    this.assertMode("tactical", "clearBoard");
    return this.battleInstance.clearBoard();
  }

  // ========== POKER MODE METHODS ==========

  /**
   * POKER ONLY: Start betting phase with ante
   */
  startBetting(playerAnte) {
    this.assertMode("poker", "startBetting");
    return this.battleInstance.startBetting(playerAnte);
  }

  /**
   * POKER ONLY: Raise the current bet
   */
  playerRaise(raiseAmount) {
    this.assertMode("poker", "playerRaise");
    return this.battleInstance.playerRaise(raiseAmount);
  }

  /**
   * POKER ONLY: Call enemy's bet
   */
  playerCall() {
    this.assertMode("poker", "playerCall");
    return this.battleInstance.playerCall();
  }

  /**
   * POKER ONLY: Go all-in
   */
  playerAllIn() {
    this.assertMode("poker", "playerAllIn");
    return this.battleInstance.playerAllIn();
  }

  /**
   * POKER ONLY: Fold and forfeit pot
   */
  playerFold() {
    this.assertMode("poker", "playerFold");
    return this.battleInstance.playerFold();
  }

  /**
   * POKER ONLY: Start the 3-hand battle
   */
  startBattle() {
    this.assertMode("poker", "startBattle");
    return this.battleInstance.startBattle();
  }

  // ========== HELPERS ==========

  /**
   * Assert that current mode matches required mode
   */
  assertMode(requiredMode, methodName) {
    if (this.mode !== requiredMode) {
      throw new Error(
        `${methodName}() is only available in ${requiredMode} mode. ` +
          `Current mode is ${this.mode}. ` +
          `Create a new BattleSystem('${requiredMode}') to use this feature.`
      );
    }
  }

  /**
   * Switch battle mode (requires creating new instance)
   */
  static switchMode(currentBattleSystem, newMode, deckManager = null) {
    console.warn(
      `Switching from ${currentBattleSystem.mode} to ${newMode} mode. ` +
        `Previous battle state will be lost.`
    );
    return new BattleSystem(newMode, deckManager);
  }

  /**
   * Get battle statistics based on mode
   */
  getBattleStats() {
    const state = this.battleInstance.getGameState();

    if (this.mode === "tactical") {
      return {
        mode: "tactical",
        currentRound: state.currentRound,
        currentHand: state.currentHand,
        playerHP: state.playerHP,
        enemyHP: state.enemyHP,
        playerStats: state.playerStats,
        enemyStats: state.enemyStats,
        phase: state.phase,
      };
    } else {
      return {
        mode: "poker",
        pot: state.pot,
        playerBet: state.playerBet,
        enemyBet: state.enemyBet,
        handsWon: state.handsWon,
        phase: state.phase,
        playerAllIn: state.playerAllIn,
        enemyAllIn: state.enemyAllIn,
      };
    }
  }

  /**
   * Direct access to underlying battle instance
   * Use this for advanced features not exposed in unified interface
   */
  getRawBattleInstance() {
    console.warn("Using raw battle instance bypasses mode safety checks");
    return this.battleInstance;
  }
}

// Export mode constants for convenience
export const BATTLE_MODES = {
  TACTICAL: "tactical",
  POKER: "poker",
};

// Export sub-systems for direct use if needed
export { TacticalBattle } from "./TacticalBattle.js";
export { PokerBattle } from "./PokerBattle.js";
