import { createClient } from "@/lib/supabase/server";
import type { MemberRow } from "@/lib/types";
import { getCurrentUser } from "./auth";

function searchTerm(value: string | undefined): string {
  return (value ?? "")
    .trim()
    .slice(0, 100)
    .replace(/[,()%]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function getMembers(query?: string): Promise<MemberRow[]> {
  await getCurrentUser();

  const supabase = await createClient();
  const term = searchTerm(query);

  let request = supabase
    .from("members")
    .select("*")
    .order("name", { ascending: true });

  if (term) {
    request = request.or(
      [
        `name.ilike.%${term}%`,
        `member_code.ilike.%${term}%`,
        `email.ilike.%${term}%`,
        `phone.ilike.%${term}%`,
      ].join(","),
    );
  }

  const { data, error } = await request;

  if (error) {
    throw new Error(`Could not load members: ${error.message}`);
  }

  return (data ?? []) as MemberRow[];
}

export async function getMemberById(id: string): Promise<MemberRow | null> {
  await getCurrentUser();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load the member: ${error.message}`);
  }

  return (data as MemberRow | null) ?? null;
}
