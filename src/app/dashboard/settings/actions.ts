"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  CAREER_ASSETS_BUCKET,
  extensionForImageType,
  validateImageUpload,
} from "@/lib/media";
import { validateVanitySlug } from "@/lib/slug";
import { createServiceClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type ActionState = { error?: string; message?: string };

async function requireUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard/settings");
  return { supabase, user };
}

export async function uploadCareerImage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();
  const file = formData.get("file");
  const category = String(formData.get("category") ?? "other");
  const projectId = String(formData.get("projectId") ?? "");

  if (!(file instanceof File)) return { error: "Choose an image file." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const validated = validateImageUpload({ bytes, declaredType: file.type, size: file.size });
  if (!validated.ok) return { error: validated.error };

  const folder = category === "avatar" ? "avatar" : "projects";
  const objectPath = `${user.id}/${folder}/${crypto.randomUUID()}.${extensionForImageType(validated.mime)}`;

  const { error: uploadError } = await supabase.storage
    .from(CAREER_ASSETS_BUCKET)
    .upload(objectPath, bytes, { contentType: validated.mime, upsert: false });
  if (uploadError) return { error: uploadError.message };

  const { error: mediaError } = await supabase.from("media_assets").insert({
    user_id: user.id,
    bucket_path: objectPath,
    original_name: file.name.slice(0, 180) || "image",
    mime_type: validated.mime,
    size_bytes: file.size,
    category: category === "avatar" ? "avatar" : "project",
  });
  if (mediaError) {
    await supabase.storage.from(CAREER_ASSETS_BUCKET).remove([objectPath]);
    return { error: mediaError.message };
  }

  if (category === "avatar") {
    const { data: previous } = await supabase.from("profiles").select("avatar_path").eq("id", user.id).maybeSingle();
    const { error } = await supabase.from("profiles").update({ avatar_path: objectPath }).eq("id", user.id);
    if (error) return { error: error.message };
    if (previous?.avatar_path && previous.avatar_path !== objectPath) {
      await supabase.storage.from(CAREER_ASSETS_BUCKET).remove([previous.avatar_path]);
      await supabase.from("media_assets").delete().eq("user_id", user.id).eq("bucket_path", previous.avatar_path);
    }
  } else if (projectId) {
    const { data: project } = await supabase.from("projects").select("id,image_path").eq("id", projectId).eq("user_id", user.id).maybeSingle();
    if (!project) return { error: "That project is no longer available." };
    const { error } = await supabase.from("projects").update({ image_path: objectPath }).eq("id", projectId).eq("user_id", user.id);
    if (error) return { error: error.message };
    if (project.image_path && project.image_path !== objectPath) {
      await supabase.storage.from(CAREER_ASSETS_BUCKET).remove([project.image_path]);
      await supabase.from("media_assets").delete().eq("user_id", user.id).eq("bucket_path", project.image_path);
    }
  }

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/website");
  return { message: "Image saved." };
}

export async function updatePublicationSlug(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const kind = String(formData.get("kind") ?? "");
  const resourceId = String(formData.get("resourceId") ?? "");
  const parsed = validateVanitySlug(String(formData.get("slug") ?? ""));
  if (!parsed.ok) return { error: parsed.error };
  if (kind !== "portfolio" && kind !== "resume") return { error: "Unknown publication." };
  if (!resourceId) return { error: "Save and publish this document before choosing a slug." };

  const { error } = await supabase.rpc("set_publication_slug", {
    p_kind: kind,
    p_resource_id: resourceId,
    p_slug: parsed.slug,
  });
  if (error) return { error: error.message };

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/website");
  revalidatePath("/dashboard/resumes");
  return { message: `Public slug is now ${parsed.slug}. The previous URL redirects here.` };
}

export async function deleteAccount(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const confirmation = String(formData.get("confirm") ?? "").trim();
  if (confirmation !== "DELETE") {
    return { error: "Type DELETE to confirm account deletion." };
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { error: "Account deletion is unavailable because SUPABASE_SERVICE_ROLE_KEY is not set on the server." };
  }

  const admin = createServiceClient();
  if (!admin) {
    return { error: "Account deletion is unavailable because SUPABASE_SERVICE_ROLE_KEY is not set on the server." };
  }

  const { supabase, user } = await requireUser();
  const paths = await listUserAssetPaths(admin, user.id);
  if (paths.length) {
    const { error: storageError } = await admin.storage.from(CAREER_ASSETS_BUCKET).remove(paths);
    if (storageError) return { error: storageError.message };
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) return { error: deleteError.message };

  await supabase.auth.signOut();
  redirect("/login?message=Your%20account%20and%20stored%20career%20data%20were%20deleted");
}

async function listUserAssetPaths(
  admin: NonNullable<ReturnType<typeof createServiceClient>>,
  userId: string,
): Promise<string[]> {
  const paths: string[] = [];

  async function walk(prefix: string) {
    const { data, error } = await admin.storage.from(CAREER_ASSETS_BUCKET).list(prefix, { limit: 1000 });
    if (error || !data) return;
    for (const item of data) {
      const next = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id) paths.push(next);
      else await walk(next);
    }
  }

  await walk(userId);
  return paths;
}
