import { GAME_CONSTANTS } from './GameConstants.js';
import { RowHandEvaluator } from './RowHandEvaluator.js';

export class CombatResolver {
    static resolveRowBattle(attackerRow, defenderRow, rowType) {
        const attackerEval = RowHandEvaluator.evaluateRowByGroups(attackerRow.cards, rowType);
        const defenderEval = RowHandEvaluator.evaluateRowByGroups(defenderRow.cards, rowType);

        const attackerScore = RowHandEvaluator.calculateRowScore(attackerEval, rowType);
        const defenderScore = RowHandEvaluator.calculateRowScore(defenderEval, rowType);

        const scoreDifference = attackerScore - defenderScore;

        let damage = 0;
        let cardsDestroyed = 0;
        let destructionTargets = [];

        if (attackerScore > defenderScore) {
            damage = Math.round(scoreDifference / GAME_CONSTANTS.DAMAGE_DIVISOR);
            cardsDestroyed = Math.floor(scoreDifference / GAME_CONSTANTS.DESTRUCTION_THRESHOLD);

            if (cardsDestroyed > 0) {
                const canDestroy = this.canDestroyHand(attackerEval.handType, defenderEval.handType);
                if (canDestroy) {
                    const defenderCardsArray = Object.values(defenderRow.cards);
                    destructionTargets = this.selectDestructionTargets(
                        defenderCardsArray,
                        defenderEval,
                        cardsDestroyed
                    );
                } else {
                    cardsDestroyed = 0;
                }
            }
        }

        const shield = Math.floor(attackerScore / GAME_CONSTANTS.SHIELD_DIVISOR);

        return {
            attackerScore,
            defenderScore,
            scoreDifference,
            damage,
            shield,
            cardsDestroyed,
            destructionTargets,
            attackerEval,
            defenderEval,
            winner: attackerScore > defenderScore ? 'attacker' : 'defender'
        };
    }

    static canDestroyHand(attackerHandType, defenderHandType) {
        const attackerLevel = GAME_CONSTANTS.HAND_HIERARCHY[attackerHandType];
        const defenderLevel = GAME_CONSTANTS.HAND_HIERARCHY[defenderHandType];

        // Pair cannot destroy Trips or higher
        if (attackerHandType === 'Pair' && defenderLevel >= 3) {
            return false;
        }

        // Trips can destroy Full House or lower
        if (attackerHandType === 'Three of a Kind' && defenderLevel <= 6) {
            return true;
        }

        // General rule: can destroy same level or lower
        return attackerLevel >= defenderLevel;
    }

    static selectDestructionTargets(defenderCards, defenderEval, cardsToDestroy) {
        const targets = [];
        const handType = defenderEval.handType;
        const components = defenderEval.components;

        // Handle null or missing components
        if (!components) {
            const sortedCards = [...defenderCards].sort((a, b) =>
                GAME_CONSTANTS.RANKS[b.rank] - GAME_CONSTANTS.RANKS[a.rank]
            );
            return sortedCards.slice(0, cardsToDestroy);
        }

        // Full House: allow targeting trips or pair block
        if (handType === 'Full House') {
            // For now, default to targeting the pair block
            // In a full implementation, player would choose
            const targetBlock = components.pair;
            const cardsToRemove = Math.min(cardsToDestroy, targetBlock.length);

            for (let i = 0; i < cardsToRemove; i++) {
                targets.push(targetBlock[i]);
            }
            return targets;
        }

        // Four of a Kind, Trips, Pairs: target highest-ranked cards
        if (components.quads) {
            const cardsToRemove = Math.min(cardsToDestroy, components.quads.length);
            targets.push(...components.quads.slice(0, cardsToRemove));
        } else if (components.trips) {
            const cardsToRemove = Math.min(cardsToDestroy, components.trips.length);
            targets.push(...components.trips.slice(0, cardsToRemove));
        } else if (components.pair) {
            const cardsToRemove = Math.min(cardsToDestroy, components.pair.length);
            targets.push(...components.pair.slice(0, cardsToRemove));
        } else {
            // For straights, flushes, high cards: target highest cards
            const sortedCards = [...defenderCards].sort((a, b) =>
                GAME_CONSTANTS.RANKS[b.rank] - GAME_CONSTANTS.RANKS[a.rank]
            );
            targets.push(...sortedCards.slice(0, cardsToDestroy));
        }

        return targets;
    }

    static applyDestruction(cards, destructionTargets) {
        return cards.filter(card =>
            !destructionTargets.some(target =>
                target.rank === card.rank && target.suit === card.suit
            )
        );
    }

    static resolveCombatPhase(playerRows, enemyRows) {
        const results = {
            front: null,
            mid: null,
            back: null,
            totalPlayerDamage: 0,
            totalEnemyDamage: 0,
            totalPlayerShield: 0,
            totalEnemyShield: 0
        };

        // Front row battles
        const frontBattle = this.resolveRowBattle(
            { cards: playerRows.front },
            { cards: enemyRows.front },
            'front'
        );
        results.front = frontBattle;

        if (frontBattle.winner === 'attacker') {
            results.totalEnemyDamage += frontBattle.damage;
            results.totalPlayerShield += frontBattle.shield;
        } else {
            results.totalPlayerDamage += frontBattle.damage;
            results.totalEnemyShield += frontBattle.shield;
        }

        // Mid row battles
        const midBattle = this.resolveRowBattle(
            { cards: playerRows.mid },
            { cards: enemyRows.mid },
            'mid'
        );
        results.mid = midBattle;

        if (midBattle.winner === 'attacker') {
            results.totalEnemyDamage += midBattle.damage;
            results.totalPlayerShield += midBattle.shield;
        } else {
            results.totalPlayerDamage += midBattle.damage;
            results.totalEnemyShield += midBattle.shield;
        }

        // Back row battles
        const backBattle = this.resolveRowBattle(
            { cards: playerRows.back },
            { cards: enemyRows.back },
            'back'
        );
        results.back = backBattle;

        if (backBattle.winner === 'attacker') {
            results.totalEnemyDamage += backBattle.damage;
            results.totalPlayerShield += backBattle.shield;
        } else {
            results.totalPlayerDamage += backBattle.damage;
            results.totalEnemyShield += backBattle.shield;
        }

        return results;
    }
}
