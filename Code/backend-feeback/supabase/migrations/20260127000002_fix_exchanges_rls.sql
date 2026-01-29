-- Fix RLS policies for exchanges table to allow service role to delete

-- Drop existing policies and recreate
DROP POLICY IF EXISTS "Anyone can view active exchanges" ON exchanges;
DROP POLICY IF EXISTS "Service role can manage exchanges" ON exchanges;

-- Public can read all exchanges (for admin page to work)
CREATE POLICY "Anyone can view exchanges" ON exchanges
    FOR SELECT USING (true);

-- Service role can insert
CREATE POLICY "Service role can insert exchanges" ON exchanges
    FOR INSERT WITH CHECK (true);

-- Service role can update 
CREATE POLICY "Service role can update exchanges" ON exchanges
    FOR UPDATE USING (true) WITH CHECK (true);

-- Service role can delete
CREATE POLICY "Service role can delete exchanges" ON exchanges
    FOR DELETE USING (true);
