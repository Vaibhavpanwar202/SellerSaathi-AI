import Link from "next/link";
import { Bot } from "lucide-react";

export default function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 font-bold tracking-tight text-ink" aria-label="SellerSaathi AI home">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white shadow-lg shadow-brand-500/20"><Bot size={23} /></span>
      <span className="text-[19px]">SellerSaathi<span className="text-brand-600"> AI</span></span>
    </Link>
  );
}
