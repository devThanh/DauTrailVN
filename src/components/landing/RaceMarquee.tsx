export function RaceMarquee({ items }: { items: string[] }) {
  if (!items || items.length === 0) return null;
  const doubled = [...items, ...items];

  return (
    <div className="marquee-wrapper relative overflow-hidden border-y border-[#1F2A22] bg-[#121813]/70 py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[#0A0D0B] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[#0A0D0B] to-transparent" />

      <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
        {doubled.map((race, idx) => (
          <div key={idx} className="flex items-center gap-8">
            <span className="font-display text-lg uppercase tracking-widest text-[#EDEFE8]/80 sm:text-xl">
              {race}
            </span>
            <span className="h-1.5 w-1.5 rotate-45 bg-[#FF6A2B]" aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  );
}
