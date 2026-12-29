export function RaceMarquee({ items }: { items: string[] }) {
  if (!items || items.length === 0) return null;
  const doubled = [...items, ...items];

  return (
    <div className="marquee-wrapper relative overflow-hidden border-y border-[#2B334A] bg-[#141928] py-3.5">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#141928] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#141928] to-transparent" />

      <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
        {doubled.map((race, idx) => (
          <div key={idx} className="flex items-center gap-8">
            <span className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-[#D8B49A] sm:text-sm">
              {race}
            </span>
            <span className="h-1.5 w-1.5 rotate-45 bg-[#E07A5F]" aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  );
}
