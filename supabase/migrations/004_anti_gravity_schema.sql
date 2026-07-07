-- ============================================================================
-- StaySeat Anti-Gravity Edition: Schema Updates
-- ============================================================================

-- 1. Enable pgvector for AI Recommendation Engine
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Update Users table with User Preference Vector
ALTER TABLE users ADD COLUMN IF NOT EXISTS preference_vector vector(128);

-- 3. Update Properties table with Property Vector & Stats
ALTER TABLE properties ADD COLUMN IF NOT EXISTS property_vector vector(128);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS days_since_listed INTEGER DEFAULT 0;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS is_premium BOOLEAN DEFAULT false;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS total_beds INTEGER DEFAULT 0;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS available_beds INTEGER DEFAULT 0;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS owner_response_rate FLOAT8 DEFAULT 0.0;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS owner_rating FLOAT8 DEFAULT 0.0;

-- 4. Update SVG Bed Builder Data Structures
-- Floors need dimensional bounds
ALTER TABLE floors ADD COLUMN IF NOT EXISTS x FLOAT8 DEFAULT 0;
ALTER TABLE floors ADD COLUMN IF NOT EXISTS y FLOAT8 DEFAULT 0;
ALTER TABLE floors ADD COLUMN IF NOT EXISTS width FLOAT8 DEFAULT 1200;
ALTER TABLE floors ADD COLUMN IF NOT EXISTS height FLOAT8 DEFAULT 800;

-- Rooms need dimensional bounds
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS x FLOAT8 DEFAULT 0;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS y FLOAT8 DEFAULT 0;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS width FLOAT8 DEFAULT 0;
ALTER TABLE rooms ADD COLUMN IF NOT EXISTS height FLOAT8 DEFAULT 0;

-- Beds need dimensional bounds and number
ALTER TABLE beds ADD COLUMN IF NOT EXISTS x FLOAT8 DEFAULT 0;
ALTER TABLE beds ADD COLUMN IF NOT EXISTS y FLOAT8 DEFAULT 0;
ALTER TABLE beds ADD COLUMN IF NOT EXISTS width FLOAT8 DEFAULT 60;
ALTER TABLE beds ADD COLUMN IF NOT EXISTS height FLOAT8 DEFAULT 100;
ALTER TABLE beds ADD COLUMN IF NOT EXISTS bed_number TEXT;
ALTER TABLE beds ADD COLUMN IF NOT EXISTS occupied_by UUID REFERENCES users(id) ON DELETE SET NULL;

-- 5. Analytics table for Event Stream
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  session_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  event_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Trigger: prevent_double_booking
CREATE OR REPLACE FUNCTION prevent_double_booking()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'occupied' AND OLD.status = 'occupied' THEN
    RAISE EXCEPTION 'Bed already occupied';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS bed_booking_guard ON beds;
CREATE TRIGGER bed_booking_guard
BEFORE UPDATE ON beds
FOR EACH ROW EXECUTE FUNCTION prevent_double_booking();
