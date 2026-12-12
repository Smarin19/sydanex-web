import { GithubLogo, InstagramLogo, LinkedinLogo } from "@phosphor-icons/react/dist/ssr";
import { copy, fmt, site } from "@/content";
import { withBase } from "@/lib/base-path";

/**
 * Photo slots: set `photo` in site.ts (path in /public without extension, .webp + .jpg) to replace
 * the monogram placeholder. width/height reserve the 4:5 box, so nothing shifts when it loads.
 */
function Portrait({ name, photo }: { name: string; photo: string }) {
  if (photo) {
    return (
      <picture>
        <source srcSet={withBase(`${photo}.webp`)} type="image/webp" />
        <img
          src={withBase(`${photo}.jpg`)}
          alt={fmt(copy.founders.photoAlt, { name })}
          width={800}
          height={1000}
          loading="lazy"
          decoding="async"
          className="aspect-[4/5] h-auto w-full rounded-[var(--radius-panel)] border border-line bg-surface object-cover"
        />
      </picture>
    );
  }
  return (
    <div
      role="img"
      aria-label={fmt(copy.founders.photoPending, { name })}
      className="relative grid aspect-[4/5] w-full place-items-center overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(var(--color-n-3)_1px,transparent_1px),linear-gradient(90deg,var(--color-n-3)_1px,transparent_1px)] [background-size:28px_28px]"
      />
      <span
        aria-hidden
        className="relative font-display text-[clamp(7rem,18vw,12rem)] font-[800] leading-none text-n-5 [font-stretch:125%]"
      >
        {name[0]}
      </span>
    </div>
  );
}

export function Founders() {
  const f = copy.founders;
  return (
    <section id="nosotros" aria-labelledby="nosotros-title" className="section border-t border-line">
      <div className="container-page">
        <div className="max-w-[46rem]">
          <h2 id="nosotros-title" className="display-wide text-step-4 font-[680] tracking-[-0.02em]">
            {f.title}
          </h2>
          <p className="mt-5 max-w-[38rem] text-step-1 text-muted">{f.intro}</p>
        </div>
        <ul className="mt-14 grid gap-12 sm:grid-cols-2 md:mt-16 md:gap-10 lg:w-[86%]">
          {f.people.map((person, i) => {
            const links = site.people[person.key] as Record<string, string>;
            return (
              <li key={person.key} className={i === 1 ? "sm:mt-16" : undefined}>
                <Portrait name={person.name} photo={(links.photo as string | undefined) ?? ""} />
                <h3 className="mt-6 text-step-3 font-semibold tracking-[-0.015em]">{person.name}</h3>
                <p className="mt-1.5 text-step-0 font-medium text-accent-text">{person.role}</p>
                <p className="mt-4 max-w-[30rem] text-step-0 text-muted">{person.bio}</p>
                <div className="mt-4 flex gap-1">
                  {links.linkedin && (
                    <a href={links.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`LinkedIn de ${person.name}`} className="grid size-10 place-items-center rounded-[var(--radius-control)] text-muted hover:bg-raised hover:text-fg">
                      <LinkedinLogo size={20} aria-hidden />
                    </a>
                  )}
                  {links.github && (
                    <a href={links.github} target="_blank" rel="noopener noreferrer" aria-label={`GitHub de ${person.name}`} className="grid size-10 place-items-center rounded-[var(--radius-control)] text-muted hover:bg-raised hover:text-fg">
                      <GithubLogo size={20} aria-hidden />
                    </a>
                  )}
                  {links.instagram && (
                    <a href={links.instagram} target="_blank" rel="noopener noreferrer" aria-label={`Instagram de ${person.name}`} className="grid size-10 place-items-center rounded-[var(--radius-control)] text-muted hover:bg-raised hover:text-fg">
                      <InstagramLogo size={20} aria-hidden />
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
