# Supabase project notes

The client in assets/config.js connects to the existing project dsuxcwhybfqonpitpbun using its public publishable key. Never include a service-role key in this Android client.

The existing project schema and RLS policies were provisioned previously. This source snapshot includes the auth metadata/RPC hardening migration and the 2.1 National ID/policy-consent migration. The profiles table has RLS enabled with authenticated self-read/self-insert/self-update policies and the existing platform-admin policy.

Apply migrations in version order to a new environment only after restoring the existing base schema. The 2.1 migration assumes public.profiles and public.handle_new_student_profile() already exist.
