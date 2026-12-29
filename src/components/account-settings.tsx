"use client";

import { useActionState } from "react";
import { signOut } from "@/app/auth/actions";
import {
  deleteAccount,
  updatePublicationSlug,
  uploadCareerImage,
  type ActionState,
} from "@/app/dashboard/settings/actions";
import { careerAssetPublicPath } from "@/lib/media";

const initial: ActionState = {};

type ProjectOption = { id: string; title: string; image_path: string | null };
type ResumeOption = { id: string; name: string; slug: string | null; is_public: boolean };

export default function AccountSettings({
  email,
  avatarPath,
  projects,
  website,
  resumes,
  viewCount,
}: {
  email: string | null;
  avatarPath: string | null;
  projects: ProjectOption[];
  website: { id: string; slug: string; visibility: string } | null;
  resumes: ResumeOption[];
  viewCount: number;
}) {
  const [avatarState, avatarAction, avatarPending] = useActionState(uploadCareerImage, initial);
  const [projectState, projectAction, projectPending] = useActionState(uploadCareerImage, initial);
  const [slugState, slugAction, slugPending] = useActionState(updatePublicationSlug, initial);
  const [deleteState, deleteAction, deletePending] = useActionState(deleteAccount, initial);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-label font-semibold uppercase tracking-[0.12em] text-muted">Account</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink">Settings</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Manage media, public URLs, export, and deletion for {email ?? "your account"}.</p>
      </div>

      <section className="rounded-[12px] border border-hairline bg-white p-5">
        <h2 className="text-sm font-semibold text-ink">Profile photo</h2>
        <p className="mt-1 text-sm leading-6 text-muted">JPEG, PNG, or WebP up to 5 MB. Unpublished files stay private.</p>
        {avatarPath ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={careerAssetPublicPath(avatarPath)} alt="" className="mt-4 h-20 w-20 rounded-full object-cover" />
        ) : null}
        <form action={avatarAction} className="mt-4 space-y-3">
          <input type="hidden" name="category" value="avatar" />
          <input aria-label="Profile photo" name="file" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm" required />
          <button disabled={avatarPending} className="rounded-[10px] border border-hairline bg-white px-4 py-2 text-sm font-semibold text-ink disabled:opacity-50">
            {avatarPending ? "Uploading…" : "Upload photo"}
          </button>
        </form>
        {avatarState.error ? <p role="alert" className="mt-3 text-sm text-danger">{avatarState.error}</p> : null}
        {avatarState.message ? <p role="status" className="mt-3 text-sm text-success">{avatarState.message}</p> : null}
      </section>

      <section className="rounded-[12px] border border-hairline bg-white p-5">
        <h2 className="text-sm font-semibold text-ink">Project images</h2>
        <p className="mt-1 text-sm leading-6 text-muted">Attach one image to a saved profile project. Published portfolios can show it.</p>
        {projects.length === 0 ? <p className="mt-3 text-sm text-muted">Save a project in your profile first.</p> : (
          <form action={projectAction} className="mt-4 space-y-3">
            <input type="hidden" name="category" value="project" />
            <label className="block text-sm font-medium text-ink">
              Project
              <select name="projectId" className="mt-2 w-full rounded-[10px] border border-hairline bg-white px-3 py-2 text-sm" required>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>{project.title}</option>
                ))}
              </select>
            </label>
            <input aria-label="Project image" name="file" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm" required />
            <button disabled={projectPending} className="rounded-[10px] border border-hairline bg-white px-4 py-2 text-sm font-semibold text-ink disabled:opacity-50">
              {projectPending ? "Uploading…" : "Upload project image"}
            </button>
          </form>
        )}
        <ul className="mt-4 space-y-2">
          {projects.filter((project) => project.image_path).map((project) => (
            <li key={project.id} className="flex items-center gap-3 text-sm text-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={careerAssetPublicPath(project.image_path!)} alt="" className="h-10 w-10 rounded object-cover" />
              {project.title}
            </li>
          ))}
        </ul>
        {projectState.error ? <p role="alert" className="mt-3 text-sm text-danger">{projectState.error}</p> : null}
        {projectState.message ? <p role="status" className="mt-3 text-sm text-success">{projectState.message}</p> : null}
      </section>

      <section className="rounded-[12px] border border-hairline bg-white p-5">
        <h2 className="text-sm font-semibold text-ink">Public slugs</h2>
        <p className="mt-1 text-sm leading-6 text-muted">Lowercase letters, numbers, and hyphens. Old URLs redirect to the new slug while the page stays published.</p>
        {website ? (
          <form action={slugAction} className="mt-4 space-y-3">
            <input type="hidden" name="kind" value="portfolio" />
            <input type="hidden" name="resourceId" value={website.id} />
            <label className="block text-sm font-medium text-ink">
              Portfolio slug
              <input name="slug" defaultValue={website.slug} className="mt-2 w-full rounded-[10px] border border-hairline bg-white px-3 py-2 text-sm" />
            </label>
            <p className="text-xs text-muted">Current URL: /p/{website.slug} · {website.visibility === "public" ? "Published" : "Private"} · {viewCount} views</p>
            <button disabled={slugPending} className="rounded-[10px] border border-hairline bg-white px-4 py-2 text-sm font-semibold text-ink disabled:opacity-50">Save portfolio slug</button>
          </form>
        ) : <p className="mt-3 text-sm text-muted">Save your portfolio before choosing a slug.</p>}
        <div className="mt-5 space-y-4">
          {resumes.map((resume) => (
            <form key={resume.id} action={slugAction} className="space-y-2 border-t border-hairline pt-4">
              <input type="hidden" name="kind" value="resume" />
              <input type="hidden" name="resourceId" value={resume.id} />
              <label className="block text-sm font-medium text-ink">
                {resume.name}
                <input name="slug" defaultValue={resume.slug ?? ""} placeholder="resume-slug" className="mt-2 w-full rounded-[10px] border border-hairline bg-white px-3 py-2 text-sm" />
              </label>
              <p className="text-xs text-muted">{resume.slug ? `/r/${resume.slug}` : "No public slug yet"} · {resume.is_public ? "Published" : "Private"}</p>
              <button disabled={slugPending} className="rounded-[10px] border border-hairline bg-white px-4 py-2 text-sm font-semibold text-ink disabled:opacity-50">Save resume slug</button>
            </form>
          ))}
        </div>
        {slugState.error ? <p role="alert" className="mt-3 text-sm text-danger">{slugState.error}</p> : null}
        {slugState.message ? <p role="status" className="mt-3 text-sm text-success">{slugState.message}</p> : null}
      </section>

      <section className="rounded-[12px] border border-hairline bg-white p-5">
        <h2 className="text-sm font-semibold text-ink">Export account data</h2>
        <p className="mt-1 text-sm leading-6 text-muted">Download a JSON file with your profile, resumes, portfolio, and media metadata.</p>
        <a href="/api/account/export" className="mt-4 inline-flex rounded-[10px] border border-hairline bg-white px-4 py-2 text-sm font-semibold text-ink">Download JSON</a>
      </section>

      <section className="rounded-[12px] border border-hairline bg-white p-5">
        <h2 className="text-sm font-semibold text-ink">Sign out</h2>
        <p className="mt-1 text-sm leading-6 text-muted">End this session. Your saved account data stays in place.</p>
        <form action={signOut} className="mt-4">
          <button className="rounded-[10px] border border-hairline px-4 py-2 text-sm font-semibold text-ink">Sign out</button>
        </form>
      </section>

      <section className="rounded-[12px] border border-hairline bg-white p-5">
        <h2 className="text-sm font-semibold text-danger">Delete account</h2>
        <p className="mt-1 text-sm leading-6 text-muted">This removes your profile, resumes, publications, uploaded files, and sign-in. Type DELETE to confirm.</p>
        <form action={deleteAction} className="mt-4 space-y-3">
          <input name="confirm" aria-label="Type DELETE to confirm" placeholder="DELETE" className="w-full rounded-[10px] border border-hairline bg-white px-3 py-2 text-sm" />
          <button disabled={deletePending} className="rounded-[10px] border border-danger px-4 py-2 text-sm font-semibold text-danger disabled:opacity-50">
            {deletePending ? "Deleting…" : "Delete account"}
          </button>
        </form>
        {deleteState.error ? <p role="alert" className="mt-3 text-sm text-danger">{deleteState.error}</p> : null}
      </section>
    </div>
  );
}
