import { copy, fmt, site } from "@/content";
import { withBase } from "@/lib/base-path";
import { SectionIndex } from "@/components/ui/SectionIndex";

/** Photo slots: set `photo` in site.ts (path in /public) to replace the monogram placeholder. */
function Portrait({ name, photo }: { name: string; photo: string }) {
  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- static export
      <img src={withBase(photo)} alt={name} className="aspect-[4/5] w-full object-cover grayscale-[0.35]" />
    );
  }
  return (
    <div
      role="img"
      aria-label={fmt(copy.founders.photoPending, { name })}
      className="relative grid aspect-[4/5] w-full place-items-center overflow-hidden border border-line-2 bg-surface"
    >
      <span aria-hidden className="font-display text-[clamp(112px,16vw,200px)] font-[700] leading-none text-[var(--line-2)] [font-stretch:125%]">
        {name[0]}
      </span>
      <span aria-hidden className="absolute bottom-3 left-3 t-micro text-subtle">
        {fmt(copy.founders.photoPending, { name })}
      </span>
    </div>
  );
}

const links = [
  ["linkedin", "LinkedIn"],
  ["github", "GitHub"],
  ["instagram", "Instagram"],
] as const;

export function Founders() {
  const f = copy.founders;
  return (
    <section id="nosotros" aria-labelledby="nosotros-title" className="section">
      <div className="page">
        <SectionIndex id="equipo" />
        <div className="grid-page mt-12 lg:mt-16">
          <div className="col-span-4 sm:col-span-8 lg:col-span-8">
            <h2 id="nosotros-title" className="t-h2 max-w-[18ch]">
              {f.title}
            </h2>
            <p className="t-body-l mt-8 max-w-[52ch] text-muted">{f.intro}</p>
          </div>
        </div>
        <ul className="grid-page mt-16 gap-y-16">
          {f.people.map((person, i) => {
            const profile = site.people[person.key] as Record<string, string>;
            return (
              <li key={person.key} className={i === 0 ? "col-span-4 sm:col-span-4 lg:col-span-4" : "col-span-4 sm:col-span-4 lg:col-span-4 lg:col-start-7 lg:mt-24"}>
                <Portrait name={person.name} photo={profile.photo ?? ""} />
                <h3 className="t-h3 mt-6">{person.name}</h3>
                <p className="mt-2 t-micro text-subtle">{person.role}</p>
                <p className="mt-4 max-w-[44ch] text-muted">{person.bio}</p>
                <ul className="mt-4 flex gap-5">
                  {links.map(([key, label]) =>
                    profile[key] ? (
                      <li key={key}>
                        <a href={profile[key]} target="_blank" rel="noopener noreferrer" className="link-text min-h-11 t-small">
                          {label}
                          <span className="sr-only"> de {person.name} {copy.a11y.newTab}</span>
                        </a>
                      </li>
                    ) : null,
                  )}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
