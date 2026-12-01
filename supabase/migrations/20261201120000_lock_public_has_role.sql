-- Visitors could call public.has_role(any_user_id, 'admin') through the API and learn which accounts
-- are admins. Nothing uses this public copy any more: every access rule checks roles with
-- private.has_role, and the site and edge functions read user_roles directly.
-- Only the server (service_role) keeps access.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;
