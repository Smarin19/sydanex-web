import { Database, LockSimple, Scales, UsersThree } from "@phosphor-icons/react/dist/ssr";
import { copy } from "@/content";

const icons = { backups: Database, roles: UsersThree, https: LockSimple, law: Scales } as const;

export function StackSecurity() {
  const s = copy.stack;
  return (
    <section aria-labelledby="stack-title" className="section border-t border-line">
      <div className="container-page">
        <h2 id="stack-title" className="display-wide max-w-[44rem] text-step-4 font-[680] tracking-[-0.02em]">
          {s.title}
        </h2>
        <div className="mt-12 grid gap-12 md:mt-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h3 className="font-sans text-step-0 font-semibold text-fg">{s.toolsTitle}</h3>
            <p className="mt-1 text-step--1 text-subtle">{s.toolsNote}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {s.tools.map((t) => (
                <li
                  key={t}
                  className="rounded-[var(--radius-control)] border border-line-strong px-3 py-1.5 font-mono text-[0.78rem] text-text"
                >
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-7">
            <h3 className="font-sans text-step-0 font-semibold text-fg">{s.securityTitle}</h3>
            <ul className="mt-5 grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {s.security.map((item) => {
                const Icon = icons[item.key];
                return (
                  <li key={item.key} className="flex gap-4">
                    <Icon aria-hidden size={22} weight="light" className="mt-0.5 shrink-0 text-accent" />
                    <div>
                      <p className="font-medium text-fg">{item.title}</p>
                      <p className="mt-1 text-step--1 text-muted">{item.body}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
