import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bot, MessageCircle, PackageCheck, PhoneCall, ShieldCheck, Truck, Zap, CheckCircle2, ChartNoAxesCombined, Headphones } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";

const features = [
  { icon: PhoneCall, title: "AI Voice Calling", text: "Confirm orders, verify addresses and follow up on delivery attempts with conversational AI." },
  { icon: MessageCircle, title: "WhatsApp Automation", text: "Send order confirmations, COD reminders and delivery updates through approved templates." },
  { icon: Truck, title: "Smart Delivery Tracking", text: "Bring courier updates into one view and respond faster when a shipment needs attention." },
  { icon: Bot, title: "AI Customer Assistant", text: "Understand customer intent, detect sentiment and help your team resolve queries." },
  { icon: ChartNoAxesCombined, title: "Actionable Analytics", text: "Understand order outcomes, communication performance and operational bottlenecks." },
  { icon: ShieldCheck, title: "Built for Teams", text: "Manage sellers, team access and business data with tenant-aware platform architecture." },
];

function DashboardPreview() {
  return <div className="relative mx-auto w-full max-w-[570px]">
    <div className="absolute -inset-8 rounded-full soft-orb blur-2xl"/>
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_30px_100px_rgba(53,37,116,.18)] sm:p-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4"><div><p className="text-xs text-slate-400">SELLERSAATHI / OVERVIEW</p><h3 className="mt-1 font-bold">Good morning, Seller</h3></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">● All systems normal</span></div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["Total orders","2,480","+12.8%"],["Delivered","2,106","+8.4%"],["In transit","248","Live"],["Needs action","36","Review"]].map(([a,b,c])=><div key={a} className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] text-slate-500 sm:text-xs">{a}</p><p className="mt-2 text-xl font-bold text-ink">{b}</p><p className="mt-1 text-[10px] font-semibold text-emerald-600">{c}</p></div>)}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1.3fr_1fr]">
        <div className="rounded-xl border border-slate-100 p-3"><div className="flex justify-between"><p className="text-xs font-bold">Order performance</p><span className="text-[10px] text-slate-400">Last 7 days</span></div><div className="mt-5 flex h-28 items-end gap-2">{[42,60,48,76,65,90,82,100,72,88,68,95].map((h,i)=><div key={i} className="flex-1 rounded-t bg-gradient-to-t from-brand-600 to-violet-300" style={{height:`${h}%`}}/>)}</div><div className="mt-2 flex justify-between text-[9px] text-slate-400"><span>Mon</span><span>Wed</span><span>Fri</span><span>Sun</span></div></div>
        <div className="rounded-xl border border-slate-100 p-3"><p className="text-xs font-bold">Automation activity</p><div className="mt-4 space-y-4">{[["AI calls","1,284","bg-brand-500"],["WhatsApp","2,410","bg-emerald-500"],["Tracking events","986","bg-amber-500"]].map(([n,v,c])=><div key={n}><div className="flex justify-between text-[11px]"><span className="text-slate-500">{n}</span><b>{v}</b></div><div className="mt-2 h-1.5 rounded-full bg-slate-100"><div className={`h-1.5 rounded-full ${c}`} style={{width:n==="WhatsApp"?"90%":n==="AI calls"?"68%":"48%"}}/></div></div>)}</div></div>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-xl bg-brand-50 p-3"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-brand-600"><Zap size={16}/></span><div><p className="text-xs font-bold">Automation is working</p><p className="text-[10px] text-slate-500">Your order workflows are running</p></div></div><span className="text-xs font-bold text-brand-700">View activity →</span></div>
    </div>
  </div>;
}

export default function Home() {
  return <>
    <section className="hero-grid relative overflow-hidden">
      <div className="container-wide grid min-h-[650px] items-center gap-14 py-20 lg:grid-cols-[1fr_1.05fr] lg:py-24">
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-4 py-2 text-xs font-semibold text-brand-700 shadow-sm"><span className="h-2 w-2 rounded-full bg-emerald-500"/> AI-powered commerce operations</div>
          <h1 className="max-w-xl text-5xl font-bold leading-[1.08] tracking-[-.045em] text-ink sm:text-6xl">Every order deserves a <span className="gradient-text">smarter journey.</span></h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">Automate customer calls, WhatsApp updates and delivery operations — all from one intelligent platform built for e-commerce sellers.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-4 text-sm font-bold text-white shadow-xl shadow-brand-600/20 transition hover:-translate-y-0.5 hover:bg-brand-700">Start your free trial <ArrowRight size={17}/></Link>
            <Link href="/features" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm font-bold text-slate-700 hover:border-brand-200 hover:text-brand-700">Explore platform <ArrowUpRight size={17}/></Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500"><span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-emerald-500"/> Built for e-commerce</span><span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-emerald-500"/> Multi-channel workflows</span><span className="flex items-center gap-1.5"><CheckCircle2 size={15} className="text-emerald-500"/> One unified dashboard</span></div>
        </div>
        <DashboardPreview/>
      </div>
      <div className="pointer-events-none absolute -right-40 -top-48 h-[550px] w-[550px] rounded-full soft-orb"/>
    </section>

    <section className="border-y border-slate-100 bg-white py-8"><div className="container-wide flex flex-wrap items-center justify-center gap-x-12 gap-y-5 text-sm font-semibold text-slate-400"><span>MADE FOR MODERN SELLERS</span><span className="text-slate-300">Amazon sellers</span><span className="text-slate-300">D2C brands</span><span className="text-slate-300">E-commerce teams</span><span className="text-slate-300">Growing businesses</span></div></section>

    <section className="section-padding"><div className="container-wide"><SectionHeading eyebrow="One platform, more control" title="The tools your order operations need" description="Bring customer communication and delivery workflows together. Spend less time switching tools and more time growing your business."/><div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{features.map(({icon:Icon,title,text})=><div key={title} className="group rounded-2xl border border-slate-100 bg-white p-7 transition hover:-translate-y-1 hover:border-brand-100 hover:shadow-soft"><span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white"><Icon size={22}/></span><h3 className="mt-5 text-lg font-bold">{title}</h3><p className="mt-3 text-sm leading-7 text-slate-500">{text}</p><Link href="/features" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-600">Learn more <ArrowRight size={15}/></Link></div>)}</div></div></section>

    <section className="bg-[#f8f7ff] section-padding"><div className="container-wide grid items-center gap-12 lg:grid-cols-2"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-brand-600">From order to doorstep</p><h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">A connected workflow that keeps customers in the loop.</h2><p className="mt-5 leading-8 text-slate-500">SellerSaathi AI brings your order data, customer conversations and shipment updates into a single operating view. Build consistent experiences at every step.</p><div className="mt-8 space-y-5">{[["Confirm","Reach customers with AI calls and order confirmation messages."],["Communicate","Send timely WhatsApp notifications and reminders."],["Track","Monitor courier milestones and identify delivery exceptions."],["Improve","Use feedback and analytics to improve customer experience."]].map(([a,b],i)=><div key={a} className="flex gap-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-sm font-bold text-brand-600 shadow-sm">{i+1}</span><div><h3 className="font-bold">{a}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{b}</p></div></div>)}</div></div><div className="rounded-3xl border border-white bg-white p-5 shadow-soft sm:p-8"><div className="rounded-2xl bg-[#f8f7ff] p-5"><div className="flex items-center justify-between"><span className="text-sm font-bold">Order activity</span><span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700">Workflow preview</span></div><div className="mt-6 space-y-3">{[{icon:PackageCheck,title:"Order received",sub:"Order #SS-10482 created",time:"10:02 AM",color:"text-blue-600",bg:"bg-blue-50"},{icon:PhoneCall,title:"AI confirmation call",sub:"Customer confirmed the order",time:"10:04 AM",color:"text-brand-600",bg:"bg-brand-50"},{icon:MessageCircle,title:"WhatsApp notification",sub:"Confirmation message prepared",time:"10:05 AM",color:"text-emerald-600",bg:"bg-emerald-50"},{icon:Truck,title:"Shipment update",sub:"Tracking event received",time:"11:30 AM",color:"text-amber-600",bg:"bg-amber-50"}].map(({icon:Icon,title,sub,time,color,bg})=><div key={title} className="flex items-center gap-3 rounded-xl bg-white p-4"><span className={`grid h-10 w-10 place-items-center rounded-xl ${bg} ${color}`}><Icon size={19}/></span><div className="min-w-0 flex-1"><p className="text-sm font-bold">{title}</p><p className="mt-1 truncate text-xs text-slate-500">{sub}</p></div><span className="text-[10px] text-slate-400">{time}</span></div>)}</div><p className="mt-4 text-center text-[10px] text-slate-400">Illustrative workflow — integrations are added in later phases.</p></div></div></div></section>

    <section className="section-padding"><div className="container-wide"><div className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#34227f] to-[#7057e8] px-7 py-14 text-center text-white sm:px-14"><span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white/15"><Headphones size={23}/></span><h2 className="mx-auto mt-5 max-w-2xl text-3xl font-bold sm:text-4xl">Ready to make every order easier to manage?</h2><p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/75">Bring customer communication and delivery operations together with SellerSaathi AI.</p><Link href="/register" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-brand-700 hover:bg-brand-50">Get started <ArrowRight size={16}/></Link></div></div></section>
  </>;
}
