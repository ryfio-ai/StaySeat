# StaySeat - PG, Hostel & Rental Finder Platform

A hyperlocal marketplace for finding PGs, hostels, and rentals in Coimbatore with a revolutionary visual room & bed availability map, just like booking movie tickets.

## Features

- 🎫 **Visual Bed Selection** - Select your bed exactly like booking a movie ticket
- 🗺️ **Smart Location Search** - Find properties near colleges, companies, or landmarks
- ⚡ **Real-Time Updates** - Bed status updates instantly via Supabase Realtime
- 📱 **Mobile-First Design** - Optimized for low-end Android phones (360px+)
- 🔐 **Secure Authentication** - OTP, Email/Password, and Google OAuth via Supabase
- 💾 **Powerful Dashboard** - Owner and admin dashboards for management

## Tech Stack

### Frontend
- **Next.js 14+** (App Router) with TypeScript
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Query (TanStack)** for server state
- **react-hook-form + zod** for validation
- **Zustand** for client state

### Backend
- **Supabase** (Postgres + Auth + Storage + Realtime)
- **Row Level Security (RLS)** for access control
- **Supabase Edge Functions** for custom logic

### Deployment
- **Vercel** for frontend
- **Supabase Cloud** for backend

## Prerequisites

- Node.js 18+ and npm/yarn
- Supabase account (free tier available at https://supabase.com)
- Google Maps API key (for location features)

## Setup Instructions

### 1. Clone and Install

```bash
cd /path/to/StaySeat
npm install
```

### 2. Environment Setup

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Then fill in your Supabase credentials and API keys:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key
```

### 3. Database Setup

Run the SQL migrations in Supabase:

1. Go to your Supabase project → SQL Editor
2. Execute the schema SQL (see `supabase/migrations/001_init_schema.sql`)
3. Set up Row Level Security policies (see `supabase/policies.sql`)

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx         # Root layout with providers
│   ├── page.tsx           # Homepage
│   ├── globals.css        # Global styles
│   ├── auth/              # Authentication pages
│   ├── search/            # Search & discovery
│   ├── property/          # Property details
│   ├── owner/             # Owner dashboard
│   └── admin/             # Admin panel
├── components/
│   ├── bed-map/           # Core bed selection UI
│   ├── ui/                # Reusable UI components
│   └── layout/            # Layout components
├── lib/
│   ├── supabase/          # Supabase client & server utilities
│   ├── queries/           # Typed database query functions
│   ├── store.ts           # Zustand stores
│   └── utils.ts           # Utility functions
├── types/
│   └── database.ts        # Database type definitions
└── styles/                # Additional CSS if needed
```

## Development Phases

This project is built in 9 phases for systematic development:

### Phase 1: Foundation ✅
- Next.js + TypeScript + Tailwind setup
- Supabase integration
- Auth (OTP/Email/Google OAuth)
- Base layout and navigation

### Phase 2: Bed Map Component
- BedTile, RoomBlock, FloorTabs with animations
- Mock data implementation
- Full interaction patterns

### Phase 3: Database & Schema
- Create all Supabase tables
- RLS policies
- Seed sample data

### Phase 4: Search & Listing
- Search bar with filters
- Property grid
- Area/college landing pages

### Phase 5: Property Detail Page
- Photo gallery
- Interactive bed map (Realtime)
- Google Maps integration

### Phase 6: Owner Module
- Property registration wizard
- Floor/room/bed builder
- Owner dashboard

### Phase 7: Seeker Features
- Favorites, comparisons, reviews
- WhatsApp/Call CTAs
- Recently viewed history

### Phase 8: Admin Module
- Approval queue
- User management
- Analytics dashboard

### Phase 9: Polish & Deploy
- SEO metadata
- Mobile QA (360px)
- Vercel deployment

## Key Files by Feature

| Feature | Files |
|---------|-------|
| Authentication | `src/app/auth/`, `src/lib/supabase/provider.tsx` |
| Database Queries | `src/lib/queries/index.ts` |
| Bed Map | `src/components/bed-map/` |
| Search | `src/app/search/`, `src/lib/store.ts` |
| Owner Features | `src/app/owner/` |
| Admin Features | `src/app/admin/` |

## Building Phase by Phase

To build a specific phase, follow these steps:

1. Read the corresponding section in the build prompt
2. Implement all files for that phase
3. Test thoroughly before moving to the next phase
4. Update this README as features are completed

## Database Migrations

Supabase uses SQL migrations. Key tables:

- `users` - User profiles (seeker/owner/admin roles)
- `properties` - Property listings
- `floors` - Building floors
- `rooms` - Individual rooms
- `beds` - Individual beds (core feature)
- `enquiries` - Lead tracking
- `favorites` - User favorites
- `reviews` - Property reviews
- `reports` - Fraud reporting

## Real-Time Updates

The app uses Supabase Realtime for:
- Live bed status updates across all connected users
- Instant enquiry notifications to owners
- Real-time favorite additions/removals

Subscribe to channels like:
```typescript
supabase
  .channel(`property:${propertyId}:beds`)
  .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'beds' }, handleUpdate)
  .subscribe()
```

## Security & RLS

All tables use Row Level Security policies:

- **Seekers**: Can only view approved properties, create own enquiries/favorites
- **Owners**: Can only manage their own properties and see enquiries
- **Admins**: Full access via service role key

Never expose `SUPABASE_SERVICE_ROLE_KEY` to the frontend!

## Performance Tips

- Images use Next.js `<Image>` component with optimization
- React Query caches all server state (2 min stale time)
- Bed maps virtualize for properties with 50+ beds
- Use ISR for property detail pages (revalidate every 10 mins)

## Mobile Optimization

Primary user device: Budget Android phones (360px width)

- Always design mobile-first
- Test at 360px viewport
- Minimize JavaScript bundles
- Lazy-load images
- Use native gestures (tap, swipe)

## Contributing

1. Follow TypeScript strict mode
2. No `any` types allowed
3. Comment complex logic (especially realtime hooks)
4. Test on actual mobile devices
5. Ensure accessibility (ARIA labels, keyboard nav)

## Deployment

### Vercel
```bash
npm run build
git push  # Auto-deploys on push to main
```

### Supabase
- Use Supabase Cloud (managed Postgres)
- Sync migrations via Supabase CLI
- Use Edge Functions for custom APIs

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "SUPABASE_URL not found" | Check `.env.local` file exists and has correct keys |
| Realtime not working | Ensure RLS policies allow realtime access |
| Images not loading | Add domain to `next.config.js` `remotePatterns` |
| Build fails with TS errors | Run `npm run type-check` and fix errors |

## Support & Resources

- [Supabase Docs](https://supabase.com/docs)
- [Next.js Docs](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Framer Motion](https://www.framer.com/motion/)

---

**Status**: Phase 1 Foundation Complete ✅

Next Phase: Bed Map Component
