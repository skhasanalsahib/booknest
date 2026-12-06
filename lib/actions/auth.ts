"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { LoginState } from "@/lib/types";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function login(
  _previousState: LoginState | undefined,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required.", email };
  }

  if (!isValidEmail(email)) {
    return { error: "Enter a valid email address.", email };
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters.", email };
  }

  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return {
      error:
        "Supabase is not configured. Add the project URL and public key (anon or publishable) to .env.local, then restart the app.",
      email,
    };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.message.toLowerCase().includes("invalid login credentials")) {
      return { error: "Incorrect email or password.", email };
    }

    if (error.message.toLowerCase().includes("email not confirmed")) {
      return {
        error: "This account is not confirmed. Confirm it in Supabase Auth.",
        email,
      };
    }

    return {
      error: "Could not sign in right now. Please try again.",
      email,
    };
  }

  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // Whatever happens, send the user back to the login screen.
  }

  redirect("/login");
}
