export default function SectionHeading({ eyebrow, title, description, center = true }: { eyebrow: string; title: string; description: string; center?: boolean }) {
  return <div className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
    <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-brand-600">{eyebrow}</p>
    <h2 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">{title}</h2>
    <p className="mt-4 text-base leading-7 text-slate-500">{description}</p>
  </div>;
}
