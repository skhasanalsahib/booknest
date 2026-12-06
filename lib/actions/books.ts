"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/data/auth";
import { createClient } from "@/lib/supabase/server";
import type {
  BookFormField,
  BookFormState,
  DeleteBookState,
} from "@/lib/types";
import { isUuid } from "@/lib/validation";

const MAX_COPIES = 10_000;

type BookValues = {
  title: string;
  author: string;
  isbn: string;
  category: string;
  totalCopies: number;
};

function textValue(formData: FormData, field: string): string {
  return String(formData.get(field) ?? "")
    .trim()
    .replace(/\s+/g, " ");
}

function normalizeIsbn(value: string): string {
  return value.replace(/[\s-]/g, "").toUpperCase();
}

function normalizeAuthors(value: string): {
  author: string;
  error?: string;
} {
  const authors = value
    .split(",")
    .map((author) => author.trim().replace(/\s+/g, " "))
    .filter(Boolean);

  if (authors.length === 0) {
    return { author: "", error: "At least one author is required." };
  }

  if (authors.length > 10) {
    return {
      author: authors.join(", "),
      error: "Add at most 10 authors.",
    };
  }

  if (authors.some((author) => author.length > 100)) {
    return {
      author: authors.join(", "),
      error: "Each author must be 100 characters or fewer.",
    };
  }

  return { author: authors.join(", ") };
}

function isValidIsbn(value: string): boolean {
  return /^(?:\d{9}[\dX]|\d{13})$/.test(value);
}

function parseBook(formData: FormData): {
  values: BookValues;
  fieldErrors?: Partial<Record<BookFormField, string>>;
} {
  const title = textValue(formData, "title");
  const { author, error: authorError } = normalizeAuthors(
    textValue(formData, "author"),
  );
  const isbn = normalizeIsbn(textValue(formData, "isbn"));
  const category = textValue(formData, "category");
  const copiesInput = String(formData.get("total_copies") ?? "").trim();
  const totalCopies = Number(copiesInput);

  const fieldErrors: Partial<Record<BookFormField, string>> = {};

  if (!title) {
    fieldErrors.title = "Title is required.";
  } else if (title.length > 200) {
    fieldErrors.title = "Title must be 200 characters or fewer.";
  }

  if (authorError) {
    fieldErrors.author = authorError;
  }

  if (!isbn) {
    fieldErrors.isbn = "ISBN is required.";
  } else if (!isValidIsbn(isbn)) {
    fieldErrors.isbn = "Enter a valid ISBN-10 or ISBN-13.";
  }

  if (!category) {
    fieldErrors.category = "Category is required.";
  } else if (category.length > 80) {
    fieldErrors.category = "Category must be 80 characters or fewer.";
  }

  if (
    !copiesInput ||
    !Number.isInteger(totalCopies) ||
    totalCopies < 1 ||
    totalCopies > MAX_COPIES
  ) {
    fieldErrors.total_copies = `Enter a whole number from 1 to ${MAX_COPIES}.`;
  }

  return {
    values: { title, author, isbn, category, totalCopies },
    fieldErrors:
      Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
  };
}

function mutationError(error: { code?: string; message: string }): BookFormState {
  if (error.code === "23505") {
    return {
      fieldErrors: { isbn: "A book with this ISBN already exists." },
    };
  }

  if (
    error.code === "P0001" ||
    error.message.toLowerCase().includes("total copies cannot be lower")
  ) {
    return {
      fieldErrors: {
        total_copies:
          "Total copies cannot be lower than the number of active loans.",
      },
    };
  }

  return {
    error: "Could not save the book right now. Please try again.",
  };
}

export async function createBook(
  _previousState: BookFormState | undefined,
  formData: FormData,
): Promise<BookFormState> {
  await getCurrentUser();

  const { values, fieldErrors } = parseBook(formData);

  if (fieldErrors) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("books").insert({
    title: values.title,
    author: values.author,
    isbn: values.isbn,
    category: values.category,
    total_copies: values.totalCopies,
    available_copies: values.totalCopies,
  });

  if (error) {
    return mutationError(error);
  }

  revalidatePath("/books");
  revalidatePath("/dashboard");
  redirect("/books?created=1");
}

export async function updateBook(
  _previousState: BookFormState | undefined,
  formData: FormData,
): Promise<BookFormState> {
  await getCurrentUser();

  const id = String(formData.get("id") ?? "");

  if (!isUuid(id)) {
    return { error: "This book could not be found." };
  }

  const { values, fieldErrors } = parseBook(formData);

  if (fieldErrors) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("books")
    .update({
      title: values.title,
      author: values.author,
      isbn: values.isbn,
      category: values.category,
      total_copies: values.totalCopies,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return mutationError(error);
  }

  if (!data) {
    return { error: "This book could not be found. It may have been deleted." };
  }

  revalidatePath("/books");
  revalidatePath("/dashboard");
  redirect("/books?updated=1");
}

export async function deleteBook(
  _previousState: DeleteBookState | undefined,
  formData: FormData,
): Promise<DeleteBookState> {
  await getCurrentUser();

  const id = String(formData.get("id") ?? "");

  if (!isUuid(id)) {
    return { error: "This book could not be found." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("books")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "23503") {
      return {
        error: "This book has loan history and cannot be deleted.",
      };
    }

    return { error: "Could not delete this book. Please try again." };
  }

  if (!data) {
    return { error: "This book could not be found." };
  }

  revalidatePath("/books");
  revalidatePath("/dashboard");
  redirect("/books?deleted=1");
}
