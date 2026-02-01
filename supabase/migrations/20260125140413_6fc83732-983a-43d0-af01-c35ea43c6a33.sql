-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Service role can insert user roles" ON public.user_roles;

-- The trigger function uses SECURITY DEFINER which bypasses RLS, so we don't need a permissive insert policy