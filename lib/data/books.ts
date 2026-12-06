import { createClient } from "@/lib/supabase/server";
import type { BookRow } from "@/lib/types";
import { getCurrentUser } from "./auth";

function searchTerm(value: string | undefined): string {
  return (value ?? "")
    .trim()
    .slice(0, 100)
    .replace(/[,()%]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function getBooks(query?: string): Promise<BookRow[]> {
  await getCurrentUser();

  const supabase = await createClient();
  const term = searchTerm(query);

  let request = supabase
    .from("books")
    .select("*")
    .order("title", { ascending: true });

  if (term) {
    request = request.or(
      [
        `title.ilike.%${term}%`,
        `author.ilike.%${term}%`,
        `isbn.ilike.%${term}%`,
        `category.ilike.%${term}%`,
      ].join(","),
    );
  }

  const { data, error } = await request;

  if (error) {
    throw new Error(`Could not load books: ${error.message}`);
  }

  return (data ?? []) as BookRow[];
}

export async function getBookById(id: string): Promise<BookRow | null> {
  await getCurrentUser();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load the book: ${error.message}`);
  }

  return (data as BookRow | null) ?? null;
}
