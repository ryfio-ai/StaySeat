# Phase 3: Deploy Supabase Database - Step-by-Step Guide

## ✅ Completed
- `.env.local` configured with your Supabase credentials
- API route created: `/api/properties/[id]/beds`
- React Query hook created: `useBedMap(propertyId)`
- Preview page updated to support real data
- TypeScript validation: ✅ 0 errors

## 📋 What You Need to Do

Follow these steps in order to deploy the database and load sample data:

---

## Step 1: Deploy Database Schema (5 minutes)

This creates all 10 tables with proper relationships and indexes.

### In Supabase Dashboard:

1. Open [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your **StaySeat project** (ktxexgwhmseilfojknkg)
3. Go to **SQL Editor** (left sidebar)
4. Click **New query**
5. **Copy all content** from: `supabase/migrations/001_init_schema.sql`
   - Full path: `c:\Users\sathish\Desktop\StaySeat\supabase\migrations\001_init_schema.sql`
6. **Paste** the entire SQL into the editor
7. Click the blue **Run** button
8. ✅ Should see: "Query executed successfully"

### Verify Success:

1. Go to **Table Editor** (left sidebar)
2. Should see these tables in the list:
   - ✅ users
   - ✅ properties
   - ✅ floors
   - ✅ rooms
   - ✅ beds (THE CORE)
   - ✅ enquiries
   - ✅ favorites
   - ✅ reviews
   - ✅ reports
   - ✅ subscription_plans
   - ✅ owner_subscriptions

**If you see all 11 tables: ✅ Step 1 complete!**

---

## Step 2: Set Up Row Level Security (2 minutes)

This adds access control policies to protect user data.

### In Supabase Dashboard:

1. Go to **SQL Editor** → **New query**
2. **Copy all content** from: `supabase/policies.sql`
   - Full path: `c:\Users\sathish\Desktop\StaySeat\supabase\policies.sql`
3. **Paste** into the editor
4. Click **Run**
5. ✅ Should see: "Query executed successfully"

### Verify Success:

1. Go to **Authentication** → **Policies** (left sidebar)
2. Should see policies for each table
3. Each table should have multiple policy entries

**If you see policies: ✅ Step 2 complete!**

---

## Step 3: Load Sample Data (2 minutes)

This creates 3 sample properties with beds so you can test immediately.

### In Supabase Dashboard:

1. Go to **SQL Editor** → **New query**
2. **Copy all content** from: `supabase/seed.sql`
   - Full path: `c:\Users\sathish\Desktop\StaySeat\supabase\seed.sql`
3. **Paste** into the editor
4. Click **Run**
5. ✅ Should see: "Query executed successfully"

### Verify Success:

1. Go to **Table Editor** → Click **properties** table
2. Should see 3 properties:
   - "Cozy Boys PG near KCT" (Boys, AC, ₹6500-8000)
   - "Girls Hostel with Food" (Girls, AC, ₹6000-7500)
   - "Budget Hostel - Boys" (Boys, Non-AC, ₹5000)
3. Click **beds** table
4. Should see 13+ bed records with statuses (available/occupied/reserved/maintenance)

**If you see 3 properties and 13+ beds: ✅ Step 3 complete!**

---

## Step 4: Enable Realtime (Optional, needed for Phase 5)

For live bed status updates later.

### In Supabase Dashboard:

1. Go to **Replication** (left sidebar under "Database")
2. Under "Publications", click on "public" or create one
3. Enable replication for:
   - ✅ beds
   - ✅ enquiries
   - ✅ properties
4. Save

**This prepares the database for Phase 5 real-time features.**

---

## Step 5: Test in Your App (2 minutes)

### Start Development Server:

```bash
cd "c:\Users\sathish\Desktop\StaySeat"
npm run dev
```

### Visit Preview Page:

Open browser to: **http://localhost:3000/bed-map-preview**

### Toggle Real Data:

1. You should see a checkbox: "🗄️ Real Data" 
2. Click the checkbox to **enable real data**
3. **Initial load will take a moment** (loading from API)
4. Should now display:
   - "Cozy Boys PG near KCT" from Supabase
   - Floor tabs with real bed counts
   - Real bed statuses (green/red/yellow/gray)
   - Real pricing data

### If It Works:

✅ **Congratulations! Database integration successful!**

### If You See an Error:

🔧 **Troubleshooting:**
- Check `.env.local` has correct credentials
- Verify all 3 SQL scripts ran without errors
- Try toggling back to "Mock Data" to verify component still works
- Check browser DevTools Console (F12) for error messages

---

## What's Now Connected

```
Frontend Component (BedMap.tsx)
    ↓
React Query Hook (useBedMap)
    ↓
API Route (/api/properties/[id]/beds)
    ↓
Supabase Client (server-side)
    ↓
Database (11 tables with RLS policies)
```

### Data Flow:
1. User selects property and toggles "Real Data"
2. `useBedMap(propertyId)` fetches from API
3. API route queries Supabase database
4. RLS policies enforce access control
5. Data returned to component
6. UI renders live data from database

---

## Sample Property IDs (for testing)

These are hardcoded in the preview page and will work after you run seed.sql:

```typescript
// From supabase/seed.sql
BOYS_PG = '650e8400-e29b-41d4-a716-446655440001'
GIRLS_HOSTEL = '650e8400-e29b-41d4-a716-446655440002'
BUDGET_HOSTEL = '650e8400-e29b-41d4-a716-446655440003'
```

---

## What Each Table Contains

| Table | Rows | Purpose |
|-------|------|---------|
| properties | 3 | PG/hostel listings |
| floors | 4 | Building levels (Ground, 1st, 2nd, 3rd) |
| rooms | 8 | Individual rooms with sharing type |
| beds | 13+ | Individual beds (THE CORE FEATURE) |
| enquiries | 0 | User inquiries (empty until users book) |
| favorites | 0 | Saved properties (empty) |
| reviews | 0 | Property reviews (empty) |
| users | 0 | Created via auth signup |

---

## Architecture

### Bed Map Data Flow:
```
Property (title, area, rent_from)
  ├── Floor 1 (Ground Floor, floor_order=0)
  │   ├── Room 101 (single, AC, ₹6500)
  │   │   ├── Bed A (available, rent=6500)
  │   │   └── Bed B (occupied, rent=6500)
  │   └── Room 102 (double, AC)
  │       ├── Bed A (available)
  │       └── Bed B (reserved)
  ├── Floor 2 (1st Floor, floor_order=1)
  │   └── Room 201 (triple)
  │       ├── Bed A (available)
  │       ├── Bed B (available)
  │       └── Bed C (occupied)
  └── Floor 3 (2nd Floor, floor_order=2)
      └── Room 301 (single)
          └── Bed A (occupied)
```

---

## API Response Example

When you fetch `/api/properties/650e8400.../beds`, you get:

```json
{
  "propertyId": "650e8400-e29b-41d4-a716-446655440001",
  "floors": [
    {
      "id": "f1-uuid",
      "floor_name": "Ground Floor",
      "floor_order": 0,
      "rooms": [
        {
          "id": "r101-uuid",
          "roomNumber": "101",
          "sharing": "double",
          "ac": "ac",
          "attached_bathroom": true,
          "base_rent": 6500,
          "beds": [
            {
              "id": "bed-a-uuid",
              "bedLabel": "A",
              "bedType": "single",
              "status": "available",
              "rent": 6500,
              "updatedAt": "2026-07-06T10:30:00Z"
            }
          ]
        }
      ]
    }
  ]
}
```

---

## Next Steps After Deployment

✅ **Phase 3: Database deployed**

📋 **What's coming in later phases:**

- **Phase 4**: Search & Filters (find properties by area, rent, type)
- **Phase 5**: Real-time updates (live bed status with Supabase Realtime)
- **Phase 6**: Owner Dashboard (manage properties & beds)
- **Phase 7**: Seeker Features (favorites, reviews, WhatsApp)
- **Phase 8**: Admin Module (approve properties, analytics)
- **Phase 9**: Deploy to production (Vercel)

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| **"Connection refused"** | Check .env.local has correct URL and keys |
| **"Table already exists"** | You already ran step 1, continue to step 2 |
| **"Foreign key constraint"** | Ensure migrations ran in correct order |
| **"No data showing"** | Run seed.sql again, or verify data in Table Editor |
| **"401 Unauthorized"** | Check ANON_KEY is correct (not SERVICE_ROLE) |
| **Real data not loading** | Ensure "Real Data" toggle is ON, check console for errors |

---

## Quick Checklist

After following all steps above, verify:

- [ ] ✅ All 11 tables exist in Table Editor
- [ ] ✅ Policies are set up in Authentication → Policies
- [ ] ✅ 3 properties visible in Table Editor
- [ ] ✅ 13+ beds visible in Table Editor
- [ ] ✅ Development server running (`npm run dev`)
- [ ] ✅ Preview page accessible at `/bed-map-preview`
- [ ] ✅ "Real Data" toggle appears on page
- [ ] ✅ Real data loads when toggle is enabled
- [ ] ✅ Mock data still works when toggle is disabled

---

**Once complete, Phase 3 is done! Then we move to Phase 4: Search & Listing**

Questions? Check the files:
- [PHASE_3_DATABASE_SETUP.md](./PHASE_3_DATABASE_SETUP.md)
- [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
- [README.md](./README.md)
