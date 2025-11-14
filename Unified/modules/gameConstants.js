// Unified Game Constants - Merged from all components
// This file combines faction/deck management + battle system constants

export const GAME_CONFIG = {
  FACTIONS: {
    HEARTS: {
      name: "Hearts",
      symbol: "♥",
      color: "#dc143c",
      spire: "Crimson Spire",
    },
    DIAMONDS: {
      name: "Diamonds",
      symbol: "♦",
      color: "#87ceeb",
      spire: "Golden Spire",
    },
    CLUBS: {
      name: "Clubs",
      symbol: "♣",
      color: "#6a0dad",
      spire: "Shadow Spire",
    },
    SPADES: {
      name: "Spades",
      symbol: "♠",
      color: "#ff8c00",
      spire: "Iron Spire",
    },
  },

  COUNCILS: {
    NORTH: "North Council",
    SOUTH: "South Council",
    EAST: "East Council",
    WEST: "West Council",
  },

  // Merged RANKS with both weight (for pack rarity) and value (for combat)
  RANKS: {
    2: { name: "2", weight: 70, value: 2 },
    3: { name: "3", weight: 60, value: 3 },
    4: { name: "4", weight: 50, value: 4 },
    5: { name: "5", weight: 40, value: 5 },
    6: { name: "6", weight: 30, value: 6 },
    7: { name: "7", weight: 30, value: 7 },
    8: { name: "8", weight: 30, value: 8 },
    9: { name: "9", weight: 20, value: 9 },
    10: { name: "10", weight: 20, value: 10 },
    J: { name: "Jack", weight: 10, value: 11 },
    Q: { name: "Queen", weight: 10, value: 12 },
    K: { name: "King", weight: 10, value: 13 },
    A: { name: "Ace", weight: 5, value: 14 },
  },

  PROMOTION_LEVELS: {
    COMMON: { stars: 0, battlesRequired: 0, name: "Common" },
    ONE_STAR: { stars: 1, battlesRequired: 10, name: "1-Star" },
    TWO_STAR: { stars: 2, battlesRequired: 20, name: "2-Star" },
    THREE_STAR: { stars: 3, battlesRequired: 30, name: "3-Star" },
    FOUR_STAR: { stars: 4, battlesRequired: 40, name: "4-Star" },
    FIVE_STAR: { stars: 5, battlesRequired: 50, name: "5-Star" },
    ELITE: { stars: 6, battlesRequired: 60, name: "Elite" },
  },

  DECK_SIZE: {
    CARDS_PER_FACTION: 40,
    TOTAL_CARDS: 160, // 40 cards × 4 factions
    LEGION_SIZE: 13, // Cards per council
  },
};

export const BATTLE_CONFIG = {
  TOTAL_ROUNDS: 12,
  ROUNDS_PER_HAND: 4,
  TOTAL_HANDS: 3,
  STARTING_HP: 100,

  // Round card distribution (repeats for each hand)
  CARDS_PER_ROUND: {
    1: 2,
    2: 3,
    3: 1,
    4: 1, // Hand 1
    5: 2,
    6: 3,
    7: 1,
    8: 1, // Hand 2
    9: 2,
    10: 3,
    11: 1,
    12: 1, // Hand 3
  },

  // Hand multipliers for poker-style scoring
  HAND_MULTIPLIERS: {
    "High Card": 1,
    Pair: 1,
    "Two Pair": 3,
    "Three of a Kind": 5,
    Straight: 8,
    Flush: 10,
    "Full House": 14,
    "Four of a Kind": 20,
    "Straight Flush": 30,
    "Royal Flush": 40,
  },

  // Row modifiers for positioning strategy
  ROW_MODIFIERS: {
    front: 1.0,
    mid: 1.25,
    back: 1.5,
  },

  // Combat calculation constants
  DESTRUCTION_THRESHOLD: 20,
  DAMAGE_DIVISOR: 6,
  SHIELD_DIVISOR: 15,

  // Hand hierarchy for destruction rules (0 = weakest, 9 = strongest)
  HAND_HIERARCHY: {
    "High Card": 0,
    Pair: 1,
    "Two Pair": 2,
    "Three of a Kind": 3,
    Straight: 4,
    Flush: 5,
    "Full House": 6,
    "Four of a Kind": 7,
    "Straight Flush": 8,
    "Royal Flush": 9,
  },

  // Destruction rules - which hands can destroy which
  DESTRUCTION_RULES: {
    Pair: {
      canDestroy: ["High Card", "Pair", "Two Pair"],
    },
    "Three of a Kind": {
      canDestroy: [
        "High Card",
        "Pair",
        "Two Pair",
        "Three of a Kind",
        "Straight",
        "Flush",
        "Full House",
      ],
    },
  },
};

// Helper exports for backwards compatibility
export const CARD_RANKS = Object.keys(GAME_CONFIG.RANKS);
export const FACTION_NAMES = Object.keys(GAME_CONFIG.FACTIONS);

// For battle system - numeric rank values only
export const RANK_VALUES = Object.fromEntries(
  Object.entries(GAME_CONFIG.RANKS).map(([key, data]) => [key, data.value])
);

// For pack opening - weights only
export const RANK_WEIGHTS = Object.fromEntries(
  Object.entries(GAME_CONFIG.RANKS).map(([key, data]) => [key, data.weight])
);

// Legacy export for battle system compatibility
export const GAME_CONSTANTS = BATTLE_CONFIG;
