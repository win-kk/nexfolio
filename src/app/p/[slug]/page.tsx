import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type PageProps = { params: Promise<{ slug: string }> };

const themes: Record<string,string> = { navy:"#142D52", blue:"#356AE6", forest:"#176B57", plum:"#6547A5" };

export default async function PublicPortfolioPage({ params }: PageProps) {
  const { slug } = await params;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) notFound();

  try {
    const supabase = await createClient();
    const { data: website } = await supabase
      .from("websites")
      .select("title,theme,content")
      .eq("slug", slug)
      .eq("is_public", true)
      .maybeSingle();

    if (!website) notFound();
    const content = website.content ?? {};
    const accent = themes[website.theme ?? content.theme] ?? themes.navy;
    const projects = Array.isArray(content.projects) ? content.projects : [];
    const enabled = Array.isArray(content.enabled) ? content.enabled : ["About me","Selected projects"];

    return (
      <main className="min-h-screen bg-white text-slate-900">
        <header className="mx-auto max-w-5xl px-6 py-20 sm:px-10">
          <div className="h-1.5 w-14 rounded-full" style={{backgroundColor:accent}}/>
          <h1 className="mt-7 text-4xl font-bold tracking-tight sm:text-6xl">{content.title || website.title}</h1>
          <p className="mt-4 text-lg font-semibold" style={{color:accent}}>{content.headline}</p>
          {enabled.includes("About me") && <p className="mt-8 max-w-3xl whitespace-pre-line text-base leading-8 text-slate-600">{content.about}</p>}
          {enabled.filter((section: string)=>section!=="About me").map((section: string)=><section key={section} className="mt-16 border-t border-slate-100 pt-8"><h2 className="text-sm font-bold uppercase tracking-widest" style={{color:accent}}>{section}</h2>{section==="Selected projects" ? <div className="mt-6 grid gap-4 sm:grid-cols-2">{projects.map((project: any,index: number)=><article key={project.id ?? index} className="rounded-2xl border border-slate-200 p-5"><h3 className="font-bold">{project.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{project.description}</p>{project.link && <a href={project.link} className="mt-4 inline-block text-xs font-bold underline" style={{color:accent}}>View project</a>}</article>)}</div> : <p className="mt-4 text-sm text-slate-500">This section is part of this portfolio.</p>}</section>)}
        </header>
        <footer className="border-t border-slate-100 py-6 text-center text-xs text-slate-400">Made with Nexfolio</footer>
      </main>
    );
  } catch {
    notFound();
  }
}
