-- ============================================================================
-- Create 'property-photos' Storage Bucket
-- ============================================================================

-- Create the bucket
INSERT INTO storage.buckets (id, name, public) 
VALUES ('property-photos', 'property-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Set up security policies for the bucket
-- Allow public read access to the photos
CREATE POLICY "Public Access" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'property-photos');

-- Allow authenticated users to upload photos
CREATE POLICY "Authenticated users can upload photos" 
ON storage.objects FOR INSERT 
TO authenticated 
WITH CHECK (bucket_id = 'property-photos');

-- Allow users to update/delete their own photos (optional, based on owner_id mapping, but simplified for MVP)
CREATE POLICY "Authenticated users can update photos" 
ON storage.objects FOR UPDATE 
TO authenticated 
USING (bucket_id = 'property-photos');

CREATE POLICY "Authenticated users can delete photos" 
ON storage.objects FOR DELETE 
TO authenticated 
USING (bucket_id = 'property-photos');
