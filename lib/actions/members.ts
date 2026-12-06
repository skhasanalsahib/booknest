"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/data/auth";
import { createClient } from "@/lib/supabase/server";
import type {
  DeleteMemberState,
  MemberFormField,
  MemberFormState,
} from "@/lib/types";
import { isUuid, isValidEmail } from "@/lib/validation";

type MemberValues = {
  memberCode: string;
  name: string;
  email: string;
  phone: string;
};

function textValue(formData: FormData, field: string): string {
  return String(formData.get(field) ?? "")
    .trim()
    .replace(/\s+/g, " ");
}

function parseMember(formData: FormData): {
  values: MemberValues;
  fieldErrors?: Partial<Record<MemberFormField, string>>;
} {
  const memberCode = textValue(formData, "member_code").toUpperCase();
  const name = textValue(formData, "name");
  const email = textValue(formData, "email").toLowerCase();
  const phone = textValue(formData, "phone");

  const fieldErrors: Partial<Record<MemberFormField, string>> = {};

  if (!memberCode) {
    fieldErrors.member_code = "Member code is required.";
  } else if (!/^[A-Z0-9-]{2,20}$/.test(memberCode)) {
    fieldErrors.member_code =
      "Use 2-20 letters, numbers, or hyphens (for example BN-2026-001).";
  }

  if (!name) {
    fieldErrors.name = "Name is required.";
  } else if (name.length > 200) {
    fieldErrors.name = "Name must be 200 characters or fewer.";
  }

  if (!email) {
    fieldErrors.email = "Email is required.";
  } else if (email.length > 200) {
    fieldErrors.email = "Email must be 200 characters or fewer.";
  } else if (!isValidEmail(email)) {
    fieldErrors.email = "Enter a valid email address.";
  }

  if (!phone) {
    fieldErrors.phone = "Phone is required.";
  } else if (
    !/^[0-9+() -]{6,20}$/.test(phone) ||
    phone.replace(/\D/g, "").length < 6
  ) {
    fieldErrors.phone =
      "Use 6-20 digits with optional spaces, +, -, or parentheses.";
  }

  return {
    values: { memberCode, name, email, phone },
    fieldErrors:
      Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
  };
}

function mutationError(error: { code?: string; message: string }): MemberFormState {
  if (error.code === "23505") {
    return {
      fieldErrors: {
        member_code: "A member with this code already exists.",
      },
    };
  }

  return {
    error: "Could not save the member right now. Please try again.",
  };
}

export async function createMember(
  _previousState: MemberFormState | undefined,
  formData: FormData,
): Promise<MemberFormState> {
  await getCurrentUser();

  const { values, fieldErrors } = parseMember(formData);

  if (fieldErrors) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("members").insert({
    member_code: values.memberCode,
    name: values.name,
    email: values.email,
    phone: values.phone,
  });

  if (error) {
    return mutationError(error);
  }

  revalidatePath("/members");
  revalidatePath("/dashboard");
  redirect("/members?created=1");
}

export async function updateMember(
  _previousState: MemberFormState | undefined,
  formData: FormData,
): Promise<MemberFormState> {
  await getCurrentUser();

  const id = String(formData.get("id") ?? "");

  if (!isUuid(id)) {
    return { error: "This member could not be found." };
  }

  const { values, fieldErrors } = parseMember(formData);

  if (fieldErrors) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .update({
      member_code: values.memberCode,
      name: values.name,
      email: values.email,
      phone: values.phone,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return mutationError(error);
  }

  if (!data) {
    return {
      error: "This member could not be found. They may have been deleted.",
    };
  }

  revalidatePath("/members");
  revalidatePath("/dashboard");
  redirect("/members?updated=1");
}

export async function deleteMember(
  _previousState: DeleteMemberState | undefined,
  formData: FormData,
): Promise<DeleteMemberState> {
  await getCurrentUser();

  const id = String(formData.get("id") ?? "");

  if (!isUuid(id)) {
    return { error: "This member could not be found." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("members")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "23503") {
      return {
        error: "This member has loan history and cannot be deleted.",
      };
    }

    return { error: "Could not delete this member. Please try again." };
  }

  if (!data) {
    return { error: "This member could not be found." };
  }

  revalidatePath("/members");
  revalidatePath("/dashboard");
  redirect("/members?deleted=1");
}
