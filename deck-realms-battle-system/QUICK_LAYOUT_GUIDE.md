# Quick Layout Adjustment Guide

## TL;DR - Super Easy Method

1. **Open your browser and run the game**
2. **Press `Ctrl+L`** - This opens the Layout Adjuster panel
3. **Use the sliders** to adjust card positions, sizes, and scales in real-time
4. **Click "Copy Values"** when you're happy with the layout
5. **Paste into `modules/LayoutConfig.js`** to save permanently

That's it! No need to edit CSS or reload the page repeatedly.

---

## What You Can Adjust

### Card Slots Tab
- **Card Width/Height** - Make cards bigger or smaller
- **Card Scale** - Scale cards proportionally

### Player Rows Tab
- Switch between Front/Mid/Back row
- **Offset Y** - Move row up (-) or down (+)
- **Offset X** - Move row left (-) or right (+)
- **Scale (Height)** - Make row taller or shorter
- **Scale X (Width)** - Make row wider or narrower (independent width control)

### Enemy Rows Tab
- Switch between Front/Mid/Back row
- **Offset Y** - Move row up (-) or down (+)
- **Offset X** - Move row left (-) or right (+)
- **Scale (Height)** - Make row taller or shorter
- **Scale X (Width)** - Make row wider or narrower (independent width control)

### Other Tab
- **Battlefield Scale** - Make entire battlefield bigger/smaller
- **Player Hand Offset Y** - Move hand area up/down
- **Battle Row Gap** - Space between rows

---

## Keyboard Shortcuts

- **Ctrl+L** - Toggle Layout Adjuster panel

---

## Common Adjustments

### Make cards bigger
1. Press `Ctrl+L`
2. Go to "Card Slots" tab
3. Increase "Card Width" and "Card Height" sliders

### Make a row wider (spread cards out horizontally)
1. Press `Ctrl+L`
2. Go to "Player Rows" or "Enemy Rows" tab
3. Select the row you want to adjust
4. Increase "Scale X (Width)" slider to make the row wider
5. The row will stretch horizontally without affecting height

### Make a row narrower (compress cards together)
1. Press `Ctrl+L`
2. Go to "Player Rows" or "Enemy Rows" tab
3. Select the row
4. Decrease "Scale X (Width)" slider below 1.0

### Move player front row forward
1. Press `Ctrl+L`
2. Go to "Player Rows" tab
3. Select "Front Row"
4. Adjust "Offset Y" slider to move up (negative values)

### Create varied row widths for depth effect
1. Press `Ctrl+L`
2. Go to "Enemy Rows" tab
3. Back Row: Set "Scale X" to 0.8 (narrower)
4. Mid Row: Set "Scale X" to 0.9
5. Front Row: Keep "Scale X" at 1.0 (normal)

### Scale everything up
1. Press `Ctrl+L`
2. Go to "Other" tab
3. Increase "Battlefield Scale"

---

## Tips

- Changes happen **instantly** as you drag sliders
- **Scale (Height)** adjusts vertical size of the row
- **Scale X (Width)** adjusts horizontal spacing independently - perfect for making rows wider or narrower
- Use small adjustments (0.05 increments) for fine-tuning width
- The "Reset All" button reverts everything back to defaults
- "Export Config" shows values in browser console
- "Copy Values" copies the JSON to clipboard for easy saving

---

## Saving Your Changes

Once you have the perfect layout:

1. Click **"Copy Values"** button in the adjuster
2. Open `modules/LayoutConfig.js`
3. Replace the entire `export const LayoutConfig = {...}` with your copied values
4. Save the file
5. Refresh the page - your layout is now permanent!
