import Link from "next/link";
import Logo from "./Logo";
import { Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#17152b] text-white">
      <div className="container-wide grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
        <div>
          <div className="inline-block rounded-xl bg-white px-3 py-2"><Logo /></div>
          <p className="mt-5 max-w-xs text-sm leading-7 text-slate-400">AI-powered customer communication and delivery automation that helps every order move forward.</p>
          <p className="mt-5 text-xs text-slate-500">© {new Date().getFullYear()} SellerSaathi AI. All rights reserved.</p>
        </div>
        <div><h3 className="font-semibold">Platform</h3><div className="mt-5 flex flex-col gap-3 text-sm text-slate-400"><Link href="/features" className="hover:text-white">Features</Link><Link href="/pricing" className="hover:text-white">Pricing</Link><Link href="/login" className="hover:text-white">Seller login</Link><Link href="/register" className="hover:text-white">Create account</Link></div></div>
        <div><h3 className="font-semibold">Company</h3><div className="mt-5 flex flex-col gap-3 text-sm text-slate-400"><Link href="/about" className="hover:text-white">About us</Link><Link href="/contact" className="hover:text-white">Contact</Link><Link href="/faq" className="hover:text-white">FAQs</Link></div></div>
        <div><h3 className="font-semibold">Get in touch</h3><div className="mt-5 flex flex-col gap-4 text-sm text-slate-400"><p className="flex items-center gap-3"><Mail size={16}/> hello@sellersaathi.ai</p><p className="flex items-center gap-3"><Phone size={16}/> Contact sales</p><p className="flex items-center gap-3"><MapPin size={16}/> India</p></div></div>
      </div>
      <div className="border-t border-white/10"><div className="container-wide flex flex-col justify-between gap-3 py-5 text-xs text-slate-500 sm:flex-row"><span>Built for modern commerce teams.</span><span>Privacy · Terms · Security</span></div></div>
    </footer>
  );
}
