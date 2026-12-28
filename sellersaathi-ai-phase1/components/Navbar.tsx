"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import Logo from "./Logo";

const links = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
      <div className="container-wide flex h-[76px] items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex">
          {links.map(link => <Link key={link.href} href={link.href} className="text-sm font-medium text-slate-600 transition hover:text-brand-600">{link.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login" className="px-4 py-2.5 text-sm font-semibold text-slate-700 hover:text-brand-600">Log in</Link>
          <Link href="/register" className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700">Start free trial <span aria-hidden>→</span></Link>
        </div>
        <button onClick={() => setOpen(!open)} className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden" aria-label="Toggle navigation" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && <div className="border-t border-slate-100 bg-white px-5 py-4 md:hidden">
        <nav className="container-wide flex flex-col gap-1">
          {links.map(link => <Link onClick={() => setOpen(false)} key={link.href} href={link.href} className="rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-brand-50">{link.label}</Link>)}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Link onClick={() => setOpen(false)} href="/login" className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold">Log in</Link>
            <Link onClick={() => setOpen(false)} href="/register" className="rounded-xl bg-brand-600 px-4 py-3 text-center text-sm font-semibold text-white">Start free trial</Link>
          </div>
        </nav>
      </div>}
    </header>
  );
}
