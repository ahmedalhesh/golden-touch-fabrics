-- Allow admins to read all banners (including inactive) for management
CREATE POLICY "Admins can read all banners"
ON public.banners
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Allow admins to read all branches (including inactive) for management
CREATE POLICY "Admins can read all branches"
ON public.branches
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Allow admins to read all phone numbers (including inactive) for management
CREATE POLICY "Admins can read all phone numbers"
ON public.phone_numbers
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));