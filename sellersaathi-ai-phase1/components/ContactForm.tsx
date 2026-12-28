"use client";
import { useState } from "react";
export default function ContactForm() {
  const [sent, setSent] = useState(false);
  return <form onSubmit={e => { e.preventDefault(); setSent(true); }} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-semibold text-slate-700">Full name<input required className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100" placeholder="Your name"/></label>
      <label className="text-sm font-semibold text-slate-700">Work email<input required type="email" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100" placeholder="you@company.com"/></label>
    </div>
    <label className="block text-sm font-semibold text-slate-700">How can we help?<textarea required rows={4} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100" placeholder="Tell us about your business and requirements..."/></label>
    <button className="w-full rounded-xl bg-brand-600 px-5 py-3.5 font-semibold text-white hover:bg-brand-700" type="submit">Send message</button>
    {sent && <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Thanks! This demo form is working locally. Connect the backend in Phase 2 to deliver messages to your team.</p>}
  </form>;
}
