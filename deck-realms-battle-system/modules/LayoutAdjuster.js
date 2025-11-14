import { LayoutConfig, applyLayoutConfig } from './LayoutConfig.js';

export class LayoutAdjuster {
    constructor() {
        this.currentConfig = JSON.parse(JSON.stringify(LayoutConfig));
        this.panel = null;
        this.currentPlayerRow = 'frontRow';
        this.currentEnemyRow = 'frontRow';
    }

    init() {
        this.createAdjusterPanel();
        this.attachKeyboardShortcuts();
        console.log('Layout Adjuster initialized! Press Ctrl+L to toggle panel');
    }

    createAdjusterPanel() {
        const panel = document.createElement('div');
        panel.id = 'layoutAdjusterPanel';
        panel.className = 'layout-adjuster-panel hidden';

        panel.innerHTML = `
            <div class="adjuster-header">
                <h3>⚙️ Layout Adjuster</h3>
                <button class="adjuster-close" onclick="window.layoutAdjuster.toggle()">✕</button>
            </div>
            <div class="adjuster-tabs">
                <button class="adjuster-tab active" data-tab="cards">Card Slots</button>
                <button class="adjuster-tab" data-tab="player">Player Rows</button>
                <button class="adjuster-tab" data-tab="enemy">Enemy Rows</button>
                <button class="adjuster-tab" data-tab="other">Other</button>
            </div>
            <div class="adjuster-content">
                <div class="adjuster-tab-content active" data-tab="cards">
                    <div class="adjuster-group">
                        <label>Card Width: <span id="cardWidth-value">56</span>px</label>
                        <input type="range" id="cardWidth" min="40" max="100" value="56" step="2">
                    </div>
                    <div class="adjuster-group">
                        <label>Card Height: <span id="cardHeight-value">70</span>px</label>
                        <input type="range" id="cardHeight" min="50" max="120" value="70" step="2">
                    </div>
                    <div class="adjuster-group">
                        <label>Card Scale: <span id="cardScale-value">1.0</span>x</label>
                        <input type="range" id="cardScale" min="0.5" max="2.0" value="1.0" step="0.05">
                    </div>
                </div>

                <div class="adjuster-tab-content" data-tab="player">
                    <div class="row-selector">
                        <button class="row-btn active" data-row="frontRow">Front Row</button>
                        <button class="row-btn" data-row="midRow">Mid Row</button>
                        <button class="row-btn" data-row="backRow">Back Row</button>
                    </div>
                    <div class="adjuster-group">
                        <label>Offset Y (Up/Down): <span id="playerOffsetY-value">0</span>px</label>
                        <input type="range" id="playerOffsetY" min="-100" max="100" value="0" step="2">
                    </div>
                    <div class="adjuster-group">
                        <label>Offset X (Left/Right): <span id="playerOffsetX-value">0</span>px</label>
                        <input type="range" id="playerOffsetX" min="-100" max="100" value="0" step="2">
                    </div>
                    <div class="adjuster-group">
                        <label>Scale (Height): <span id="playerScale-value">1.0</span>x</label>
                        <input type="range" id="playerScale" min="0.5" max="2.0" value="1.0" step="0.05">
                    </div>
                    <div class="adjuster-group">
                        <label>Scale X (Width): <span id="playerScaleX-value">1.0</span>x</label>
                        <input type="range" id="playerScaleX" min="0.5" max="3.0" value="1.0" step="0.05">
                    </div>
                </div>

                <div class="adjuster-tab-content" data-tab="enemy">
                    <div class="row-selector">
                        <button class="row-btn active" data-row="frontRow">Front Row</button>
                        <button class="row-btn" data-row="midRow">Mid Row</button>
                        <button class="row-btn" data-row="backRow">Back Row</button>
                    </div>
                    <div class="adjuster-group">
                        <label>Offset Y (Up/Down): <span id="enemyOffsetY-value">0</span>px</label>
                        <input type="range" id="enemyOffsetY" min="-100" max="100" value="0" step="2">
                    </div>
                    <div class="adjuster-group">
                        <label>Offset X (Left/Right): <span id="enemyOffsetX-value">0</span>px</label>
                        <input type="range" id="enemyOffsetX" min="-100" max="100" value="0" step="2">
                    </div>
                    <div class="adjuster-group">
                        <label>Scale (Height): <span id="enemyScale-value">1.0</span>x</label>
                        <input type="range" id="enemyScale" min="0.5" max="2.0" value="1.0" step="0.05">
                    </div>
                    <div class="adjuster-group">
                        <label>Scale X (Width): <span id="enemyScaleX-value">1.0</span>x</label>
                        <input type="range" id="enemyScaleX" min="0.5" max="3.0" value="1.0" step="0.05">
                    </div>
                </div>

                <div class="adjuster-tab-content" data-tab="other">
                    <div class="adjuster-group">
                        <label>Battlefield Scale: <span id="battlefieldScale-value">1.0</span>x</label>
                        <input type="range" id="battlefieldScale" min="0.5" max="1.5" value="1.0" step="0.05">
                    </div>
                    <div class="adjuster-group">
                        <label>Player Hand Offset Y: <span id="handOffsetY-value">0</span>px</label>
                        <input type="range" id="handOffsetY" min="-50" max="100" value="0" step="2">
                    </div>
                    <div class="adjuster-group">
                        <label>Battle Row Gap: <span id="rowGap-value">8</span>px</label>
                        <input type="range" id="rowGap" min="4" max="32" value="8" step="2">
                    </div>
                </div>
            </div>
            <div class="adjuster-actions">
                <button class="adjuster-btn reset" onclick="window.layoutAdjuster.reset()">Reset All</button>
                <button class="adjuster-btn export" onclick="window.layoutAdjuster.exportConfig()">Export Config</button>
                <button class="adjuster-btn copy" onclick="window.layoutAdjuster.copyToClipboard()">Copy Values</button>
            </div>
        `;

        document.body.appendChild(panel);
        this.panel = panel;

        this.attachEventListeners();
        this.loadCurrentValues();
    }

    attachEventListeners() {
        const tabs = this.panel.querySelectorAll('.adjuster-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchTab(tabName);
            });
        });

        const sliders = this.panel.querySelectorAll('input[type="range"]');
        sliders.forEach(slider => {
            slider.addEventListener('input', (e) => {
                this.handleSliderChange(e.target);
            });
        });

        const rowButtons = this.panel.querySelectorAll('.row-btn');
        rowButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchRow(e.target);
            });
        });
    }

    attachKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'l') {
                e.preventDefault();
                this.toggle();
            }
        });
    }

    switchTab(tabName) {
        this.panel.querySelectorAll('.adjuster-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });
        this.panel.querySelectorAll('.adjuster-tab-content').forEach(content => {
            content.classList.toggle('active', content.dataset.tab === tabName);
        });
    }

    switchRow(button) {
        const parent = button.parentElement;
        parent.querySelectorAll('.row-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        button.classList.add('active');

        const tabContent = parent.closest('[data-tab]');
        const side = tabContent.dataset.tab;
        const row = button.dataset.row;

        if (side === 'player') {
            this.currentPlayerRow = row;
        } else if (side === 'enemy') {
            this.currentEnemyRow = row;
        }

        this.loadRowValues(side, row);
    }

    loadRowValues(side, row) {
        const config = this.currentConfig[side][row];

        const updateSlider = (id, value) => {
            const slider = document.getElementById(id);
            const valueSpan = document.getElementById(`${id}-value`);
            if (slider) {
                slider.value = value;
                if (valueSpan) valueSpan.textContent = value;
            }
        };

        updateSlider(`${side}OffsetY`, config.offsetY || 0);
        updateSlider(`${side}OffsetX`, config.offsetX || 0);
        updateSlider(`${side}Scale`, config.scale || 1.0);
        updateSlider(`${side}ScaleX`, config.scaleX || 1.0);
    }

    loadCurrentValues() {
        document.getElementById('cardWidth').value = this.currentConfig.cardSlots.width;
        document.getElementById('cardWidth-value').textContent = this.currentConfig.cardSlots.width;

        document.getElementById('cardHeight').value = this.currentConfig.cardSlots.height;
        document.getElementById('cardHeight-value').textContent = this.currentConfig.cardSlots.height;

        document.getElementById('cardScale').value = this.currentConfig.cardSlots.scale;
        document.getElementById('cardScale-value').textContent = this.currentConfig.cardSlots.scale;

        this.loadRowValues('player', this.currentPlayerRow);
        this.loadRowValues('enemy', this.currentEnemyRow);

        document.getElementById('battlefieldScale').value = this.currentConfig.battlefield.scale;
        document.getElementById('battlefieldScale-value').textContent = this.currentConfig.battlefield.scale;

        document.getElementById('handOffsetY').value = this.currentConfig.playerHand.offsetY;
        document.getElementById('handOffsetY-value').textContent = this.currentConfig.playerHand.offsetY;

        document.getElementById('rowGap').value = this.currentConfig.battleRows.gap;
        document.getElementById('rowGap-value').textContent = this.currentConfig.battleRows.gap;
    }

    handleSliderChange(slider) {
        const id = slider.id;
        const value = parseFloat(slider.value);
        const valueSpan = document.getElementById(`${id}-value`);
        if (valueSpan) {
            valueSpan.textContent = value;
        }

        if (id === 'cardWidth') {
            this.currentConfig.cardSlots.width = value;
        } else if (id === 'cardHeight') {
            this.currentConfig.cardSlots.height = value;
        } else if (id === 'cardScale') {
            this.currentConfig.cardSlots.scale = value;
        } else if (id.startsWith('player')) {
            const row = this.currentPlayerRow;

            if (id === 'playerOffsetY') this.currentConfig.player[row].offsetY = value;
            else if (id === 'playerOffsetX') this.currentConfig.player[row].offsetX = value;
            else if (id === 'playerScale') this.currentConfig.player[row].scale = value;
            else if (id === 'playerScaleX') this.currentConfig.player[row].scaleX = value;
        } else if (id.startsWith('enemy')) {
            const row = this.currentEnemyRow;

            if (id === 'enemyOffsetY') this.currentConfig.enemy[row].offsetY = value;
            else if (id === 'enemyOffsetX') this.currentConfig.enemy[row].offsetX = value;
            else if (id === 'enemyScale') this.currentConfig.enemy[row].scale = value;
            else if (id === 'enemyScaleX') this.currentConfig.enemy[row].scaleX = value;
        } else if (id === 'battlefieldScale') {
            this.currentConfig.battlefield.scale = value;
        } else if (id === 'handOffsetY') {
            this.currentConfig.playerHand.offsetY = value;
        } else if (id === 'rowGap') {
            this.currentConfig.battleRows.gap = value;
        }

        applyLayoutConfig(this.currentConfig);
    }

    toggle() {
        this.panel.classList.toggle('hidden');
    }

    reset() {
        this.currentConfig = JSON.parse(JSON.stringify(LayoutConfig));
        applyLayoutConfig(this.currentConfig);
        this.loadCurrentValues();
        console.log('Layout reset to defaults');
    }

    exportConfig() {
        const config = JSON.stringify(this.currentConfig, null, 2);
        console.log('Current Layout Config:\n', config);
        alert('Config exported to console! Press F12 to view.');
    }

    copyToClipboard() {
        const config = JSON.stringify(this.currentConfig, null, 2);
        navigator.clipboard.writeText(config).then(() => {
            alert('Configuration copied to clipboard!');
        }).catch(err => {
            console.error('Failed to copy:', err);
        });
    }
}

if (typeof window !== 'undefined') {
    window.LayoutAdjuster = LayoutAdjuster;
}
