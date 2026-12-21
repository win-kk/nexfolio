"use client";

import { useEffect } from "react";
import { useDemoState } from "@/hooks/use-demo-state";
import { createClient } from "@/lib/supabase/client";

/** Shares the profile-first gate across the authenticated workspace and public demo. */
export function useProfileStatus() {
  const [profileCreated, setProfileCreated] = useDemoState<boolean>("nexfolio-demo-profile-created", false);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;
    let active = true;
    async function syncStatus() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!active || !user) return;
        const { data, error } = await supabase.from("profiles").select("first_name,last_name,headline,skills").eq("id", user.id).maybeSingle();
        if (error) throw error;
        if (!active) return;
        const [{ data: work, error: workError }, { data: study, error: studyError }] = await Promise.all([
          supabase.from("experiences").select("id").eq("user_id", user.id).limit(1),
          supabase.from("educations").select("id").eq("user_id", user.id).limit(1),
        ]);
        if (workError) throw workError;
        if (studyError) throw studyError;
        if (!active) return;
        setProfileCreated(Boolean(data?.first_name && data?.last_name && data?.headline && data?.skills?.length && ((work?.length ?? 0) || (study?.length ?? 0))));
      } catch {
        // Keep the local demo gate unchanged if the account check is unavailable.
      }
    }
    syncStatus();
    return () => { active = false; };
  }, [setProfileCreated]);

  return [profileCreated, setProfileCreated] as const;
}
