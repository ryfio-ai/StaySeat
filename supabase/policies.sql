-- ============================================================================
-- Row Level Security (RLS) Policies for StaySeat
-- Run this after 001_init_schema.sql
-- ============================================================================

-- ============================================================================
-- USERS TABLE - RLS POLICIES
-- ============================================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Users can read all public profiles
CREATE POLICY "Users can read all public profiles"
ON users FOR SELECT
USING (true);

-- Users can update only their own profile
CREATE POLICY "Users can update own profile"
ON users FOR UPDATE
USING (auth.uid() = id);

-- Users can insert only their own profile (via auth trigger)
CREATE POLICY "Users can insert own profile"
ON users FOR INSERT
WITH CHECK (auth.uid() = id);

-- ============================================================================
-- PROPERTIES TABLE - RLS POLICIES
-- ============================================================================
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- Seekers can only see approved properties
CREATE POLICY "Seekers can view approved properties"
ON properties FOR SELECT
USING (
  is_approved = true AND status = 'approved'
  OR auth.uid() = owner_id
  OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Owners can view/edit only their own properties
CREATE POLICY "Owners can manage own properties"
ON properties FOR UPDATE
USING (auth.uid() = owner_id);

CREATE POLICY "Owners can insert properties"
ON properties FOR INSERT
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can delete own properties"
ON properties FOR DELETE
USING (auth.uid() = owner_id);

-- Admins can see all properties
CREATE POLICY "Admins can see all properties"
ON properties FOR SELECT
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- ============================================================================
-- FLOORS TABLE - RLS POLICIES
-- ============================================================================
ALTER TABLE floors ENABLE ROW LEVEL SECURITY;

-- Floors are readable if property is visible to user
CREATE POLICY "View floors with property access"
ON floors FOR SELECT
USING (
  EXISTS (SELECT 1 FROM properties WHERE id = property_id AND (
    (is_approved = true AND status = 'approved')
    OR owner_id = auth.uid()
    OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  ))
);

-- Only property owner can modify floors
CREATE POLICY "Owners can modify own property floors"
ON floors FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM properties WHERE id = property_id AND owner_id = auth.uid())
);

-- ============================================================================
-- ROOMS TABLE - RLS POLICIES
-- ============================================================================
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;

-- Rooms are readable if floor/property is visible
CREATE POLICY "View rooms with property access"
ON rooms FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM floors f
    JOIN properties p ON f.property_id = p.id
    WHERE f.id = floor_id AND (
      (p.is_approved = true AND p.status = 'approved')
      OR p.owner_id = auth.uid()
      OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
    )
  )
);

-- Only property owner can modify rooms
CREATE POLICY "Owners can modify own property rooms"
ON rooms FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM floors f
    JOIN properties p ON f.property_id = p.id
    WHERE f.id = floor_id AND p.owner_id = auth.uid()
  )
);

-- ============================================================================
-- BEDS TABLE - RLS POLICIES (CORE FEATURE)
-- ============================================================================
ALTER TABLE beds ENABLE ROW LEVEL SECURITY;

-- Beds are readable if property is approved or user is owner
CREATE POLICY "View beds with property access"
ON beds FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM rooms r
    JOIN floors f ON r.floor_id = f.id
    JOIN properties p ON f.property_id = p.id
    WHERE r.id = room_id AND (
      (p.is_approved = true AND p.status = 'approved')
      OR p.owner_id = auth.uid()
      OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
    )
  )
);

-- Only property owner can update bed status
CREATE POLICY "Owners can update own property beds"
ON beds FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM rooms r
    JOIN floors f ON r.floor_id = f.id
    JOIN properties p ON f.property_id = p.id
    WHERE r.id = room_id AND p.owner_id = auth.uid()
  )
);

-- ============================================================================
-- ENQUIRIES TABLE - RLS POLICIES
-- ============================================================================
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;

-- Seekers can view their own enquiries
CREATE POLICY "Seekers can view own enquiries"
ON enquiries FOR SELECT
USING (auth.uid() = seeker_id);

-- Property owners can view enquiries for their properties
CREATE POLICY "Owners can view own property enquiries"
ON enquiries FOR SELECT
USING (
  EXISTS (SELECT 1 FROM properties WHERE id = property_id AND owner_id = auth.uid())
);

-- Admins can view all enquiries
CREATE POLICY "Admins can view all enquiries"
ON enquiries FOR SELECT
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- Seekers can create enquiries
CREATE POLICY "Seekers can create enquiries"
ON enquiries FOR INSERT
WITH CHECK (auth.uid() = seeker_id);

-- Owners can update enquiry status
CREATE POLICY "Owners can update enquiry status"
ON enquiries FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM properties WHERE id = property_id AND owner_id = auth.uid())
);

-- ============================================================================
-- FAVORITES TABLE - RLS POLICIES
-- ============================================================================
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- Users can view their own favorites
CREATE POLICY "Users can view own favorites"
ON favorites FOR SELECT
USING (auth.uid() = user_id);

-- Users can add to favorites
CREATE POLICY "Users can add favorites"
ON favorites FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can remove from favorites
CREATE POLICY "Users can remove favorites"
ON favorites FOR DELETE
USING (auth.uid() = user_id);

-- ============================================================================
-- REVIEWS TABLE - RLS POLICIES
-- ============================================================================
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Anyone can view reviews of approved properties
CREATE POLICY "View reviews of approved properties"
ON reviews FOR SELECT
USING (
  EXISTS (SELECT 1 FROM properties WHERE id = property_id AND is_approved = true)
);

-- Users can create reviews
CREATE POLICY "Users can create reviews"
ON reviews FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own reviews
CREATE POLICY "Users can update own reviews"
ON reviews FOR UPDATE
USING (auth.uid() = user_id);

-- ============================================================================
-- REPORTS TABLE - RLS POLICIES
-- ============================================================================
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Users can view reports they created
CREATE POLICY "Users can view own reports"
ON reports FOR SELECT
USING (auth.uid() = reported_by);

-- Admins can view all reports
CREATE POLICY "Admins can view all reports"
ON reports FOR SELECT
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- Users can create reports
CREATE POLICY "Users can create reports"
ON reports FOR INSERT
WITH CHECK (auth.uid() = reported_by);

-- Admins can update reports
CREATE POLICY "Admins can update reports"
ON reports FOR UPDATE
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- ============================================================================
-- SUBSCRIPTION TABLES - RLS POLICIES
-- ============================================================================
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;

-- Anyone can view subscription plans
CREATE POLICY "Anyone can view subscription plans"
ON subscription_plans FOR SELECT
USING (true);

ALTER TABLE owner_subscriptions ENABLE ROW LEVEL SECURITY;

-- Owners can view their own subscriptions
CREATE POLICY "Owners can view own subscriptions"
ON owner_subscriptions FOR SELECT
USING (auth.uid() = owner_id);

-- Admins can view all subscriptions
CREATE POLICY "Admins can view all subscriptions"
ON owner_subscriptions FOR SELECT
USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));
