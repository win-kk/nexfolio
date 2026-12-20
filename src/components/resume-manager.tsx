"use client";
import {useState} from "react";
import {useDemoState} from "@/hooks/use-demo-state";
import {ArrowUpRight,Check,Eye,FileText,Plus,Trash2,X} from "lucide-react";

type Resume={id:number;name:string;role:string;purpose:string;template:string;sections:string[];updated:string};
const templates=[
 {name:"Professional",desc:"Classic single-column",accent:"#243b53",style:"classic"},
 {name:"Modern",desc:"Bold header and clean grid",accent:"#527b9b",style:"modern"},
 {name:"Minimal",desc:"Quiet, typography-led",accent:"#777777",style:"minimal"},
 {name:"Executive",desc:"Refined two-column layout",accent:"#8b6b45",style:"executive"}
];
function ResumeSheet({template="Professional",large=false}:{template?:string;large?:boolean}){
 const t=templates.find(x=>x.name===template)||templates[0];const two=t.style==="executive";
 return <div className={"mx-auto aspect-[.707] w-full max-w-[230px] overflow-hidden border border-[#d7d7d7] bg-white text-left text-[#252525] shadow-sm "+(large?"max-w-[340px]":"")}>
  <div className={"h-full p-[9%] "+(two?"grid grid-cols-[34%_1fr] gap-[7%]":"")}>
   {two&&<div className="bg-[#f1f0ed] -m-[18%] mr-0 p-[12%]"><div className="h-3 w-3 rounded-full" style={{background:t.accent}}/><div className="mt-5 h-1.5 w-full bg-[#aaa]"/><div className="mt-2 h-1 w-4/5 bg-[#ccc]"/><div className="mt-7 h-1.5 w-full bg-[#aaa]"/><div className="mt-2 h-1 w-full bg-[#ccc]"/><div className="mt-2 h-1 w-4/5 bg-[#ccc]"/></div>}
   <div className={two?"":"col-span-2"}>
    <div className="flex items-start justify-between"><div><div className="h-3 w-24 sm:w-28" style={{background:t.style==="minimal"?"#333":t.accent}}/><div className="mt-2 h-1 w-16 bg-[#aaa]"/></div>{!two&&t.style==="modern"&&<div className="h-7 w-7 rounded-full" style={{background:t.accent,opacity:.18}}/>}</div>
    <div className="mt-5 h-px w-full" style={{background:t.accent}}/>
    {["PROFILE","EXPERIENCE","EDUCATION","SKILLS","PROJECTS"].map((s,i)=><div key={s} className="mt-4"><div className="text-[5px] font-bold tracking-[.16em]" style={{color:t.accent}}>{s}</div>{i===1&&<div className="mt-2 h-1.5 w-3/4 bg-[#555]"/>}<div className="mt-1.5 h-1 w-full bg-[#dedede]"/><div className="mt-1 h-1 w-11/12 bg-[#e7e7e7]"/><div className="mt-1 h-1 w-3/4 bg-[#e7e7e7]"/></div>)}
   </div>
  </div>
 </div>;
}
export default function ResumeManager(){
 const [resumes,setResumes]=useDemoState<Resume[]>("nexfolio-demo-resumes",[
  {id:101,name:"Software Engineer",role:"Junior Software Engineer",purpose:"Job application",template:"Professional",sections:["Professional summary","Work experience","Education","Skills","Projects"],updated:""},
  {id:102,name:"Internship Resume",role:"Software Engineering Intern",purpose:"Internship",template:"Modern",sections:["Professional summary","Education","Skills","Projects"],updated:""}
 ]);
 const [chosen,setChosen]=useState("Professional");const [preview,setPreview]=useState<string|null>(null);const [notice,setNotice]=useState("");
 function createResume(){const r:Resume={id:Date.now(),name:"Untitled resume",role:"",purpose:"General",template:chosen,sections:["Professional summary","Work experience","Education","Skills","Projects"],updated:"Just now"};setResumes(v=>[...v,r]);setNotice("Resume created.");}
 function setTemplate(id:number,template:string){setResumes(v=>v.map(r=>r.id===id?{...r,template,updated:"Just now"}:r));}
 return <div className="space-y-7">
  <header className="flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#8a5d8f]">Resume builder</p><h1 className="nx-display mt-2 text-3xl sm:text-4xl">Choose your resume style<span className="text-[#e85e9e]">.</span></h1></div><button onClick={createResume} className="nx-button shrink-0 !px-3 !py-2.5 text-xs"><Plus size={14}/> Create</button></header>
  <section><div className="mb-4 flex items-center justify-between"><h2 className="nx-display text-xl">Templates</h2><span className="text-xs text-slate-500">Select to preview</span></div><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{templates.map(t=><button key={t.name} onClick={()=>{setChosen(t.name);setPreview(t.name)}} className={"rounded-xl border-2 bg-white p-3 text-left transition hover:-translate-y-0.5 "+(chosen===t.name?"border-[#171717] shadow-[3px_3px_0_#171717]":"border-slate-200")}><div className="rounded-lg bg-[#f5f4f0] p-3"><ResumeSheet template={t.name}/></div><div className="mt-3 flex items-center justify-between"><span className="text-sm font-bold">{t.name}</span>{chosen===t.name&&<Check size={15}/>}</div><p className="mt-1 text-[10px] text-slate-500">{t.desc}</p></button>)}</div></section>
  <section><div className="mb-4 flex items-center justify-between"><h2 className="nx-display text-xl">Your resumes</h2><span className="text-xs text-slate-500">{resumes.length} saved</span></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{resumes.map(r=><article key={r.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white"><button onClick={()=>setPreview(r.template)} className="block w-full bg-[#f5f4f0] p-5"><ResumeSheet template={r.template}/><span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-slate-600"><Eye size={12}/> Preview {r.template}</span></button><div className="p-4"><h3 className="text-sm font-bold">{r.name}</h3><p className="mt-1 text-xs text-slate-500">{r.role||r.purpose}</p><label className="mt-3 block text-[10px] font-semibold text-slate-500">Template<select value={r.template} onChange={e=>setTemplate(r.id,e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">{templates.map(t=><option key={t.name}>{t.name}</option>)}</select></label><div className="mt-3 flex justify-between"><button onClick={()=>setPreview(r.template)} className="inline-flex items-center gap-1 text-xs font-bold"><Eye size={13}/> Preview</button><button onClick={()=>setResumes(v=>v.filter(x=>x.id!==r.id))} aria-label="Delete resume" className="text-slate-400 hover:text-red-600"><Trash2 size={14}/></button></div></div></article>)}</div></section>
  {notice&&<p role="status" className="text-xs text-emerald-700">{notice}</p>}
  {preview&&<div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4" role="dialog" aria-modal="true" aria-label={preview+" resume preview"}><div className="my-auto w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl"><div className="mb-4 flex items-center justify-between"><div><h2 className="text-lg font-bold">{preview} template</h2><p className="text-xs text-slate-500">A4 resume preview</p></div><button onClick={()=>setPreview(null)} aria-label="Close preview"><X size={20}/></button></div><div className="max-h-[65vh] overflow-y-auto rounded-xl bg-[#f4f3ef] p-4"><ResumeSheet template={preview} large/></div><div className="mt-4 flex justify-end gap-2"><button onClick={()=>setPreview(null)} className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold">Close</button><button onClick={()=>{setChosen(preview);setPreview(null)}} className="nx-button !px-4 !py-2 text-xs">Choose this style</button></div></div></div>}
 </div>;
}