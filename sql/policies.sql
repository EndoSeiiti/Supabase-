alter policy "Enable users to view their own data only"


on "public"."orders"


to authenticated


using (


  (( SELECT auth.uid() AS uid) = customer_id)
);
