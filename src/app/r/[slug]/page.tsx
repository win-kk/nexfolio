/* eslint-disable @typescript-eslint/no-explicit-any */
import { notFound, redirect } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public-server";
import PrintButton from "@/components/print-button";
import { careerAssetPublicPath } from "@/lib/media";
import { resolvePublicSlug } from "@/lib/public-slug";

type PageProps = { params: Promise<{ slug: string }> };
function safeExternalUrl(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}


export default async function PublicResumePage({ params }: PageProps) {
  const { slug } = await params;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) notFound();

  const resolved = await resolvePublicSlug("resume", slug);
  if (!resolved) notFound();
  if (resolved !== slug) redirect(`/r/${resolved}`);

  try {
    const supabase = createPublicClient();
    const { data: resume } = await supabase
      .from("resumes")
      .select("name,target_role,template,public_content,updated_at")
      .eq("slug", resolved)
      .eq("is_public", true)
      .maybeSingle();

    if (!resume) notFound();
    const content: Record<string, any> = resume.public_content ?? {};
    const profile: Record<string, any> = content.profile ?? {};
    const snapshot: Record<string, any> = content.profileSnapshot ?? {};
    const experiences = Array.isArray(content.experiences) ? content.experiences : [];
    const education = Array.isArray(content.education) ? content.education : [];
    const projects = Array.isArray(content.projects) ? content.projects : [];
    const selectedSections: string[] = Array.isArray(content.sections) ? content.sections : [];
    const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(" ") || snapshot.name || resume.name;
    const avatarPath = typeof content.avatar_path === "string" && content.avatar_path
      ? content.avatar_path
      : (typeof profile.avatar_path === "string" ? profile.avatar_path : "");

    return (
      <main className="min-h-screen bg-[#f4f1eb] px-4 py-8 text-slate-900 sm:px-8">
        <div className="mx-auto max-w-[850px]"><PrintButton /></div>
        <article className={`resume-document resume-template-${(resume.template || "Professional").toLowerCase()} mx-auto max-w-[850px] border border-slate-200 bg-white px-7 py-9 shadow-xl sm:px-14 sm:py-12 print:max-w-none print:border-0 print:p-0 print:shadow-none`}>
          <header className="border-b-2 border-slate-800 pb-6">
            {avatarPath ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={careerAssetPublicPath(avatarPath)} alt="" className="mb-4 h-16 w-16 rounded-full object-cover" />
            ) : null}
            <h1 className="text-3xl font-bold tracking-tight">{fullName}</h1>
            <p className="mt-2 text-sm font-semibold text-slate-600">{profile.headline || snapshot.headline || resume.target_role}</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
              {content.includeContact === true && profile.email && <span>{profile.email}</span>}
              {content.includeContact === true && profile.location && <span>{profile.location}</span>}
              {content.includeContact === true && safeExternalUrl(profile.website_url) && <a href={safeExternalUrl(profile.website_url) ?? undefined} target="_blank" rel="noopener noreferrer" className="underline">{profile.website_url}</a>}
            </div>
          </header>
          {(selectedSections.includes("Professional summary") || selectedSections.includes("Profile")) && (profile.summary || snapshot.summary) && <section className="mt-7"><h2 className="text-xs font-bold uppercase tracking-widest">Profile</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700">{profile.summary || snapshot.summary}</p></section>}
          {selectedSections.some((section) => ["Experience","Work experience"].includes(section)) && experiences.length > 0 && <section className="mt-7"><h2 className="text-xs font-bold uppercase tracking-widest">Experience</h2><div className="mt-3 space-y-5">{experiences.map((item: any,index: number)=><div key={item.id ?? index}><div className="flex flex-wrap justify-between gap-2"><h3 className="text-sm font-bold">{item.role}</h3><span className="text-xs text-slate-500">{[item.start_date,item.end_date].filter(Boolean).join(" – ")}</span></div><p className="mt-1 text-xs font-semibold text-slate-600">{item.company}{item.location ? " · "+item.location : ""}</p>{item.description && <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{item.description}</p>}</div>)}</div></section>}
          {selectedSections.includes("Education") && education.length > 0 && <section className="mt-7"><h2 className="text-xs font-bold uppercase tracking-widest">Education</h2><div className="mt-3 space-y-4">{education.map((item: any,index: number)=><div key={item.id ?? index}><div className="flex flex-wrap justify-between gap-2"><h3 className="text-sm font-bold">{item.school}</h3><span className="text-xs text-slate-500">{[item.start_date,item.end_date].filter(Boolean).join(" – ")}</span></div><p className="mt-1 text-xs text-slate-600">{[item.degree,item.field].filter(Boolean).join(" · ")}</p></div>)}</div></section>}
          {selectedSections.includes("Skills") && Array.isArray(profile.skills) && profile.skills.length > 0 && <section className="mt-7"><h2 className="text-xs font-bold uppercase tracking-widest">Skills</h2><p className="mt-3 text-sm leading-6 text-slate-700">{profile.skills.join(" · ")}</p></section>}
          {selectedSections.includes("Projects") && projects.length > 0 && <section className="mt-7"><h2 className="text-xs font-bold uppercase tracking-widest">Projects</h2><div className="mt-3 space-y-4">{projects.map((item: any,index: number)=><div key={item.id ?? index}>{typeof item.image_path === "string" && item.image_path ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={careerAssetPublicPath(item.image_path)} alt="" className="mb-2 h-28 w-full max-w-sm rounded object-cover" />
          ) : null}<h3 className="text-sm font-bold">{item.title}</h3>{item.description && <p className="mt-1 text-sm leading-6 text-slate-700">{item.description}</p>}{safeExternalUrl(item.project_url) && <a href={safeExternalUrl(item.project_url) ?? undefined} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs text-blue-700 underline">View project</a>}</div>)}</div></section>}
          <footer className="mt-10 border-t border-slate-200 pt-4 text-center text-[10px] text-slate-400">Shared with Nexfolio</footer>
        </article>
      </main>
    );
  } catch {
    notFound();
  }
}
