# Layout Configuration - Simple Guide

## How to Move Elements on Screen

All positioning is done in the file: `modules/LayoutConfig.js`

**Steps:**
1. Open `modules/LayoutConfig.js` in your code editor
2. Find the section you want to adjust
3. Change the numbers
4. Save the file
5. Refresh your browser

**The changes will stick** - they're saved in the code file!

---

## Common Adjustments

### Move Player Cards Up (closer to enemy)

```javascript
player: {
    frontRow: {
        offsetY: -30,    // Negative = up, positive = down
    },
    midRow: {
        offsetY: -30,
    },
    backRow: {
        offsetY: -30,
    }
}
```

### Make All Cards Bigger

```javascript
cardSlots: {
    scale: 1.3,    // 1.3 = 30% bigger, 0.8 = 20% smaller
}
```

### Make Player Hand Cards Bigger

```javascript
playerHand: {
    scale: 1.5,    // Make them 50% bigger
}
```

### Move Entire Board Down

```javascript
battlefield: {
    offsetY: 50,    // Move down 50 pixels
}
```

### Move Enemy Cards to the Right

```javascript
enemy: {
    frontRow: {
        offsetX: 30,    // Positive = right, negative = left
    }
}
```

---

## Understanding the Values

### offsetY (Vertical Position)
- **Negative numbers** = move UP
- **Positive numbers** = move DOWN
- Examples: `-20` moves up 20 pixels, `40` moves down 40 pixels

### offsetX (Horizontal Position)
- **Negative numbers** = move LEFT
- **Positive numbers** = move RIGHT
- Examples: `-15` moves left 15 pixels, `25` moves right 25 pixels

### scale (Size)
- `1.0` = normal size (100%)
- `1.5` = 50% bigger (150%)
- `0.8` = 20% smaller (80%)
- `2.0` = double size (200%)

---

## Quick Reference

| What to Move | Section | Property |
|-------------|---------|----------|
| Player front row up/down | `player.frontRow` | `offsetY` |
| Player mid row up/down | `player.midRow` | `offsetY` |
| Player back row up/down | `player.backRow` | `offsetY` |
| Enemy rows up/down | `enemy.[rowName]` | `offsetY` |
| Player hand up/down | `playerHand` | `offsetY` |
| Entire board up/down | `battlefield` | `offsetY` |
| Card size | `cardSlots` | `scale` |
| Hand card size | `playerHand` | `scale` |
| Individual row size | `player.[rowName]` or `enemy.[rowName]` | `scale` |

---

## Example: Make Game More Compact

```javascript
// In modules/LayoutConfig.js

battlefield: {
    scale: 0.85,        // Make board 15% smaller
    offsetY: -20,       // Move up 20 pixels
}

player: {
    frontRow: {
        offsetY: -40,   // Move player rows up
    },
    midRow: {
        offsetY: -40,
    },
    backRow: {
        offsetY: -40,
    }
}
```

---

## Example: Make Cards More Visible

```javascript
// In modules/LayoutConfig.js

cardSlots: {
    scale: 1.4,         // Make slots 40% bigger
}

playerHand: {
    scale: 1.3,         // Make hand cards bigger
    offsetY: 10,        // Move hand down a bit
}

battleRows: {
    gap: 15,            // More space between rows
}
```

---

## Tips

1. **Start small**: Change values by 5-10 at a time
2. **Test quickly**: Save and refresh browser to see changes immediately
3. **Use comments**: Add `//` to make notes about what you changed
4. **Undo easily**: Just change the number back to what it was

## Need to Reset?

If you mess something up, here are the default values:

```javascript
offsetX: 0
offsetY: 0
scale: 1.0
```

Just set everything back to those and it will look normal again.
