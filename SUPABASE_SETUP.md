# Supabase Setup Guide for StaySeat

This guide walks you through setting up Supabase for StaySeat development.

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign in or create an account
3. Click "New project"
4. Fill in:
   - **Project name**: `stayseat` (or your preference)
   - **Database password**: Choose a strong password (you'll need this)
   - **Region**: Choose closest to you (e.g., `ap-southeast-1` for Asia)
5. Click "Create new project" and wait for it to initialize (~2-3 minutes)

## Step 2: Get Your Credentials

Once your project is ready:

1. Go to **Settings** → **API**
2. Copy these values to `.env.local`:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role secret` → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret!)

Example `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...
```

## Step 3: Run Database Migrations

1. In Supabase console, go to **SQL Editor**
2. Create a new query
3. Copy the contents of `supabase/migrations/001_init_schema.sql` and paste it
4. Click "Run" to execute
5. Verify all tables are created (check "Tables" in the left sidebar)

## Step 4: Set Up Row Level Security (RLS)

1. In **SQL Editor**, create a new query
2. Copy contents of `supabase/policies.sql` and paste it
3. Click "Run" to execute
4. This sets up access control for all tables

## Step 5: Load Sample Data (Optional)

For testing with sample properties, beds, and users:

1. In **SQL Editor**, create a new query
2. Copy contents of `supabase/seed.sql` and paste it
3. Click "Run" to execute

**Note**: The seed data references hardcoded UUIDs for users. These are:
- `550e8400-e29b-41d4-a716-446655440001` - Owner (Rajesh Kumar)
- `550e8400-e29b-41d4-a716-446655440002` - Seeker (Priya Singh)
- `550e8400-e29b-41d4-a716-446655440003` - Admin

To create real users, use the auth system.

## Step 6: Set Up Authentication

### Enable Email/Password Auth
1. Go to **Authentication** → **Providers**
2. Ensure "Email" is enabled
3. Go to **Settings** → **Email Templates** to customize if needed

### Enable Google OAuth (Optional)
1. Go to **Authentication** → **Providers**
2. Click "Google"
3. Create a Google OAuth app at [Google Cloud Console](https://console.cloud.google.com)
4. Copy Client ID and Client Secret to Supabase
5. Set redirect URL to: `https://YOUR_SUPABASE_URL/auth/v1/callback`

## Step 7: Set Up Storage Buckets

1. Go to **Storage** in Supabase
2. Create two new buckets:
   - `property-photos` (for property images)
   - `user-avatars` (for profile pictures)
3. Set both to "Public" for public image serving
4. Add RLS policies if needed

## Step 8: Enable Realtime (for live bed updates)

1. Go to **Realtime** in Supabase
2. Ensure it's enabled
3. In **Replication** tab, enable replication for:
   - `beds` table (IMPORTANT - for live bed status)
   - `enquiries` table (for owner notifications)
   - `properties` table (for property updates)

## Step 9: Test the Connection

Run the dev server:
```bash
npm run dev
```

Try to sign up at `http://localhost:3000/auth/signup`

If you see authentication errors:
- Check your `.env.local` has correct keys
- Verify the Supabase project is running
- Check Supabase console for any errors

## Useful Supabase Commands

### Using Supabase CLI (Optional)

If you prefer command-line setup:

```bash
# Install Supabase CLI
npm install -g supabase

# Link to your project
supabase link --project-ref your_project_ref

# Pull schema from remote
supabase db pull

# Push local migrations to remote
supabase db push

# View logs
supabase functions list
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Authentication failed" | Check API keys in `.env.local` |
| Tables not created | Run migrations in SQL Editor again, check for errors |
| RLS blocking access | Check policies are correctly set up |
| Images not uploading | Ensure storage bucket is public and RLS allows access |
| Realtime not working | Enable realtime in Supabase settings |

## Next Steps

Once Supabase is set up:

1. Run the development server: `npm run dev`
2. Start with Phase 2: Building the Bed Map component
3. Reference the main README for architecture details

## Database Diagram

```
users
  ├── properties (owner_id)
  │   ├── floors
  │   │   ├── rooms
  │   │   │   └── beds (CORE FEATURE)
  │   ├── enquiries (seeker_id)
  │   └── reviews
  ├── favorites (property_id)
  ├── reports (property_id)
  └── owner_subscriptions (subscription_plans)
```

## Real-Time Subscriptions

The app subscribes to these channels for live updates:

```typescript
// Subscribe to bed status changes
supabase
  .channel(`property:${propertyId}:beds`)
  .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'beds' }, ...)
  .subscribe()

// Subscribe to new enquiries
supabase
  .channel(`owner:${ownerId}:enquiries`)
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'enquiries' }, ...)
  .subscribe()
```

## Security Notes

🔐 **Important Security Rules:**

1. **Never expose `SUPABASE_SERVICE_ROLE_KEY` to the frontend!**
   - This is server-only and grants admin access
   - Only use in server components or API routes

2. **All user data queries must go through RLS policies**
   - Frontend uses `NEXT_PUBLIC_SUPABASE_ANON_KEY` (restricted)
   - Backend can use service role key for admin operations

3. **Always validate user identity** before creating/updating records
   - Use `auth.uid()` in RLS policies
   - Never trust client-provided user IDs

4. **Set appropriate RLS policies for each table**
   - Seekers: Can only see approved properties
   - Owners: Can only manage their own properties
   - Admins: Full access via service role

## Support

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Discord Community](https://discord.supabase.com)
- [GitHub Issues](https://github.com/supabase/supabase/issues)
