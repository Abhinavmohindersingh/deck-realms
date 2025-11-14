export class Card {
    constructor(faction, rank, suit) {
        this.faction = faction;
        this.rank = rank;
        this.suit = suit;
        this.power = this.calculateBasePower();
    }

    calculateBasePower() {
        const rankValues = {
            '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10,
            'J': 11, 'Q': 12, 'K': 13, 'A': 14
        };
        return rankValues[this.rank] || 0;
    }

    getPower() {
        return this.power;
    }
}
