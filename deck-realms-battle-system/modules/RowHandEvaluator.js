import { GAME_CONSTANTS } from './GameConstants.js';

export class RowHandEvaluator {
    static evaluateRowByGroups(rowCards, rowType) {
        if (!rowCards || Object.keys(rowCards).length === 0) {
            return {
                handType: 'High Card',
                handPower: 0,
                cardSum: 0,
                multiplier: 1,
                cards: [],
                groups: [],
                components: null
            };
        }

        const groups = this.organizeCardsByGroups(rowCards, rowType);
        const bestHand = this.findBestHandFromGroups(groups, rowType);

        return bestHand;
    }

    static organizeCardsByGroups(rowCards, rowType) {
        const slotEntries = Object.entries(rowCards).map(([slot, card]) => ({
            slot: parseInt(slot),
            card
        })).sort((a, b) => a.slot - b.slot);

        if (rowType === 'back') {
            return [{
                slots: slotEntries.map(e => e.slot),
                cards: slotEntries.map(e => e.card),
                type: 'sequential'
            }];
        }

        if (rowType === 'mid') {
            const groups = [];

            // Slots 0-1: left pair group
            const leftPair = slotEntries.filter(e => e.slot >= 0 && e.slot <= 1);
            if (leftPair.length > 0) {
                groups.push({
                    slots: leftPair.map(e => e.slot),
                    cards: leftPair.map(e => e.card),
                    type: 'pair'
                });
            }

            // Slots 2-4: left trips group
            const leftTrips = slotEntries.filter(e => e.slot >= 2 && e.slot <= 4);
            if (leftTrips.length > 0) {
                groups.push({
                    slots: leftTrips.map(e => e.slot),
                    cards: leftTrips.map(e => e.card),
                    type: 'trips'
                });
            }

            // Slots 5-7: right trips group
            const rightTrips = slotEntries.filter(e => e.slot >= 5 && e.slot <= 7);
            if (rightTrips.length > 0) {
                groups.push({
                    slots: rightTrips.map(e => e.slot),
                    cards: rightTrips.map(e => e.card),
                    type: 'trips'
                });
            }

            // Slots 8-9: right pair group
            const rightPair = slotEntries.filter(e => e.slot >= 8 && e.slot <= 9);
            if (rightPair.length > 0) {
                groups.push({
                    slots: rightPair.map(e => e.slot),
                    cards: rightPair.map(e => e.card),
                    type: 'pair'
                });
            }

            return groups;
        }

        if (rowType === 'front') {
            const groups = [];

            // Slots 0-1: left pair group
            const leftPair = slotEntries.filter(e => e.slot >= 0 && e.slot <= 1);
            if (leftPair.length > 0) {
                groups.push({
                    slots: leftPair.map(e => e.slot),
                    cards: leftPair.map(e => e.card),
                    type: 'pair'
                });
            }

            // Slot 2: first single
            const single1 = slotEntries.filter(e => e.slot === 2);
            if (single1.length > 0) {
                groups.push({
                    slots: single1.map(e => e.slot),
                    cards: single1.map(e => e.card),
                    type: 'single'
                });
            }

            // Slot 3: second single
            const single2 = slotEntries.filter(e => e.slot === 3);
            if (single2.length > 0) {
                groups.push({
                    slots: single2.map(e => e.slot),
                    cards: single2.map(e => e.card),
                    type: 'single'
                });
            }

            // Slots 4-5: right pair group
            const rightPair = slotEntries.filter(e => e.slot >= 4 && e.slot <= 5);
            if (rightPair.length > 0) {
                groups.push({
                    slots: rightPair.map(e => e.slot),
                    cards: rightPair.map(e => e.card),
                    type: 'pair'
                });
            }

            return groups;
        }

        return [];
    }

    static findBestHandFromGroups(groups, rowType) {
        const allCards = groups.flatMap(g => g.cards);

        if (allCards.length === 0) {
            return {
                handType: 'High Card',
                handPower: 0,
                cardSum: 0,
                multiplier: 1,
                cards: [],
                groups: [],
                components: null
            };
        }

        const cardSum = allCards.reduce((sum, card) =>
            sum + GAME_CONSTANTS.RANKS[card.rank], 0
        );

        let handType = 'High Card';
        let multiplier = GAME_CONSTANTS.HAND_MULTIPLIERS[handType];
        let components = null;

        if (rowType === 'back') {
            const result = this.evaluateBackRow(allCards);
            handType = result.handType;
            components = result.components;
        } else if (rowType === 'mid') {
            const result = this.evaluateMidRow(groups);
            handType = result.handType;
            components = result.components;
        } else if (rowType === 'front') {
            const result = this.evaluateFrontRow(groups);
            handType = result.handType;
            components = result.components;
        }

        multiplier = GAME_CONSTANTS.HAND_MULTIPLIERS[handType];
        const handPower = cardSum * multiplier;

        return {
            handType,
            handPower,
            cardSum,
            multiplier,
            cards: allCards,
            groups,
            components
        };
    }

    static evaluateBackRow(cards) {
        if (cards.length < 5) {
            return { handType: 'High Card', components: { cards } };
        }

        const sortedCards = [...cards].sort((a, b) =>
            GAME_CONSTANTS.RANKS[b.rank] - GAME_CONSTANTS.RANKS[a.rank]
        );

        const isFlush = this.checkFlush(sortedCards);
        const straightResult = this.checkStraight(sortedCards);

        if (isFlush && straightResult.isStraight && straightResult.highCard === 'A') {
            return { handType: 'Royal Flush', components: { cards: sortedCards } };
        }

        if (isFlush && straightResult.isStraight) {
            return { handType: 'Straight Flush', components: { cards: sortedCards } };
        }

        if (isFlush) {
            return { handType: 'Flush', components: { cards: sortedCards } };
        }

        if (straightResult.isStraight) {
            return { handType: 'Straight', components: { cards: sortedCards } };
        }

        return { handType: 'High Card', components: { cards: sortedCards } };
    }

    static evaluateMidRow(groups) {
        const tripsGroups = groups.filter(g => g.type === 'trips');
        const pairGroups = groups.filter(g => g.type === 'pair');

        let bestTrips = null;
        let bestPair = null;

        for (const group of tripsGroups) {
            if (group.cards.length === 3) {
                const rankGroups = this.getRankGroups(group.cards);
                if (rankGroups.trips) {
                    if (!bestTrips) {
                        bestTrips = { cards: rankGroups.trips, group };
                    }
                }
            }
        }

        for (const group of pairGroups) {
            if (group.cards.length === 2) {
                const rankGroups = this.getRankGroups(group.cards);
                if (rankGroups.pair) {
                    if (!bestPair) {
                        bestPair = { cards: rankGroups.pair, group };
                    }
                }
            }
        }

        if (bestTrips && bestPair) {
            return {
                handType: 'Full House',
                components: {
                    trips: bestTrips.cards,
                    pair: bestPair.cards
                }
            };
        }

        if (bestTrips) {
            return {
                handType: 'Three of a Kind',
                components: {
                    trips: bestTrips.cards,
                    kickers: []
                }
            };
        }

        const allCards = groups.flatMap(g => g.cards);
        const rankGroups = this.getRankGroups(allCards);

        if (rankGroups.pair) {
            return {
                handType: 'Pair',
                components: {
                    pair: rankGroups.pair,
                    kickers: rankGroups.kickers
                }
            };
        }

        return {
            handType: 'High Card',
            components: { cards: allCards }
        };
    }

    static evaluateFrontRow(groups) {
        const allCards = groups.flatMap(g => g.cards);
        const rankGroups = this.getRankGroups(allCards);

        if (rankGroups.pair) {
            return {
                handType: 'Pair',
                components: {
                    pair: rankGroups.pair,
                    kickers: rankGroups.kickers
                }
            };
        }

        return {
            handType: 'High Card',
            components: { cards: allCards }
        };
    }

    static checkFlush(cards) {
        if (cards.length < 5) return false;
        const firstSuit = cards[0].suit;
        return cards.every(card => card.suit === firstSuit);
    }

    static checkStraight(cards) {
        if (cards.length < 5) return { isStraight: false };

        const ranks = cards.map(card => GAME_CONSTANTS.RANKS[card.rank]);
        const uniqueRanks = [...new Set(ranks)].sort((a, b) => b - a);

        if (uniqueRanks.length < 5) return { isStraight: false };

        for (let i = 0; i <= uniqueRanks.length - 5; i++) {
            if (uniqueRanks[i] - uniqueRanks[i + 4] === 4) {
                return {
                    isStraight: true,
                    highCard: Object.keys(GAME_CONSTANTS.RANKS).find(
                        key => GAME_CONSTANTS.RANKS[key] === uniqueRanks[i]
                    )
                };
            }
        }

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
