import { GAME_CONFIG, FACTION_NAMES } from './gameConstants.js';
import { PackOpening } from './PackOpening.js';

export class DeckUI {
    constructor(deckManager) {
        this.deckManager = deckManager;
        this.packOpening = new PackOpening(deckManager);
        this.currentFaction = null;
        this.selectedCards = new Set();
        this.isSelectionMode = false;

        this.initializeElements();
        this.bindEvents();
        this.updateAllFactionCounters();
        this.updatePlayerProfile();
    }
    
    initializeElements() {
        // Main navigation elements
        this.gameInterface = document.getElementById('gameInterface');

        // Management system elements
        this.factionSelect = document.getElementById('factionSelect');
        this.currentFactionTitle = document.getElementById('currentFactionTitle');
        this.currentFactionSymbol = document.getElementById('currentFactionSymbol');
        this.deckCount = document.getElementById('deckCount');
        this.currentDeck = document.getElementById('currentDeck');
        this.cardCollection = document.getElementById('cardCollection');
        this.generateCardsBtn = document.getElementById('generateCardsBtn');
        this.addAllCardsBtn = document.getElementById('addAllCardsBtn');
        this.sortFilter = document.getElementById('sortFilter');
        this.selectedCardStats = document.getElementById('selectedCardStats');
        this.cardActions = document.getElementById('cardActions');
        this.moveToDeckBtn = document.getElementById('moveToDeckBtn');
        this.moveToCollectionBtn = document.getElementById('moveToCollectionBtn');
        this.promoteCardBtn = document.getElementById('promoteCardBtn');
        
        // Shop elements
        this.shopBtn = document.getElementById('shopBtn');
        this.shopModal = document.getElementById('shopModal');
        this.closeShopBtn = document.getElementById('closeShopBtn');
        this.buyPackBtn = document.getElementById('buyPackBtn');
        this.consoleBuyPackBtn = document.getElementById('consoleBuyPackBtn');
        this.consoleBuySingleBtn = document.getElementById('consoleBuySingleBtn');
        this.consoleBuy5Btn = document.getElementById('consoleBuy5Btn');
        this.consoleBuy10Btn = document.getElementById('consoleBuy10Btn');

        // Pack opening modal elements
        this.packOpeningModal = document.getElementById('packOpeningModal');
        this.cardPack = document.getElementById('cardPack');
        this.cardRevealGrid = document.getElementById('cardRevealGrid');
        this.packDoneBtn = document.getElementById('packDoneBtn');
        
        // Faction counters
        this.factionCounters = {
            HEARTS: document.getElementById('heartsQuickCount'),
            DIAMONDS: document.getElementById('diamondsQuickCount'),
            CLUBS: document.getElementById('clubsQuickCount'),
            SPADES: document.getElementById('spadesQuickCount')
        };

        // Ante selector elements
        this.anteValue = document.getElementById('anteValue');
        this.anteUp = document.getElementById('anteUp');
        this.anteDown = document.getElementById('anteDown');
    }
    
    bindEvents() {
        // Management system events
        this.factionSelect?.addEventListener('change', () => this.selectFaction(this.factionSelect.value));
        this.generateCardsBtn?.addEventListener('click', () => this.generateCards());
        this.addAllCardsBtn?.addEventListener('click', () => this.toggleSelectAllCards());
        this.sortFilter?.addEventListener('change', () => this.updateCollectionDisplay());
        this.moveToDeckBtn?.addEventListener('click', () => this.moveSelectedCardToDeck());
        this.moveToCollectionBtn?.addEventListener('click', () => this.moveSelectedCardToCollection());

        // Ante selector events
        this.anteUp?.addEventListener('click', () => this.adjustAnte(100));
        this.anteDown?.addEventListener('click', () => this.adjustAnte(-100));
        this.promoteCardBtn?.addEventListener('click', () => this.promoteSelectedCard());

        // Shop events
        this.shopBtn?.addEventListener('click', () => this.showShop());
        this.closeShopBtn?.addEventListener('click', () => this.hideShop());
        this.buyPackBtn?.addEventListener('click', () => this.buyPack());
        this.consoleBuyPackBtn?.addEventListener('click', () => this.buyPack());
        this.consoleBuySingleBtn?.addEventListener('click', () => this.buyCards(1));
        this.consoleBuy5Btn?.addEventListener('click', () => this.buyCards(5));
        this.consoleBuy10Btn?.addEventListener('click', () => this.buyCards(10));

        // Initialize with Hearts faction
        this.selectFaction('HEARTS');
        this.updateOverallBattleAnte();
    }

    switchToSystem(systemName) {
        // Handle faction background videos
        const factionVideos = {
            HEARTS: document.getElementById('heartsBackgroundVideo'),
            DIAMONDS: document.getElementById('diamondsBackgroundVideo'),
            CLUBS: document.getElementById('clubsBackgroundVideo'),
            SPADES: document.getElementById('spadesBackgroundVideo')
        };

        if (this.currentFaction) {
            const currentVideo = factionVideos[this.currentFaction];
            if (currentVideo) {
                currentVideo.classList.remove('hidden');
                currentVideo.classList.add('active');
                currentVideo.play().catch(err => console.log('Video autoplay prevented'));
            }
        }
    }
    // Management System Methods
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

        // Update Battle Console faction indicator
        const currentFactionIndicator = document.getElementById('currentFactionIndicator');
        if (currentFactionIndicator) {
            currentFactionIndicator.textContent = faction;
        }

        // Apply faction data attribute for CSS theming
        const manageInterface = document.querySelector('.manage-interface');
        if (manageInterface) {
            manageInterface.setAttribute('data-faction', faction);
        }

        // Toggle faction background videos
        const factionVideos = {
            HEARTS: document.getElementById('heartsBackgroundVideo'),
            DIAMONDS: document.getElementById('diamondsBackgroundVideo'),
            CLUBS: document.getElementById('clubsBackgroundVideo'),
            SPADES: document.getElementById('spadesBackgroundVideo')
        };

        const detailsPanel = document.getElementById('detailsPanel');
        const idleVideos = {
            HEARTS: detailsPanel?.querySelector('.hearts-idle'),
            DIAMONDS: detailsPanel?.querySelector('.diamonds-idle'),
            CLUBS: detailsPanel?.querySelector('.clubs-idle'),
            SPADES: detailsPanel?.querySelector('.spades-idle')
        };

        // Hide all videos first
        Object.values(factionVideos).forEach(video => {
            if (video) {
                video.classList.remove('active');
                video.classList.add('hidden');
            }
        });

        Object.values(idleVideos).forEach(video => {
            if (video) {
                video.classList.remove('active');
                video.classList.add('hidden');
            }
        });

        // Show videos for selected faction
        const bgVideo = factionVideos[faction];
        const idleVideo = idleVideos[faction];

        if (bgVideo) {
            bgVideo.classList.remove('hidden');
            bgVideo.classList.add('active');
            bgVideo.play().catch(err => console.log('Video autoplay prevented'));
        }

        if (idleVideo) {
            idleVideo.classList.remove('hidden');
            idleVideo.classList.add('active');
            idleVideo.play().catch(err => console.log('Video autoplay prevented'));
        }

        this.updateDeckDisplay();
        this.updateCollectionDisplay();
        this.updateGenerateButton();
        this.updateAnteDisplay();
        this.clearCardSelection();
    }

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
        const heartsAnte = this.deckManager.getAnte('HEARTS');
        const diamondsAnte = this.deckManager.getAnte('DIAMONDS');
        const clubsAnte = this.deckManager.getAnte('CLUBS');
        const spadesAnte = this.deckManager.getAnte('SPADES');

        const totalAnte = heartsAnte + diamondsAnte + clubsAnte + spadesAnte;
        const averageAnte = Math.floor(totalAnte / 4);

        // Update overall battle ante display
        const overallAnteDisplay = document.getElementById('overallBattleAnte');
        if (overallAnteDisplay) {
            overallAnteDisplay.textContent = averageAnte.toLocaleString();
        }

        // Update individual deck ante chips
        const heartsChip = document.getElementById('heartsAnteChip');
        const diamondsChip = document.getElementById('diamondsAnteChip');
        const clubsChip = document.getElementById('clubsAnteChip');
        const spadesChip = document.getElementById('spadesAnteChip');

        if (heartsChip) heartsChip.textContent = `♥ ${heartsAnte.toLocaleString()}`;
        if (diamondsChip) diamondsChip.textContent = `♦ ${diamondsAnte.toLocaleString()}`;
        if (clubsChip) clubsChip.textContent = `♣ ${clubsAnte.toLocaleString()}`;
        if (spadesChip) spadesChip.textContent = `♠ ${spadesAnte.toLocaleString()}`;
    }
    
    updateDeckDisplay() {
        if (!this.currentFaction || !this.currentDeck) return;
        
        const deckStructure = this.deckManager.getDeckStructure(this.currentFaction);
        const deckStats = this.deckManager.getDeckStats(this.currentFaction);
        const ranks = Object.keys(GAME_CONFIG.RANKS);
        
        // Update deck count
        if (this.deckCount) {
            this.deckCount.textContent = `${deckStats.totalCards}/52`;
        }
        
        // Update completion bar
        const completionFill = document.getElementById('completionFill');
        if (completionFill) {
            const percentage = (deckStats.totalCards / 52) * 100;
            completionFill.style.width = `${percentage}%`;
        }
        
        // Clear and populate deck grid
        this.currentDeck.innerHTML = '';
        
        if (deckStats.totalCards === 0) {
            this.currentDeck.innerHTML = `
                <div class="empty-deck">
                    <h4>Empty Deck</h4>
                    <p>Add cards from your collection to build this deck</p>
                </div>
            `;
            return;
        }
        
        // Display cards in rank rows with council columns
        ranks.forEach(rank => {
            const rankGroup = document.createElement('div');
            rankGroup.className = 'rank-row';
            
            const rankLabel = document.createElement('div');
            rankLabel.className = 'rank-label';
            rankLabel.textContent = rank;
            rankGroup.appendChild(rankLabel);
            
            const councilSlots = document.createElement('div');
            councilSlots.className = 'council-slots';
            
            Object.keys(GAME_CONFIG.COUNCILS).forEach(council => {
                const card = deckStructure[rank][council];
                if (card) {
                    const cardElement = this.createCardElement(card.getDisplayInfo(), 'deck');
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
        
        this.cardCollection.innerHTML = '';
        
        if (sortedCollection.length === 0) {
            this.cardCollection.innerHTML = `
                <div class="empty-collection">
                    <h4>No Cards in Collection</h4>
                    <p>Generate cards or buy packs to start building your collection</p>
                </div>
            `;
            return;
        }
        
        sortedCollection.forEach(card => {
            const cardElement = this.createCardElement(card, 'collection');
            this.cardCollection.appendChild(cardElement);
        });
    }
    
    createCardElement(card, location) {
        const cardEl = document.createElement('div');
        const isSelected = this.selectedCards.has(card.id);
        cardEl.className = `card-item ${this.currentFaction.toLowerCase()} ${location} ${isSelected ? 'card-selected' : ''}`;
        cardEl.dataset.cardId = card.id;

        const faction = GAME_CONFIG.FACTIONS[this.currentFaction];

        cardEl.innerHTML = `
            ${location === 'collection' ? `<div class="card-checkbox ${isSelected ? 'checked' : ''}"><span class="checkbox-icon">${isSelected ? '✓' : ''}</span></div>` : ''}
            <div class="card-header">
                <span class="card-rank">${card.rank}</span>
                <span class="card-suit" style="color: ${faction.color}">${faction.symbol}</span>
            </div>
            <div class="card-body">
                <div class="card-council">${card.council}</div>
                <div class="card-promotion">${card.promotionLevel}</div>
                <div class="card-stars">${'⭐'.repeat(card.stars || 0)}</div>
            </div>
        `;

        cardEl.addEventListener('click', (e) => {
            if (location === 'collection') {
                // Check if clicking on checkbox area or if in selection mode
                const clickedCheckbox = e.target.closest('.card-checkbox');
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
        const slotEl = document.createElement('div');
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
    
    toggleCardSelection(cardId) {
        const isSelected = this.selectedCards.has(cardId);

        if (isSelected) {
            this.selectedCards.delete(cardId);
        } else {
            this.selectedCards.add(cardId);
        }

        // Update only the specific card's visual state
        const cardElement = this.cardCollection.querySelector(`[data-card-id="${cardId}"]`);
        if (cardElement) {
            if (isSelected) {
                cardElement.classList.remove('card-selected');
                const checkbox = cardElement.querySelector('.card-checkbox');
                if (checkbox) {
                    checkbox.classList.remove('checked');
                    checkbox.querySelector('.checkbox-icon').textContent = '';
                }
            } else {
                cardElement.classList.add('card-selected');
                const checkbox = cardElement.querySelector('.card-checkbox');
                if (checkbox) {
                    checkbox.classList.add('checked');
                    checkbox.querySelector('.checkbox-icon').textContent = '✓';
                }
            }
        }

        if (this.selectedCards.size === 0) {
            this.isSelectionMode = false;
            this.addAllCardsBtn.innerHTML = '<span class="btn-icon">☑️</span>Select All';
        }
    }

    selectCard(card) {
        this.selectedCard = card;
        this.showCardDetails(card);

        // Update card actions visibility
        if (this.cardActions) {
            this.cardActions.style.display = 'flex';
        }

        // Update button states
        const isInDeck = this.isCardInDeck(card.id);
        
        if (this.moveToDeckBtn) {
            this.moveToDeckBtn.style.display = isInDeck ? 'none' : 'flex';
        }
        if (this.moveToCollectionBtn) {
            this.moveToCollectionBtn.style.display = isInDeck ? 'flex' : 'none';
        }
        if (this.promoteCardBtn) {
            this.promoteCardBtn.style.display = card.canPromote ? 'flex' : 'none';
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
                                    <div class="detail-card-stars">${'⭐'.repeat(card.stars || 0)}</div>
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
                ${card.canPromote ? '<div class="promote-indicator">Ready to Promote!</div>' : ''}
            </div>
        `;

        const flipCardBtn = document.getElementById('flipCardBtn');
        const flipCard = document.getElementById('flipCard');

        if (flipCardBtn && flipCard) {
            flipCardBtn.addEventListener('click', () => {
                flipCard.classList.toggle('flipped');
            });
        }
    }
    
    clearCardSelection() {
        this.selectedCard = null;
        
        if (this.selectedCardStats) {
            this.selectedCardStats.innerHTML = `
                <div class="no-selection">
                    <h4>Select a Card</h4>
                    <p>Click on any card to view detailed information</p>
                </div>
            `;
        }
        
        if (this.cardActions) {
            this.cardActions.style.display = 'none';
        }
    }
    
    isCardInDeck(cardId) {
        const deckStructure = this.deckManager.getDeckStructure(this.currentFaction);
        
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
    
    moveSelectedCardToDeck() {
        if (!this.selectedCard) return;

        try {
            this.deckManager.addCardToDeck(this.currentFaction, this.selectedCard.id);
            this.updateDeckDisplay();
            this.updateCollectionDisplay();
            this.updateAllFactionCounters();
            this.clearCardSelection();
            this.showMessage('Card added to deck!', 'success');
        } catch (error) {
            this.showMessage(error.message, 'error');
        }
    }

    toggleSelectAllCards() {
        if (!this.isSelectionMode) {
            this.isSelectionMode = true;
            const collection = this.deckManager.getCollection(this.currentFaction);
            collection.forEach(card => this.selectedCards.add(card.id));

            this.addAllCardsBtn.innerHTML = '<span class="btn-icon">➕</span>Add All';

            // Update all card checkboxes visually without redrawing
            collection.forEach(card => {
                const cardElement = this.cardCollection.querySelector(`[data-card-id="${card.id}"]`);
                if (cardElement) {
                    cardElement.classList.add('card-selected');
                    const checkbox = cardElement.querySelector('.card-checkbox');
                    if (checkbox) {
                        checkbox.classList.add('checked');
                        checkbox.querySelector('.checkbox-icon').textContent = '✓';
                    }
                }
            });

            this.showMessage(`${this.selectedCards.size} cards selected`, 'info');
        } else {
            this.addSelectedCardsToDeck();
        }
    }

    addSelectedCardsToDeck() {
        if (!this.currentFaction || this.selectedCards.size === 0) return;

        let addedCount = 0;
        let skippedCount = 0;

        this.selectedCards.forEach(cardId => {
            try {
                this.deckManager.addCardToDeck(this.currentFaction, cardId);
                addedCount++;
            } catch (error) {
                skippedCount++;
            }
        });

        this.selectedCards.clear();
        this.isSelectionMode = false;
        this.addAllCardsBtn.innerHTML = '<span class="btn-icon">☑️</span>Select All';

        this.updateDeckDisplay();
        this.updateCollectionDisplay();
        this.updateAllFactionCounters();
        this.clearCardSelection();

        if (addedCount > 0) {
            this.showMessage(`Added ${addedCount} cards to deck! ${skippedCount > 0 ? `(${skippedCount} already in deck)` : ''}`, 'success');
        } else {
            this.showMessage('All selected cards are already in the deck!', 'info');
        }
    }
    
    moveSelectedCardToCollection() {
        if (!this.selectedCard) return;
        
        try {
            this.deckManager.removeCardFromDeck(this.currentFaction, this.selectedCard.id);
            this.updateDeckDisplay();
            this.updateCollectionDisplay();
            this.updateAllFactionCounters();
            this.clearCardSelection();
            this.showMessage('Card removed from deck!', 'success');
        } catch (error) {
            this.showMessage(error.message, 'error');
        }
    }
    
    promoteSelectedCard() {
        if (!this.selectedCard) return;
        
        try {
            const success = this.deckManager.promoteCard(this.selectedCard.id);
            if (success) {
                this.updateDeckDisplay();
                this.updateCollectionDisplay();
                this.showCardDetails(this.deckManager.getCard(this.selectedCard.id).getDisplayInfo());
                this.showMessage('Card promoted!', 'success');
            }
        } catch (error) {
            this.showMessage(error.message, 'error');
        }
    }
    
    generateCards() {
        if (!this.currentFaction) return;
        
        try {
            const cards = this.deckManager.generateCards(this.currentFaction, 20);
            this.updateCollectionDisplay();
            this.updateAllFactionCounters();
            this.updateGenerateButton();
            this.showMessage(`Generated ${cards.length} new cards!`, 'success');
        } catch (error) {
            this.showMessage(error.message, 'error');
        }
    }
    
    updateGenerateButton() {
        if (!this.currentFaction || !this.generateCardsBtn) return;
        
        const canGenerate = this.deckManager.canGenerateCards(this.currentFaction);
        this.generateCardsBtn.disabled = !canGenerate;
        
        if (canGenerate) {
            this.generateCardsBtn.innerHTML = '<span class="btn-icon">+</span>Generate';
            this.generateCardsBtn.style.opacity = '1';
        } else {
            this.generateCardsBtn.innerHTML = '<span class="btn-icon">✓</span>Generated';
            this.generateCardsBtn.style.opacity = '0.5';
        }
    }
    
    sortCollection(collection) {
        const sortBy = this.sortFilter?.value || 'rank';
        
        return [...collection].sort((a, b) => {
            switch (sortBy) {
                case 'rank':
                    return Object.keys(GAME_CONFIG.RANKS).indexOf(a.rank) - Object.keys(GAME_CONFIG.RANKS).indexOf(b.rank);
                case 'council':
                    return a.council.localeCompare(b.council);
                case 'promotion':
                    return (b.stars || 0) - (a.stars || 0);
                case 'xp':
                    return (b.xp || 0) - (a.xp || 0);
                default:
                    return 0;
            }
        });
    }
    
    updateAllFactionCounters() {
        FACTION_NAMES.forEach(faction => {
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

        const bankrollEl = document.querySelector('.bankroll');
        const xpEl = document.querySelector('.xp');

        if (bankrollEl) {
            bankrollEl.textContent = `${profile.bankroll.toLocaleString()}`;
        }
        if (xpEl) {
            xpEl.textContent = `${profile.xp.toLocaleString()} XP`;
        }
    }
    
    // Shop Methods
    showShop() {
        this.shopModal?.classList.remove('hidden');
        this.updatePlayerProfile();
    }
    
    hideShop() {
        this.shopModal?.classList.add('hidden');
    }
    
    buyPack() {
        try {
            const result = this.deckManager.buyCardPack(true);
            this.updateCollectionDisplay();
            this.updateAllFactionCounters();
            this.updatePlayerProfile();
            this.hideShop();

            const factionCounts = {};
            result.cards.forEach(card => {
                const factionName = GAME_CONFIG.FACTIONS[card.faction].name;
                factionCounts[factionName] = (factionCounts[factionName] || 0) + 1;
            });

            const factionBreakdown = Object.entries(factionCounts)
                .map(([faction, count]) => `${count} ${faction}`)
                .join(', ');

            this.showMessage(`Pack opened! Got ${result.cards.length} cards: ${factionBreakdown}`, 'success');
        } catch (error) {
            this.showMessage(error.message, 'error');
        }
    }

    confirmReset() {
        if (confirm('⚠️ WARNING: This will delete ALL your decks, cards, and progress!\n\nAre you absolutely sure you want to reset everything?')) {
            this.deckManager.resetData();
            this.updateDeckDisplay();
            this.updateCollectionDisplay();
            this.updateAllFactionCounters();
            this.updatePlayerProfile();
            this.showMessage('All data has been reset!', 'info');
            location.reload();
        }
    }
    
    showMessage(message, type = 'info') {
        const messageEl = document.createElement('div');
        messageEl.className = `message ${type}`;
        messageEl.textContent = message;
        
        Object.assign(messageEl.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '10px',
            color: 'white',
            fontWeight: '600',
            zIndex: '9999',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease'
        });
        
        if (type === 'success') {
            messageEl.style.background = 'linear-gradient(45deg, #4ecdc4, #45b7d1)';
        } else if (type === 'error') {
            messageEl.style.background = 'linear-gradient(45deg, #ff6b6b, #ff4757)';
        } else {
            messageEl.style.background = 'linear-gradient(45deg, #ffa726, #ff9f43)';
        }
        
        document.body.appendChild(messageEl);
        
        setTimeout(() => {
            messageEl.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            messageEl.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(messageEl);
            }, 300);
        }, 3000);
    }

    buyCards(count) {
        const result = this.packOpening.buyCards(count);

        if (!result.success) {
            this.showMessage(result.message, 'error');
            return;
        }

        const originalClose = this.packOpening.closePackOpening.bind(this.packOpening);
        this.packOpening.closePackOpening = () => {
            const cardCount = originalClose();
            this.updateCollectionDisplay();
            this.updateAllFactionCounters();
            this.updatePlayerProfile();
            this.showMessage(`Collected ${cardCount} card${cardCount !== 1 ? 's' : ''}!`, 'success');
            this.packOpening.closePackOpening = originalClose;
        };

        this.updatePlayerProfile();
    }
}