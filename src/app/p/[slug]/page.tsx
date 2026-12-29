/* eslint-disable @typescript-eslint/no-explicit-any */
import { notFound, redirect } from "next/navigation";
import { careerAssetPublicPath } from "@/lib/media";
import { resolvePublicSlug } from "@/lib/public-slug";
import { recordPortfolioView } from "@/lib/record-portfolio-view";
import { createPublicClient } from "@/lib/supabase/public-server";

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

function publishedImageSrc(path: unknown): string | null {
  return typeof path === "string" && path.trim() ? careerAssetPublicPath(path.trim()) : null;
}

const themes: Record<string,string> = { navy:"#142D52", blue:"#356AE6", forest:"#176B57", plum:"#6547A5" };

export default async function PublicPortfolioPage({ params }: PageProps) {
  const { slug } = await params;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) notFound();

  const resolved = await resolvePublicSlug("portfolio", slug);
  if (!resolved) notFound();
  if (resolved !== slug) redirect(`/p/${resolved}`);

  try {
    const supabase = createPublicClient();
    const { data: website } = await supabase
      .from("website_publications")
      .select("title,theme,published_snapshot,visibility")
      .eq("slug", resolved)
      .eq("visibility", "public")
      .maybeSingle();

    if (!website) notFound();
    await recordPortfolioView(resolved);
    const content: Record<string, any> = website.published_snapshot ?? {};
    const accent = themes[website.theme ?? content.theme] ?? themes.navy;
    const projects = Array.isArray(content.projects) && content.projects.length > 0 ? content.projects : (Array.isArray(content.profileProjects) ? content.profileProjects : []);
    const enabled = Array.isArray(content.enabled) ? content.enabled : ["About me","Selected projects"];
    const avatarSrc = publishedImageSrc(content.avatar_path || content.profile?.avatar_path);

    return (
      <main className="min-h-screen bg-white text-slate-900">
        <header className="mx-auto max-w-5xl px-6 py-20 sm:px-10">
          <div className="h-1.5 w-14 rounded-full" style={{backgroundColor:accent}}/>
          {avatarSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarSrc} alt="" className="mt-7 h-20 w-20 rounded-full object-cover" />
          ) : null}
          <h1 className="mt-7 text-4xl font-bold tracking-tight sm:text-6xl">{content.title || website.title}</h1>
          <p className="mt-4 text-lg font-semibold" style={{color:accent}}>{content.headline}</p>
          {enabled.includes("About me") && <p className="mt-8 max-w-3xl whitespace-pre-line text-base leading-8 text-slate-600">{content.about}</p>}
          {enabled.filter((section: string)=>section!=="About me").map((section: string)=><section key={section} className="mt-16 border-t border-slate-100 pt-8"><h2 className="text-sm font-bold uppercase tracking-widest" style={{color:accent}}>{section}</h2>{section==="Selected projects" ? <div className="mt-6 grid gap-4 sm:grid-cols-2">{projects.map((project: any,index: number)=>{
            const imageSrc = publishedImageSrc(project.image_path);
            return <article key={project.id ?? index} className="rounded-2xl border border-slate-200 p-5">{imageSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageSrc} alt="" className="mb-4 h-36 w-full rounded-xl object-cover" />
            ) : null}<h3 className="font-bold">{project.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{project.description}</p>{safeExternalUrl(project.link || project.project_url) && <a href={safeExternalUrl(project.link || project.project_url) ?? undefined} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-xs font-bold underline" style={{color:accent}}>View project</a>}</article>;
          })}</div> : section==="Experience" ? <div className="mt-6 space-y-6">{(content.experiences ?? []).map((item: any,index: number)=><article key={item.id ?? index}><div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold">{item.role}</h3><span className="text-xs text-slate-400">{[item.start_date,item.end_date].filter(Boolean).join(" – ")}</span></div><p className="mt-1 text-sm text-slate-500">{item.company}</p><p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">{item.description}</p></article>)}</div> : section==="Education" ? <div className="mt-6 space-y-4">{(content.education ?? []).map((item: any,index: number)=><article key={item.id ?? index}><h3 className="font-bold">{item.school}</h3><p className="mt-1 text-sm text-slate-600">{[item.degree,item.field].filter(Boolean).join(" · ")}</p><p className="mt-1 text-xs text-slate-400">{[item.start_date,item.end_date].filter(Boolean).join(" – ")}</p></article>)}</div> : section==="Skills" ? <p className="mt-4 text-sm leading-7 text-slate-600">{(content.profile?.skills ?? []).join(" · ")}</p> : section==="Certifications" ? <p className="mt-4 text-sm leading-7 text-slate-600">{(content.profile?.certifications ?? []).join(" · ")}</p> : section==="Contact" ? <div className="mt-4 space-y-2 text-sm text-slate-600">{content.profile?.email && <p>{content.profile.email}</p>}{safeExternalUrl(content.profile?.website_url) && <a className="block underline" href={safeExternalUrl(content.profile?.website_url) ?? undefined} target="_blank" rel="noopener noreferrer">{content.profile.website_url}</a>}</div> : <p className="mt-4 text-sm text-slate-500">This section is part of this portfolio.</p>}</section>)}
        </header>
        <footer className="border-t border-slate-100 py-6 text-center text-xs text-slate-400">Made with Nexfolio</footer>
      </main>
    );
  } catch {
    notFound();
  }
}
