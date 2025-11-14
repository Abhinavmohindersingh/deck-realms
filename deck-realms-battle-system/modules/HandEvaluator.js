import { GAME_CONSTANTS } from './GameConstants.js';

export class HandEvaluator {
    static evaluateRow(cards) {
        if (!cards || cards.length === 0) {
            return {
                handType: 'High Card',
                handPower: 0,
                cardSum: 0,
                multiplier: 1,
                cards: [],
                components: null
            };
        }

        const sortedCards = [...cards].sort((a, b) =>
            GAME_CONSTANTS.RANKS[b.rank] - GAME_CONSTANTS.RANKS[a.rank]
        );

        const cardSum = cards.reduce((sum, card) =>
            sum + GAME_CONSTANTS.RANKS[card.rank], 0
        );

        // Check for each hand type from highest to lowest
        let handType = 'High Card';
        let multiplier = GAME_CONSTANTS.HAND_MULTIPLIERS[handType];
        let components = null;

        const isFlush = this.checkFlush(sortedCards);
        const straightResult = this.checkStraight(sortedCards);
        const rankGroups = this.getRankGroups(sortedCards);

        // Royal Flush
        if (isFlush && straightResult.isStraight && straightResult.highCard === 'A') {
            handType = 'Royal Flush';
            components = { cards: sortedCards };
        }
        // Straight Flush
        else if (isFlush && straightResult.isStraight) {
            handType = 'Straight Flush';
            components = { cards: sortedCards };
        }
        // Four of a Kind
        else if (rankGroups.quads) {
            handType = 'Four of a Kind';
            components = {
                quads: rankGroups.quads,
                kickers: rankGroups.kickers
            };
        }
        // Full House
        else if (rankGroups.trips && rankGroups.pair) {
            handType = 'Full House';
            components = {
                trips: rankGroups.trips,
                pair: rankGroups.pair
            };
        }
        // Flush
        else if (isFlush) {
            handType = 'Flush';
            components = { cards: sortedCards };
        }
        // Straight
        else if (straightResult.isStraight) {
            handType = 'Straight';
            components = { cards: sortedCards };
        }
        // Three of a Kind
        else if (rankGroups.trips) {
            handType = 'Three of a Kind';
            components = {
                trips: rankGroups.trips,
                kickers: rankGroups.kickers
            };
        }
        // Two Pair
        else if (rankGroups.twoPair) {
            handType = 'Two Pair';
            components = {
                pairs: rankGroups.twoPair,
                kickers: rankGroups.kickers
            };
        }
        // Pair
        else if (rankGroups.pair) {
            handType = 'Pair';
            components = {
                pair: rankGroups.pair,
                kickers: rankGroups.kickers
            };
        }
        // High Card
        else {
            components = { cards: sortedCards };
        }

        multiplier = GAME_CONSTANTS.HAND_MULTIPLIERS[handType];
        const handPower = cardSum * multiplier;

        return {
            handType,
            handPower,
            cardSum,
            multiplier,
            cards: sortedCards,
            components
        };
    }

    static checkFlush(cards) {
        if (cards.length < 5) return false;
        const firstSuit = cards[0].suit;
        return cards.slice(0, 5).every(card => card.suit === firstSuit);
    }

    static checkStraight(cards) {
        if (cards.length < 5) return { isStraight: false };

        const ranks = cards.slice(0, 5).map(card => GAME_CONSTANTS.RANKS[card.rank]);
        const uniqueRanks = [...new Set(ranks)].sort((a, b) => b - a);

        if (uniqueRanks.length < 5) return { isStraight: false };

        // Check normal straight
        for (let i = 0; i < uniqueRanks.length - 4; i++) {
            if (uniqueRanks[i] - uniqueRanks[i + 4] === 4) {
                return {
                    isStraight: true,
                    highCard: Object.keys(GAME_CONSTANTS.RANKS).find(
                        key => GAME_CONSTANTS.RANKS[key] === uniqueRanks[i]
                    )
                };
            }
        }

        // Check A-2-3-4-5 straight (wheel)
        if (uniqueRanks.includes(14) && uniqueRanks.includes(5) &&
            uniqueRanks.includes(4) && uniqueRanks.includes(3) && uniqueRanks.includes(2)) {
            return { isStraight: true, highCard: '5' };
        }

        return { isStraight: false };
    }

    static getRankGroups(cards) {
        const rankCounts = {};
        cards.forEach(card => {
            rankCounts[card.rank] = (rankCounts[card.rank] || 0) + 1;
        });

        const groups = {
            quads: null,
            trips: null,
            pair: null,
            twoPair: null,
            kickers: []
        };

        const sortedRanks = Object.entries(rankCounts)
            .sort((a, b) => {
                if (a[1] !== b[1]) return b[1] - a[1];
                return GAME_CONSTANTS.RANKS[b[0]] - GAME_CONSTANTS.RANKS[a[0]];
            });

        const pairs = [];

        for (const [rank, count] of sortedRanks) {
            const cardsOfRank = cards.filter(c => c.rank === rank);

            if (count === 4) {
                groups.quads = cardsOfRank;
            } else if (count === 3) {
                groups.trips = cardsOfRank;
            } else if (count === 2) {
                pairs.push(cardsOfRank);
            } else {
                groups.kickers.push(...cardsOfRank);
            }
        }

        if (pairs.length >= 2) {
            groups.twoPair = pairs.slice(0, 2).flat();
        } else if (pairs.length === 1) {
            groups.pair = pairs[0];
        }

        return groups;
    }

    static calculateRowScore(handEval, rowType) {
        const rowModifier = GAME_CONSTANTS.ROW_MODIFIERS[rowType];
        return Math.round(handEval.handPower * rowModifier);
    }
}
