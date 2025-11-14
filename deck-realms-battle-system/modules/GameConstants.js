export const GAME_CONSTANTS = {
    TOTAL_ROUNDS: 12,
    ROUNDS_PER_HAND: 4,
    TOTAL_HANDS: 3,
    STARTING_HP: 100,

    // Round card distribution (repeats for each hand)
    CARDS_PER_ROUND: {
        1: 2, 2: 3, 3: 1, 4: 1,   // Hand 1
        5: 2, 6: 3, 7: 1, 8: 1,   // Hand 2
        9: 2, 10: 3, 11: 1, 12: 1 // Hand 3
    },

    // Card ranks
    RANKS: {
        '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10,
        'J': 11, 'Q': 12, 'K': 13, 'A': 14
    },

    // Hand multipliers
    HAND_MULTIPLIERS: {
        'High Card': 1,
        'Pair': 1,
        'Two Pair': 3,
        'Three of a Kind': 5,
        'Straight': 8,
        'Flush': 10,
        'Full House': 14,
        'Four of a Kind': 20,
        'Straight Flush': 30,
        'Royal Flush': 40
    },

    // Row modifiers
    ROW_MODIFIERS: {
        'front': 1.0,
        'mid': 1.25,
        'back': 1.5
    },

    // Combat constants
    DESTRUCTION_THRESHOLD: 20,
    DAMAGE_DIVISOR: 6,
    SHIELD_DIVISOR: 15,

    // Hand hierarchy for destruction rules
    HAND_HIERARCHY: {
        'High Card': 0,
        'Pair': 1,
        'Two Pair': 2,
        'Three of a Kind': 3,
        'Straight': 4,
        'Flush': 5,
        'Full House': 6,
        'Four of a Kind': 7,
        'Straight Flush': 8,
        'Royal Flush': 9
    },

    // Destruction rules
    DESTRUCTION_RULES: {
        'Pair': {
            canDestroy: ['High Card', 'Pair', 'Two Pair']
        },
        'Three of a Kind': {
            canDestroy: ['High Card', 'Pair', 'Two Pair', 'Three of a Kind', 'Straight', 'Flush', 'Full House']
        }
    }
};
