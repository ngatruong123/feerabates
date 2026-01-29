-- ================================================
-- DIAGNOSTIC: Check all triggers on auth.users
-- Run this FIRST to see what's happening
-- ================================================

-- 1. List ALL triggers on auth.users table
SELECT 
    tgname AS trigger_name,
    proname AS function_name,
    pg_get_functiondef(tgfoid) AS function_definition
FROM pg_trigger t
JOIN pg_proc p ON t.tgfoid = p.oid
WHERE tgrelid = 'auth.users'::regclass
AND NOT tgisinternal;

-- 2. Check if handle_new_user function exists and its definition
SELECT 
    proname AS name,
    pg_get_functiondef(oid) AS definition
FROM pg_proc 
WHERE proname = 'handle_new_user';

-- 3. Check profiles table structure (required columns)
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'profiles'
ORDER BY ordinal_position;
