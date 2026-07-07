-- ============================================================================
-- Add 'forwarded' status to enquiries table
-- ============================================================================

-- PostgreSQL requires us to drop the existing constraint and add a new one
ALTER TABLE enquiries DROP CONSTRAINT IF EXISTS enquiries_status_check;
ALTER TABLE enquiries ADD CONSTRAINT enquiries_status_check CHECK (status IN ('new', 'forwarded', 'contacted', 'converted', 'closed'));
