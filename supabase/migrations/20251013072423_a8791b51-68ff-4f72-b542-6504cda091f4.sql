-- Fix RLS policy to allow users to create listings without requiring seller role
DROP POLICY IF EXISTS "Sellers can insert own listings" ON public.listings;

CREATE POLICY "Users can insert own listings" 
ON public.listings 
FOR INSERT 
WITH CHECK (auth.uid() = seller_id);

-- Auto-assign seller role to new users
CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'seller'::app_role);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created_role
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_role();