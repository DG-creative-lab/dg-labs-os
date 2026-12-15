import { useEffect } from 'react';
import {
  dessiPortfolioCases,
  dessiSystemStudies,
  dessiWorkGroups,
} from '../../data/portfolioCases';
import type { ActiveProfileRuntime, PublicProfileModules } from '../../profiles';
import {
  handleWorkbenchMenuAction,
  type WorkbenchMenuEventDetail,
} from '../../services/menuActionHandlers';

const toWorkbenchSectionId = (category: string) =>
  `workbench-${category.toLowerCase().replace(/\s+/g, '-')}`;

const jumpTo = (id: string) => {
  const element = document.getElementById(id);
  if (!element) return;
  const container = element.closest('.no-scrollbar');
  if (container instanceof HTMLElement) {
    const top = Math.max(0, element.offsetTop - 8);
    container.scrollTo({ top, behavior: 'smooth' });
    return;
  }
  element.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

export default function WorkbenchApp({
  profile,
  workbench,
  compact = false,
}: {
  profile: ActiveProfileRuntime;
  workbench: PublicProfileModules['workbench'];
  compact?: boolean;
}) {
  useEffect(() => {
    const onWorkbenchMenuAction = (event: Event) => {
      const customEvent = event as CustomEvent<WorkbenchMenuEventDetail>;
      handleWorkbenchMenuAction(customEvent.detail, {
        jumpToSection: jumpTo,
        scrollTop: () => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        },
      });
    };
    window.addEventListener('dg-workbench-menu-action', onWorkbenchMenuAction as EventListener);
    return () => {
      window.removeEventListener(
        'dg-workbench-menu-action',
        onWorkbenchMenuAction as EventListener
      );
    };
  }, []);

  const groups =
    profile.handle === 'dessi'
      ? dessiWorkGroups.flatMap((group) => {
          const ids = group.ids.filter((id) =>
            workbench.items.some((item) => item.category === 'Selected Systems' && item.id === id)
          );
          return ids.length ? [{ label: group.label, ids }] : [];
        })
      : [];
  const order = groups.flatMap((group) => group.ids);
  const rank = (id: string) => (order.includes(id) ? order.indexOf(id) : order.length);

  return (
    <section className="text-white">
      <h1 className="text-2xl font-semibold">Workbench</h1>
      <p className="mt-2 text-white/70">
        All projects, tools and technical details from {profile.identity.possessiveName} practice.
      </p>
      {groups.length > 0 && (
        <nav
          aria-label="Browse work by interest"
          className="mt-3 flex flex-wrap gap-x-5 text-sm text-sky-200"
        >
          {groups.map((group) => (
            <a
              key={group.label}
              href={'#group-' + group.ids[0]}
              className="inline-flex min-h-11 items-center gap-1 group hover:text-white focus-visible:outline-sky-200"
            >
              {group.label}{' '}
              <span
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:group-hover:translate-y-1 motion-safe:group-focus-visible:translate-y-1"
              >
                ↓
              </span>
            </a>
          ))}
        </nav>
      )}
      <div className="mt-6 space-y-10">
        {workbench.categories.map((category) => {
          const items = workbench.items.filter((item) => item.category === category);
          if (items.length === 0) return null;
          if (category === 'Selected Systems' && groups.length)
            items.sort((a, b) => rank(a.id) - rank(b.id));
          return (
            <section key={category} id={toWorkbenchSectionId(category)}>
              <div className="flex items-end justify-between gap-6 border-b border-white/15 pb-3">
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-white/85">
                    {category === 'Selected Systems' ? 'Selected Systems and Agents' : category}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-white/65">
                    {workbench.categoryDescriptions[category]}
                  </p>
                </div>
                <span className="text-[10px] uppercase tracking-[0.18em] text-white/35">
                  {String(items.length).padStart(2, '0')}
                </span>
              </div>
              <div className="divide-y divide-white/10">
                {items.map((item) => {
                  const group = groups.find((section) => section.ids[0] === item.id);
                  const caseStudy = dessiPortfolioCases.find(
                    (study) => profile.handle === study.handle && item.id === study.workbenchItemId
                  );
                  const systemStudy =
                    profile.handle === 'dessi' ? dessiSystemStudies.get(item.id) : undefined;
                  const casePath =
                    caseStudy?.path ?? (systemStudy ? `/systems#case-${systemStudy}` : undefined);
                  const evidence = (
                    <div className="md:border-l md:border-white/10 md:pl-6">
                      <ul className="space-y-2 text-sm leading-relaxed text-white/70">
                        {item.highlights.slice(0, 4).map((highlight) => (
                          <li className="grid grid-cols-[0.75rem_1fr] gap-2" key={highlight}>
                            <span className="text-white/30">-</span>
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>
                      {Object.values(item.links).some(Boolean) ? (
                        <div className="mt-5 flex flex-wrap gap-4 border-t border-white/10 pt-4">
                          {Object.entries(item.links).map(([kind, href]) =>
                            href ? (
                              <a
                                className="text-xs font-medium text-white/75 underline decoration-white/25 underline-offset-4 transition hover:text-white hover:decoration-white/70"
                                href={href}
                                key={kind}
                                rel="noopener noreferrer"
                                target="_blank"
                              >
                                {kind === 'repo'
                                  ? 'Repository'
                                  : kind === 'article'
                                    ? 'Related writing'
                                    : kind === 'demo'
                                      ? 'Demo'
                                      : 'Live system'}{' '}
                                ↗
                              </a>
                            ) : null
                          )}
                        </div>
                      ) : null}
                    </div>
                  );
                  return (
                    <article
                      key={item.id}
                      id={`project-${item.id}`}
                      className="scroll-mt-20 target:bg-sky-300/5 grid gap-5 py-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] motion-safe:transition-colors focus-within:bg-sky-300/[0.03]"
                    >
                      {group && (
                        <p
                          id={'group-' + item.id}
                          className="scroll-mt-20 md:col-span-2 text-sm font-medium text-sky-200"
                        >
                          {group.label}
                        </p>
                      )}
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-white/65">
                          {item.classification}
                        </p>
                        <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-white/60">
                          {item.subtitle}
                        </p>
                        <p className="mt-4 text-sm leading-relaxed text-white/75">{item.summary}</p>
                        {casePath ? (
                          <a
                            href={casePath}
                            className="group mt-4 inline-flex min-h-11 items-center gap-3 border-b border-sky-300/60 text-sm font-semibold text-sky-100 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
                          >
                            {caseStudy ? 'Read case study' : 'See evaluation and limits'}{' '}
                            <span
                              className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1"
                              aria-hidden="true"
                            >
                              →
                            </span>
                          </a>
                        ) : null}
                        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1">
                          {item.stack.slice(0, 6).map((technology) => (
                            <span className="text-[11px] text-white/65" key={technology}>
                              {technology}
                            </span>
                          ))}
                        </div>
                      </div>
                      {compact ? (
                        <details className="group border-t border-white/15 pt-2">
                          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-xs text-sky-100">
                            Inspect evidence & links{' '}
                            <span
                              className="font-mono text-sky-300 motion-safe:transition-transform group-open:rotate-45"
                              aria-hidden="true"
                            >
                              +
                            </span>
                          </summary>
                          {evidence}
                        </details>
                      ) : (
                        evidence
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
