-- Check if triggers exist
SELECT tgname, tgenabled 
FROM pg_trigger 
WHERE tgname LIKE '%auth%' OR tgname LIKE '%profile%' OR tgname LIKE '%wallet%';

-- Check if trigger function exists
SELECT proname 
FROM pg_proc 
WHERE proname = 'handle_new_user';

-- Check latest user (should have matching profile)
SELECT 
  u.id as user_id,
  u.email,
  u.created_at as user_created,
  p.id as profile_id,
  p.full_name,
  p.created_at as profile_created
FROM auth.users u
LEFT JOIN profiles p ON u.id = p.id
ORDER BY u.created_at DESC
LIMIT 5;

-- Check wallet balances
SELECT 
  wb.user_id,
  wb.available_balance,
  wb.pending_balance,
  p.email
FROM wallet_balances wb
LEFT JOIN profiles p ON wb.user_id = p.id
ORDER BY wb.created_at DESC
LIMIT 5;
