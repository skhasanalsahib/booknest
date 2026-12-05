import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { CurrentUser } from "@/lib/types";

// React cache keeps one auth lookup per request when the layout and a page both
// need the user. The proxy redirect is only an optimistic check; data reads must
// verify the session too.
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/login");
  }

  return {
    id: data.user.id,
    email: data.user.email ?? "",
  };
});
