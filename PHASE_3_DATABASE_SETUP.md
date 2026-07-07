# Phase 3: Database Integration - Setup Script

## Status: Ready to Deploy

Your `.env.local` has been configured with Supabase credentials:
```
NEXT_PUBLIC_SUPABASE_URL=https://ktxexgwhmseilfojknkg.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
```

## Step 1: Run Database Migrations

### Option A: Using Supabase Dashboard (Easiest)

1. Open [Supabase Dashboard](https://supabase.com/dashboard)
2. Go to **SQL Editor**
3. Click **New query**
4. **Copy** all content from: `supabase/migrations/001_init_schema.sql`
5. **Paste** into the SQL Editor
6. Click **Run** button
7. ✅ Should see success message and all tables created

**Verify tables created:**
- Go to **Tables** (left sidebar)
- Should see: `users`, `properties`, `floors`, `rooms`, `beds`, `enquiries`, `favorites`, `reviews`, `reports`, `subscription_plans`, `owner_subscriptions`

### Option B: Using Supabase CLI

If you have Supabase CLI installed:

```bash
supabase link --project-ref ktxexgwhmseilfojknkg
supabase db push
```

## Step 2: Run RLS Policies

1. Go to **SQL Editor** → **New query**
2. **Copy** all content from: `supabase/policies.sql`
3. **Paste** into SQL Editor
4. Click **Run**
5. ✅ Should see success message

**Verify policies:**
- Go to **Authentication** → **Policies** (left sidebar)
- Should see multiple policies for each table

## Step 3: Load Sample Data

1. Go to **SQL Editor** → **New query**
2. **Copy** all content from: `supabase/seed.sql`
3. **Paste** into SQL Editor
4. Click **Run**
5. ✅ Should see success message

**Verify data loaded:**
- Go to **Table Editor**
- Click **properties** table
- Should see 3 sample properties:
  - "Cozy Boys PG near KCT"
  - "Girls Hostel with Food"
  - "Budget Hostel - Boys"

## Step 4: Verify Everything Works

```bash
# In the project directory
npm run dev
```

Then:

1. Visit **http://localhost:3000/bed-map-preview**
2. Should see a dropdown: "Switch to Girls Hostel" or similar
3. Beds should show with correct colors
4. Detail sheet should open on clicking green beds

## Step 5: Test Database Connection

Open DevTools (F12) → Console and run:

```javascript
// Test fetch from Supabase
fetch('http://localhost:3000/api/test-db')
  .then(r => r.json())
  .then(console.log)
```

Should return sample property data from database.

## Next: Update Preview Page to Use Real Data

Once database is deployed, I'll:

1. ✅ Create API route: `/api/properties/[id]/beds`
2. ✅ Update preview page to fetch real data
3. ✅ Replace mock data with Supabase queries
4. ✅ Test live property data loading

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Table already exists" | Database already deployed, continue to step 2 |
| "Foreign key error" | Run migrations in correct order (already done) |
| "RLS policy error" | Ensure all migrations ran first |
| "No data showing" | Run seed.sql again, or verify auth permissions |
| "API key error" | Check .env.local has correct keys |

## What's Next After Database

1. ✅ API routes to fetch bed data
2. ✅ Connect BedMap component to live data
3. ✅ Real-time bed status updates (Phase 5)
4. ✅ Owner dashboard (Phase 6)
5. ✅ Search & filtering (Phase 4)

---

**Ready?** Follow Steps 1-3 above in your Supabase dashboard!

After you've deployed the database, come back and I'll connect the front-end.
