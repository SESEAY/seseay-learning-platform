import { Globe } from "lucide-react";

export default function PageBanner({ eyebrow, title, description }) {
  return (
    <section className="relative isolate overflow-hidden bg-primary text-inverse">
      <div className="container-page relative py-9 sm:py-12">
        <Globe aria-hidden="true" strokeWidth={0.9} className="pointer-events-none absolute -right-8 -top-16 -z-10 hidden size-72 opacity-[.15] md:block lg:right-10 lg:size-80" />
        <p className="text-xs font-bold uppercase tracking-widest">{eyebrow}</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed sm:text-base">{description}</p>
      </div>
    </section>
  );
}
