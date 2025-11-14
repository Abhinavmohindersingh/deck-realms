/**
 * CoinFlip - Interactive coin flip for turn order determination
 * Provides both Promise-based and callback-based APIs
 *
 * Usage:
 * 1. Promise API (original):
 *    const result = await coinFlip.show();
 *    // result = { playerWon: bool, playerGoesFirst: bool }
 *
 * 2. Callback API (DeckUI compatible):
 *    coinFlip.show((result) => {
 *      // result = { won: bool, turnOrder: 'first'|'second' }
 *    });
 */
export class CoinFlip {
  constructor() {
    this.modal = document.getElementById("coinFlipModal");
    this.spinningCoin = document.getElementById("spinningCoin");
    this.coinChoices = document.getElementById("coinFlipChoices");
    this.resultSection = document.getElementById("coinFlipResult");
    this.resultMessage = document.getElementById("resultMessage");
    this.turnChoices = document.getElementById("turnChoices");

    this.playerChoice = null;
    this.flipResult = null;
    this.resolveCallback = null;
    this.legacyCallback = null; // For DeckUI compatibility

    this.setupEventListeners();
  }

  setupEventListeners() {
    const choiceButtons = document.querySelectorAll(".coin-choice-btn");
    choiceButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const choice = e.currentTarget.dataset.choice;
        this.makeChoice(choice);
      });
    });

    const turnButtons = document.querySelectorAll(".turn-choice-btn");
    turnButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const turn = e.currentTarget.dataset.turn;
        this.selectTurn(turn);
      });
    });
  }

  /**
   * Show the coin flip modal
   * @param {Function} [callback] - Optional callback for legacy API
   * @returns {Promise|void} Returns Promise if no callback, void otherwise
   */
  show(callback) {
    // Dual API: Promise-based or callback-based
    if (typeof callback === "function") {
      // Callback API (DeckUI style)
      this.legacyCallback = callback;
      this.modal?.classList.remove("hidden");
      this.resetModal();
      this.startInitialSpin();
      return; // No Promise
    } else {
      // Promise API (original style)
      return new Promise((resolve) => {
        this.resolveCallback = resolve;
        this.modal?.classList.remove("hidden");
        this.resetModal();
        this.startInitialSpin();
      });
    }
  }

  hide() {
    this.modal?.classList.add("hidden");
  }

  resetModal() {
    if (this.coinChoices) {
      this.coinChoices.style.display = "flex";
    }
    this.resultSection?.classList.add("hidden");
    this.turnChoices?.classList.add("hidden");
    if (this.resultMessage) {
      this.resultMessage.className = "result-message";
    }
    this.playerChoice = null;
    this.flipResult = null;
  }

  startInitialSpin() {
    this.spinningCoin?.classList.remove("slowing-down");
    this.spinningCoin?.classList.add("spinning");
  }

  makeChoice(choice) {
    this.playerChoice = choice;

    if (this.coinChoices) {
      this.coinChoices.style.display = "none";
    }

    // Random flip result
    this.flipResult = Math.random() < 0.5 ? "spade" : "heart";

    this.performFlip();
  }

  performFlip() {
    this.spinningCoin?.classList.remove("spinning");

    const rotations = 1800; // 5 full rotations
    const finalRotation =
      this.flipResult === "spade" ? rotations : rotations + 180;

    if (this.spinningCoin) {
      this.spinningCoin.style.animation = "none";

      setTimeout(() => {
        this.spinningCoin.style.transform = `rotateY(${finalRotation}deg)`;
        this.spinningCoin.style.transition =
          "transform 2s cubic-bezier(0.25, 0.1, 0.25, 1)";
      }, 50);
    }

    setTimeout(() => {
      this.showResult();
    }, 2100);
  }

  showResult() {
    const didWin = this.playerChoice === this.flipResult;

    this.resultSection?.classList.remove("hidden");

    if (didWin) {
      // Player won - let them choose turn order
      if (this.resultMessage) {
        this.resultMessage.textContent = `It's ${this.flipResult === "spade" ? "♠ Spades" : "♥ Hearts"}! You won the flip!`;
        this.resultMessage.classList.add("win");
      }

      setTimeout(() => {
        this.turnChoices?.classList.remove("hidden");
      }, 500);
    } else {
      // Player lost - enemy goes first
      if (this.resultMessage) {
        this.resultMessage.textContent = `It's ${this.flipResult === "spade" ? "♠ Spades" : "♥ Hearts"}! You lost the flip.`;
        this.resultMessage.classList.add("lose");
      }

      setTimeout(() => {
        if (this.resultMessage) {
          this.resultMessage.textContent += "\n\nOpponent chooses to go first.";
        }

        setTimeout(() => {
          this.hide();
          this.resolveFlip({
            playerWon: false,
            playerGoesFirst: false,
          });
        }, 2000);
      }, 1500);
    }
  }

  selectTurn(turn) {
    const playerGoesFirst = turn === "player";

    this.hide();
    this.resolveFlip({
      playerWon: true,
      playerGoesFirst,
    });
  }

  /**
   * Resolve the flip with both API formats
   * @param {Object} result - { playerWon: bool, playerGoesFirst: bool }
   */
  resolveFlip(result) {
    // Promise API (original)
    if (this.resolveCallback) {
      this.resolveCallback(result);
      this.resolveCallback = null;
    }

    // Callback API (DeckUI compatible)
    if (this.legacyCallback) {
      // Transform to legacy format
      const legacyResult = {
        won: result.playerWon,
        turnOrder: result.playerGoesFirst ? "first" : "second",
        // Bonus fields for compatibility
        playerWon: result.playerWon,
        playerGoesFirst: result.playerGoesFirst,
      };
      this.legacyCallback(legacyResult);
      this.legacyCallback = null;
    }
  }
}
