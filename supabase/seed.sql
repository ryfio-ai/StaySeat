-- ============================================================================
-- StaySeat Sample Data for Development & Testing
-- Run this after policies.sql
-- ============================================================================

-- Note: Users would need to be created via Supabase auth system first
-- For development, we use hardcoded owner_id values and mark properties as approved
-- This allows testing without needing auth user setup

-- ============================================================================
-- INSERT SAMPLE LANDMARKS
-- ============================================================================
INSERT INTO landmarks (name, type, latitude, longitude) VALUES
('Kumaraguru College of Technology', 'college', 11.0792, 76.9930),
('KG College', 'college', 11.0825, 76.9961),
('Cognizant', 'company', 11.0772, 76.9890),
('TIDEL Park', 'company', 11.0267, 77.0263),
('Bosch', 'company', 11.0745, 76.9982);

-- ============================================================================
-- INSERT SAMPLE USER
-- ============================================================================
-- We must insert a dummy user to satisfy the foreign key constraint on properties
INSERT INTO auth.users (id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES (
  '550e8400-e29b-41d4-a716-446655440001', 
  'authenticated', 
  'authenticated', 
  'owner@example.com', 
  '{"provider":"email","providers":["email"]}', 
  '{}', 
  now(), 
  now()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.users (id, full_name, phone, email, role)
VALUES (
  '550e8400-e29b-41d4-a716-446655440001', 
  'Test Owner', 
  '+919876543210', 
  'owner@example.com', 
  'owner'
) ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- INSERT SAMPLE PROPERTIES
-- ============================================================================
-- Using hardcoded owner_id that references the dummy user above

INSERT INTO properties (
  id,
  owner_id,
  title,
  property_type,
  gender_preference,
  address,
  area,
  latitude,
  longitude,
  nearby_colleges,
  nearby_companies,
  monthly_rent_from,
  security_deposit,
  amenities,
  photos,
  rules,
  is_verified,
  is_approved,
  status
) VALUES
(
  '650e8400-e29b-41d4-a716-446655440001',
  '550e8400-e29b-41d4-a716-446655440001',
  'Cozy Boys PG near KCT',
  'boys_pg',
  'male',
  '123 Sathy Road, Saravanampatti',
  'Saravanampatti',
  11.0089,
  76.9447,
  ARRAY['Kumaraguru College of Technology', 'Sri Ramakrishna College'],
  ARRAY['TCS', 'CTS', 'Infosys'],
  6500,
  15000,
  ARRAY['wifi', 'ac', 'food', 'parking', 'cctv'],
  ARRAY['https://example.com/pg1-1.jpg', 'https://example.com/pg1-2.jpg'],
  'No visitors after 10 PM. No alcohol. Keep rooms clean.',
  true,
  true,
  'approved'
),
(
  '650e8400-e29b-41d4-a716-446655440002',
  '550e8400-e29b-41d4-a716-446655440001',
  'Girls Hostel with Food',
  'girls_pg',
  'female',
  '456 Hope Road, RS Puram',
  'RS Puram',
  11.0256,
  76.9498,
  ARRAY['PSG College of Technology', 'Dr. G.R. Damodaran College'],
  ARRAY['Bosch', 'ABB', 'Lupin'],
  7000,
  18000,
  ARRAY['wifi', 'ac', 'food', 'washing_machine', 'cctv', 'power_backup'],
  ARRAY['https://example.com/pg2-1.jpg'],
  'Curfew at 11 PM. Visitors only on weekends.',
  true,
  true,
  'approved'
),
(
  '650e8400-e29b-41d4-a716-446655440003',
  '550e8400-e29b-41d4-a716-446655440001',
  'Budget Hostel - Boys',
  'hostel',
  'male',
  '789 Gandhi Nagar',
  'Gandhi Nagar',
  11.0398,
  76.9566,
  ARRAY['PSG College of Technology'],
  ARRAY['Aspire Systems', 'Tech Mahindra'],
  5000,
  10000,
  ARRAY['wifi', 'non_ac', 'food', 'parking'],
  ARRAY['https://example.com/pg3-1.jpg'],
  'Shared kitchen. Keep common areas clean.',
  false,
  true,
  'approved'
);

-- ============================================================================
-- INSERT SAMPLE FLOORS
-- ============================================================================

-- Property 1: Cozy Boys PG near KCT - 3 floors
INSERT INTO floors (id, property_id, floor_name, floor_order) VALUES
('750e8400-e29b-41d4-a716-446655440001', '650e8400-e29b-41d4-a716-446655440001', 'Ground Floor', 0),
('750e8400-e29b-41d4-a716-446655440002', '650e8400-e29b-41d4-a716-446655440001', '1st Floor', 1),
('750e8400-e29b-41d4-a716-446655440003', '650e8400-e29b-41d4-a716-446655440001', '2nd Floor', 2);

-- Property 2: Girls Hostel with Food - 2 floors
INSERT INTO floors (id, property_id, floor_name, floor_order) VALUES
('750e8400-e29b-41d4-a716-446655440004', '650e8400-e29b-41d4-a716-446655440002', 'Ground Floor', 0),
('750e8400-e29b-41d4-a716-446655440005', '650e8400-e29b-41d4-a716-446655440002', '1st Floor', 1);

-- Property 3: Budget Hostel - Boys - 1 floor
INSERT INTO floors (id, property_id, floor_name, floor_order) VALUES
('750e8400-e29b-41d4-a716-446655440006', '650e8400-e29b-41d4-a716-446655440003', 'Ground Floor', 0);

-- ============================================================================
-- INSERT SAMPLE ROOMS
-- ============================================================================

-- Property 1 Ground Floor: 2 rooms
INSERT INTO rooms (id, floor_id, room_number, sharing_type, ac_type, attached_bathroom, base_rent) VALUES
('850e8400-e29b-41d4-a716-446655440001', '750e8400-e29b-41d4-a716-446655440001', '101', 'double', 'ac', true, 6500),
('850e8400-e29b-41d4-a716-446655440002', '750e8400-e29b-41d4-a716-446655440001', '102', 'double', 'ac', true, 6500);

-- Property 1 1st Floor: 2 rooms
INSERT INTO rooms (id, floor_id, room_number, sharing_type, ac_type, attached_bathroom, base_rent) VALUES
('850e8400-e29b-41d4-a716-446655440003', '750e8400-e29b-41d4-a716-446655440002', '201', 'triple', 'ac', false, 6000),
('850e8400-e29b-41d4-a716-446655440004', '750e8400-e29b-41d4-a716-446655440002', '202', 'double', 'non_ac', true, 5500);

-- Property 1 2nd Floor: 1 room
INSERT INTO rooms (id, floor_id, room_number, sharing_type, ac_type, attached_bathroom, base_rent) VALUES
('850e8400-e29b-41d4-a716-446655440005', '750e8400-e29b-41d4-a716-446655440003', '301', 'single', 'ac', true, 8000);

-- Property 2 Ground Floor: 2 rooms
INSERT INTO rooms (id, floor_id, room_number, sharing_type, ac_type, attached_bathroom, base_rent) VALUES
('850e8400-e29b-41d4-a716-446655440006', '750e8400-e29b-41d4-a716-446655440004', '101', 'double', 'ac', true, 7000),
('850e8400-e29b-41d4-a716-446655440007', '750e8400-e29b-41d4-a716-446655440004', '102', 'triple', 'ac', false, 6500);

-- Property 2 1st Floor: 2 rooms
INSERT INTO rooms (id, floor_id, room_number, sharing_type, ac_type, attached_bathroom, base_rent) VALUES
('850e8400-e29b-41d4-a716-446655440008', '750e8400-e29b-41d4-a716-446655440005', '201', 'double', 'non_ac', true, 6000),
('850e8400-e29b-41d4-a716-446655440009', '750e8400-e29b-41d4-a716-446655440005', '202', 'double', 'ac', true, 7500);

-- Property 3 Ground Floor: 1 room with 4 beds
INSERT INTO rooms (id, floor_id, room_number, sharing_type, ac_type, attached_bathroom, base_rent) VALUES
('850e8400-e29b-41d4-a716-446655440010', '750e8400-e29b-41d4-a716-446655440006', '101', 'four', 'non_ac', false, 5000);

-- ============================================================================
-- INSERT SAMPLE BEDS - THE CORE FEATURE
-- ============================================================================

-- Property 1, Room 101 (double): 2 beds
INSERT INTO beds (id, room_id, bed_label, bed_type, status, rent_override) VALUES
('950e8400-e29b-41d4-a716-446655440001', '850e8400-e29b-41d4-a716-446655440001', 'A', 'single', 'available', 6500),
('950e8400-e29b-41d4-a716-446655440002', '850e8400-e29b-41d4-a716-446655440001', 'B', 'single', 'occupied', NULL);

-- Property 1, Room 102 (double): 2 beds
INSERT INTO beds (id, room_id, bed_label, bed_type, status, rent_override) VALUES
('950e8400-e29b-41d4-a716-446655440003', '850e8400-e29b-41d4-a716-446655440002', 'A', 'single', 'available', 6500),
('950e8400-e29b-41d4-a716-446655440004', '850e8400-e29b-41d4-a716-446655440002', 'B', 'single', 'reserved', NULL);

-- Property 1, Room 201 (triple): 3 beds
INSERT INTO beds (id, room_id, bed_label, bed_type, status, rent_override) VALUES
('950e8400-e29b-41d4-a716-446655440005', '850e8400-e29b-41d4-a716-446655440003', 'A', 'single', 'available', 6000),
('950e8400-e29b-41d4-a716-446655440006', '850e8400-e29b-41d4-a716-446655440003', 'B', 'single', 'available', 6000),
('950e8400-e29b-41d4-a716-446655440007', '850e8400-e29b-41d4-a716-446655440003', 'C', 'single', 'occupied', NULL);

-- Property 1, Room 202 (double with bunk): 2 beds
INSERT INTO beds (id, room_id, bed_label, bed_type, status, rent_override) VALUES
('950e8400-e29b-41d4-a716-446655440008', '850e8400-e29b-41d4-a716-446655440004', 'A', 'bunk_top', 'available', 5500),
('950e8400-e29b-41d4-a716-446655440009', '850e8400-e29b-41d4-a716-446655440004', 'B', 'bunk_bottom', 'available', 5500);

-- Property 1, Room 301 (single): 1 bed
INSERT INTO beds (id, room_id, bed_label, bed_type, status, rent_override) VALUES
('950e8400-e29b-41d4-a716-446655440010', '850e8400-e29b-41d4-a716-446655440005', 'A', 'single', 'occupied', NULL);

-- Property 2, Room 101 (double): 2 beds
INSERT INTO beds (id, room_id, bed_label, bed_type, status, rent_override) VALUES
('950e8400-e29b-41d4-a716-446655440011', '850e8400-e29b-41d4-a716-446655440006', 'A', 'single', 'available', 7000),
('950e8400-e29b-41d4-a716-446655440012', '850e8400-e29b-41d4-a716-446655440006', 'B', 'single', 'available', 7000);

-- Property 2, Room 102 (triple): 3 beds
INSERT INTO beds (id, room_id, bed_label, bed_type, status, rent_override) VALUES
('950e8400-e29b-41d4-a716-446655440013', '850e8400-e29b-41d4-a716-446655440007', 'A', 'single', 'available', 6500),
('950e8400-e29b-41d4-a716-446655440014', '850e8400-e29b-41d4-a716-446655440007', 'B', 'single', 'reserved', NULL),
('950e8400-e29b-41d4-a716-446655440015', '850e8400-e29b-41d4-a716-446655440007', 'C', 'single', 'available', 6500);

-- Property 3, Room 101 (4-bed dorm): 4 beds
INSERT INTO beds (id, room_id, bed_label, bed_type, status, rent_override) VALUES
('950e8400-e29b-41d4-a716-446655440016', '850e8400-e29b-41d4-a716-446655440010', 'A', 'single', 'available', 5000),
('950e8400-e29b-41d4-a716-446655440017', '850e8400-e29b-41d4-a716-446655440010', 'B', 'single', 'available', 5000),
('950e8400-e29b-41d4-a716-446655440018', '850e8400-e29b-41d4-a716-446655440010', 'C', 'single', 'occupied', NULL),
('950e8400-e29b-41d4-a716-446655440019', '850e8400-e29b-41d4-a716-446655440010', 'D', 'single', 'available', 5000);

-- ============================================================================
-- INSERT SAMPLE SUBSCRIPTION PLANS
-- ============================================================================

INSERT INTO subscription_plans (id, name, price, duration_days, perks) VALUES
('a50e8400-e29b-41d4-a716-446655440001', 'Starter', 0, 30, ARRAY['List 1 property', 'Basic analytics']),
('a50e8400-e29b-41d4-a716-446655440002', 'Professional', 999, 30, ARRAY['List up to 5 properties', 'Advanced analytics', 'Priority support', 'Featured listings']),
('a50e8400-e29b-41d4-a716-446655440003', 'Premium', 2999, 30, ARRAY['Unlimited properties', 'Advanced analytics', '24/7 support', 'Featured on homepage', 'Lead management tools']);

-- ============================================================================
-- END OF SEED DATA
-- ============================================================================
