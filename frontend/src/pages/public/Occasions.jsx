import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { usePublicOccasions } from "../../utils/publicOccasions.js";

import celebration from "../../assets/images/bestseller_celebration_luxury.webp";
import wedding from "../../assets/images/bestseller_wedding_luxury.webp";
import festive from "../../assets/images/bestseller_festive_luxury.webp";
import executive from "../../assets/images/bestseller_executive_luxury.webp";
import gourmet from "../../assets/images/bestseller_gourmet_luxury.webp";
const categoryImage = name => /wedding|anniversary|engagement/i.test(name) ? wedding : /festival|festive|religio/i.test(name) ? festive : /corporate|business|professional/i.test(name) ? executive : /birth|family|celebrat/i.test(name) ? celebration : gourmet;
const PAGE_SIZE = 24;
const categoryOf = o => String(o.category || "Other occasions").trim() || "Other occasions";
const normalize = value => String(value || "").toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const buttonClass = "min-h-10 border border-[#D8CDBD] px-3 py-2 text-[14px] disabled:opacity-40";
export default function Occasions() {
  const { occasions, loading, error } = usePublicOccasions();
  const [params, setParams] = useSearchParams();
  const [expanded, setExpanded] = useState(false);
  const category = params.get("category") || "";
  const query = params.get("q") || "";
  const letter = params.get("letter") || "";
  const sort = params.get("sort") || "priority";
  const update = (changes, replace = false) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    Object.entries(changes).forEach(([k,v]) => v ? next.set(k,String(v)) : next.delete(k));
    setParams(next,{replace,preventScrollReset:true});
  };
  const rows = useMemo(() => [...new Map(occasions.filter(o=>o?.slug && o?.name).map(o=>[o.slug,o])).values()], [occasions]);
  const categories = useMemo(() => {
    const counts = new Map();
    rows.forEach(o=>counts.set(categoryOf(o),(counts.get(categoryOf(o)) || 0)+1));
    return [...counts].sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0]));
  },[rows]);
  const filtered = useMemo(()=>{
    const terms = normalize(query).split(" ").filter(Boolean);
    const result = rows.filter(o=>(!category || categoryOf(o)===category) && (!letter || (letter==="#" ? !/^[A-Z]/i.test(o.name) : o.name.toUpperCase().startsWith(letter))) && terms.every(t=>normalize([o.name,o.category,o.seoKeyword].join(" ")).includes(t)));
    if(sort==="az") result.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
    return result;
  },[rows,category,query,letter,sort]);
  const pages = Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));
  const page = Math.min(pages,Math.max(1,Math.floor(Number(params.get("page")) || 1)));
  const visible = filtered.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);
  const changePage = n => {update({page:n});};
  return <main className="min-h-[80vh] bg-[#faf8f4] px-4 pb-16 pt-28 text-[#28221C] sm:px-8 lg:px-12">
    <div className="mx-auto max-w-[1320px]">
      <Link to="/gifts" className="text-[14px] text-[#765936]">← All hampers</Link>
      <header className="relative mt-4 grid overflow-hidden rounded-xl bg-[#eae0d0] sm:grid-cols-[1fr_1fr]">
        <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
          <p className="text-[13px] font-medium text-[#795b36]">Find a gift for</p>
          <h1 style={{fontSize:"clamp(24px,3vw,38px)",lineHeight:1.2,fontWeight:600,margin:"8px 0 20px"}}>Every special moment.</h1>
          <label className="flex min-h-12 items-center gap-3 rounded-lg border border-[#cdbda5] bg-white px-4"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg><input type="search" aria-label="Find an occasion" value={query} onChange={e=>update({q:e.target.value,category:"",letter:""},true)} placeholder="Birthday, wedding, thank you…" className="min-w-0 flex-1 bg-transparent py-3 text-[16px] outline-none"/></label>
          {!loading && !error && <p className="mt-3 text-[13px] text-[#65594c]">{rows.length} {rows.length===1?"occasion":"occasions"} to explore</p>}
        </div>
        <img src={celebration} alt="Elegant gifting arrangement" className="h-44 w-full object-cover sm:h-full sm:max-h-[300px]" decoding="async"/>
      </header>
      {loading ? <div role="status" className="grid grid-cols-2 gap-3 py-8 sm:grid-cols-4">{[0,1,2,3].map(i=><div key={i} className="h-32 animate-pulse rounded-lg bg-[#eee5d8] motion-reduce:animate-none"/>)}<span className="sr-only">Loading occasions</span></div> : error ? <div role="alert" className="py-10">{error} <button onClick={()=>window.location.reload()} className="underline">Retry</button></div> : <>
        {categories.length>1 && <section className="mt-8"><div className="mb-4 flex items-center justify-between gap-3"><p className="text-[16px] font-semibold">Explore by category</p><button className="text-[13px] underline" onClick={()=>update({category:"",letter:"",q:""})}>All categories</button></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{(expanded?categories:categories.slice(0,5)).map(([name,count])=><button key={name} aria-pressed={category===name} onClick={()=>update({category:name,letter:"",q:""})} className={`group relative min-h-[130px] overflow-hidden rounded-lg text-left ring-offset-2 ${category===name?"ring-2 ring-[#987343]":""}`}><img src={categoryImage(name)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"/><span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"/><span className="relative flex min-h-[130px] flex-col justify-end p-3 text-white"><span className="text-[14px] font-semibold">{name}</span><span className="text-[13px]">{count} occasions</span></span></button>)}</div>{categories.length>5 && <button onClick={()=>setExpanded(v=>!v)} className="mt-3 text-[14px] underline">{expanded?"Show fewer":`Explore all ${categories.length} categories`}</button>}</section>}
        <section className="mt-8 rounded-xl border border-[#e6ddcf] bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[16px] font-semibold">{category || "Choose an occasion"}</p><p className="mt-1 text-[13px] text-[#75695e]">{filtered.length} available {filtered.length===1?"occasion":"occasions"}</p></div>{rows.length>12 && <select aria-label="Sort occasions" value={sort} onChange={e=>update({sort:e.target.value})} className="rounded-md border border-[#d8cdbd] bg-white px-3 py-2 text-[14px]"><option value="priority">Recommended</option><option value="az">A–Z</option></select>}</div>
          {(rows.length>24 || letter) && <div className="my-4 flex flex-wrap gap-1" aria-label="Browse alphabetically">{["",..."ABCDEFGHIJKLMNOPQRSTUVWXYZ","#"].map(l=>{const available=!l||rows.some(o=>(!category||categoryOf(o)===category)&&(l==="#"?!/^[A-Z]/i.test(o.name):o.name.toUpperCase().startsWith(l)));return <button key={l} disabled={!available} aria-pressed={letter===l} onClick={()=>update({letter:l})} className={`min-h-9 min-w-9 rounded px-2 text-[13px] disabled:opacity-30 ${letter===l?"bg-[#30291f] text-white":"bg-[#f2ede5]"}`}>{l||"All"}</button>})}</div>}
          {(category||query||letter) && <button onClick={()=>update({category:"",q:"",letter:""})} className="mt-3 text-[13px] underline">Clear filters</button>}
          {visible.length ? <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{visible.map(o=><Link key={o.slug} to={`/occasions/${encodeURIComponent(o.slug)}`} className="group flex min-h-[84px] items-center gap-3 rounded-lg border border-[#e6ddcf] bg-[#fcfaf7] p-2 transition-colors hover:border-[#a4875d] hover:bg-[#f3eadc]"><img src={categoryImage(categoryOf(o))} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-md object-cover"/><span className="min-w-0 flex-1"><span className="block break-words text-[15px] font-semibold">{o.name}</span><span className="mt-1 block text-[13px] text-[#75695e]">{categoryOf(o)}</span></span><span aria-hidden="true" className="pr-2 text-[#927445]">↗</span></Link>)}</div>:<p className="py-12 text-center text-[14px]">No matching occasions.</p>}
          {pages>1 && <nav aria-label="Occasion pages" className="mt-6 flex flex-wrap items-center justify-between gap-3"><button className={buttonClass} disabled={page===1} onClick={()=>changePage(page-1)}>Previous</button><span className="text-[14px]">Page {page} of {pages}</span><button className={buttonClass} disabled={page===pages} onClick={()=>changePage(page+1)}>Next</button></nav>}
        </section>
      </>}
    </div>
  </main>;
}
