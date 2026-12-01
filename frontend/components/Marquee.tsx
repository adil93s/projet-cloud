const WORDS = ["Concerts", "Théâtre", "Sport", "Conférences", "Festivals", "Paris", "Lyon", "Marseille", "Nantes", "Bordeaux"];

export function Marquee() {
  const row = WORDS.flatMap((w) => [w, "✺"]);
  return (
    <div aria-hidden className="overflow-hidden border-y border-ink bg-ink py-3 text-paper">
      <div className="marquee-track flex w-max">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center gap-6 pr-6">
            {row.map((word, i) => (
              <span key={i} className={word === "✺" ? "text-signal" : "font-poster text-3xl leading-none sm:text-4xl"}>
                {word}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
