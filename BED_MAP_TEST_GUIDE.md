# Phase 2 Test Guide - Interactive Bed Map Demo

## Quick Start

### 1. Start Development Server
```bash
cd "c:\Users\sathish\Desktop\StaySeat"
npm run dev
```

Open browser to: **http://localhost:3000/bed-map-preview**

### 2. Interactive Features to Try

#### Floor Switching
- Click the floor tabs at the top (Ground Floor, 1st Floor, 2nd Floor)
- Notice bed count updates
- Animation smooth transition

#### Bed Selection
- Click any **green bed** to open the detail sheet
- Watch the bed tile get selected (blue ring appears)
- Detail sheet slides up from bottom
- Currently selected bed shows in sidebar

#### Detail Sheet Actions
- 💬 **WhatsApp Owner** - Would open WhatsApp link
- 📞 **Call Owner** - Would trigger call
- 🕐 **Hold Bed** - Request 24-hour hold
- ❌ **Close** - Swipe down or click X

#### Animations to Observe
- ✨ Pulse glow on recently occupied beds (2-3 second animation)
- 🎬 Slide-up panel smoothly animates
- 🔄 Floor tabs have active indicator
- 🎨 Hover effects on beds and buttons

#### Property Switching
- Click **Boys PG (Saravanampatti)** button
- View 3-floor property with 8 rooms
- Then click **Girls Hostel (RS Puram)**
- View 1-floor property with 2 rooms

### 3. Mobile Testing

Resize browser to test responsive design:

```
Desktop: 1440px (default)
Tablet:  768px (iPad)
Mobile:  375px (iPhone)
Testing: 360px (budget Android - primary device)
```

**Responsive behavior:**
- ✅ 360px: Single column, horizontal floor tabs
- ✅ 768px: 2-column grid, proper spacing
- ✅ 1440px: 3-column grid, optimal layout

### 4. Keyboard Navigation

Test without mouse/touchpad:

```
Tab          → Navigate to next interactive element
Shift + Tab  → Navigate to previous element
Enter/Space  → Select bed or click button
Escape       → Close detail sheet
↑ ↓ ← →      → Navigate between floor tabs
```

### 5. Accessibility Testing

#### Screen Reader (Windows)
- Built-in: Narrator (Win + Enter)
- Each bed announces: "Bed A, Room 101, Available, ₹6,500/month"
- Floor tabs announce: "Ground Floor - 2 beds"
- Status shows: "Available" or "Occupied" etc.

#### ARIA Labels
Press F12 and inspect element:
```html
<!-- BedTile example -->
<button aria-label="Bed A, Room 101, Available, ₹6,500/month" aria-pressed="false">
  A
</button>

<!-- Floor tab example -->
<button aria-label="Ground Floor - 2 rooms, 4 beds" aria-pressed="true">
  Ground Floor
  2 beds
</button>
```

### 6. Property Data Structure

**Boys PG (3 floors, 8 rooms, 13 beds)**
```
Ground Floor
├── Room 101 (Double AC, Bath)
│   ├── Bed A - Available
│   └── Bed B - Occupied
├── Room 102 (Double AC, Bath)
│   ├── Bed A - Available
│   └── Bed B - Reserved

1st Floor
├── Room 201 (Triple AC)
│   ├── Bed A - Available
│   ├── Bed B - Available
│   └── Bed C - Occupied
└── Room 202 (Double Non-AC, Bunk)
    ├── Bed A (Top) - Available
    └── Bed B (Bottom) - Available

2nd Floor
└── Room 301 (Single AC, Bath)
    └── Bed A - Occupied

Total: 13 beds, 5 available, 5 occupied, 1 reserved, 2 maintenance
```

**Girls Hostel (1 floor, 2 rooms, 4 beds)**
```
Ground Floor
├── Room 101 (Double AC, Bath)
│   ├── Bed A - Available
│   └── Bed B - Available
└── Room 102 (Triple AC, Non-Attached Bath)
    ├── Bed A - Available
    ├── Bed B - Reserved
    └── Bed C - Available
```

### 7. Visual Design Testing

#### Color Verification
- Green beds: `#22c55e` (Available)
- Red beds: `#ef4444` (Occupied)
- Yellow beds: `#eab308` (Reserved)
- Gray beds: `#9ca3af` (Maintenance)
- Blue ring: `#0ea5e9` (Selected)

#### Typography
- Room header: Bold 18px
- Room meta: Light 14px gray
- Bed label: Bold 16px white
- Price: Bold 18px teal

#### Spacing
- Room blocks: 16px gap (4px on mobile)
- Floor tabs: 12px gap
- Beds in room: 12px gap
- Detail sheet padding: 24px (16px mobile)

### 8. Performance Check

Open DevTools (F12) → Performance tab:

1. Click a bed to open detail sheet
2. Record performance
3. Look for:
   - ✅ Frame rate: 60 FPS
   - ✅ Animation smooth
   - ✅ No jank/stuttering
   - ✅ < 100ms interaction response

### 9. Mock Data Usage

The component uses mock data from:
```typescript
import { MOCK_BED_MAP, MOCK_BED_MAP_GIRLS_HOSTEL } from '@/components/bed-map'
```

To test with real data later (Phase 3):
```typescript
const realData = await fetchBedMapFromSupabase(propertyId)
<BedMap data={realData} ... />
```

### 10. Console Logging

Open DevTools → Console to see:
- Selected bed logs: `console.log('Selected bed:', bed)`
- Floor info logs: `console.log('On floor:', floor)`
- Action logs when buttons clicked

## Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| Page not loading | Check dev server is running on port 3000 |
| Bed tiles not colored | Clear browser cache, hard refresh (Ctrl+F5) |
| Animations janky | Close other tabs, update browser |
| Mobile view broken | Resize or use DevTools mobile mode |
| Keyboard nav not working | Make sure you're not in text input |
| Screen reader not reading | Check Windows Narrator/NVDA is enabled |

## Feature Checklist

- [ ] Floor tabs switch floors correctly
- [ ] All beds render with correct colors
- [ ] Green beds open detail sheet on click
- [ ] Detail sheet slides up smoothly
- [ ] Close button works
- [ ] "Hold Bed" button visible
- [ ] Property stats show correct counts
- [ ] Selected bed info updates in sidebar
- [ ] Pulse animation on occupied beds
- [ ] Keyboard navigation works
- [ ] Mobile view (360px) looks good
- [ ] Animations are smooth (60 FPS)

## Next: Connect to Supabase (Phase 3)

Once you've tested the UI:

1. ✅ Set up Supabase account (SUPABASE_SETUP.md)
2. ✅ Get API keys
3. ✅ Run database migrations
4. ✅ Load sample data
5. ✅ Replace mock data with real queries

The component is **completely data-agnostic**, so integrating real data will be seamless!

---

## Test Scenarios

### Scenario 1: Finding Available Beds
1. Open preview page
2. Switch between floors
3. Count green beds
4. Should see 5+ green beds in Boys PG
5. Click each green bed

### Scenario 2: Comparing Prices
1. Boys PG Room 301 (Single, ₹8,000)
2. Girls Hostel Room 101 (Double, ₹7,000)
3. Boys PG Room 202 (Bunk, ₹5,500)
4. Notice price differences

### Scenario 3: Mobile Booking Flow
1. Resize to 360px width
2. Click floor tab (should be easily scrollable)
3. Tap green bed
4. Detail sheet should be readable
5. Action buttons should be finger-sized

### Scenario 4: Accessibility Flow
1. Enable screen reader (Narrator/NVDA)
2. Tab through beds
3. Read bed descriptions
4. Open detail sheet
5. Navigate through all info
6. Activate "Call Owner" button

---

Enjoy exploring the StaySeat Bed Map! 🎫✨
