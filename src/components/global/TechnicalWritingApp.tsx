import { useEffect } from 'react';
import {
  handleNotesMenuAction,
  type NotesMenuEventDetail,
} from '../../services/menuActionHandlers';
import type { ActiveProfileRuntime } from '../../profiles';
import type { PublicWritingModule } from '../../profiles/writing';

const relatedWork: Readonly<Record<string, string>> = {
  'agentic-commerce-readiness': '/agentic-commerce',
  'building-to-learn': '/agentic-commerce',
  'secure-marketing-agents': '/onesuite-programmatic',
  'deterministic-core': '/workbench#project-ai-harness-lab',
  'agent-maintenance-harness': '/workbench#project-ai-skills-platform',
};

type TechnicalWritingAppProps = {
  profile: ActiveProfileRuntime;
  writing: PublicWritingModule;
};

const contributionConfidenceLabels = {
  verified: 'Verified',
  'self-reported': 'Self-reported',
} as const;

export default function TechnicalWritingApp({ profile, writing }: TechnicalWritingAppProps) {
  useEffect(() => {
    const onWritingMenuAction = (event: Event) => {
      const customEvent = event as CustomEvent<NotesMenuEventDetail>;
      handleNotesMenuAction(customEvent.detail, {
        jumpToSection: (sectionId) => {
          const element = document.getElementById(sectionId);
          if (!element) return;
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        },
        openNewsHub: () => {
          window.open(writing.archive.url, '_blank', 'noopener,noreferrer');
        },
        scrollTop: () => {
          document
            .getElementById('writing-provenance')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        },
      });
    };

    window.addEventListener('dg-notes-menu-action', onWritingMenuAction as EventListener);
    return () => {
      window.removeEventListener('dg-notes-menu-action', onWritingMenuAction as EventListener);
    };
  }, [writing.archive.url]);

  const companions = profile.links.filter(
    (link) => link.id === 'skills-hub' || link.id === 'harness-lab'
  );

  return (
    <section className="text-white">
      <header
        id="writing-provenance"
        className="grid grid-cols-4 gap-x-4 gap-y-5 border-b border-white/12 pb-6 md:grid-cols-12"
      >
        <div className="col-span-4 md:col-span-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-sky-200">
            05 / Selected writing
          </p>
          <p className="mt-2 font-mono text-[10px] text-white/40">
            {writing.entries.length} selected pieces
          </p>
        </div>
        <div className="col-span-4 md:col-span-9">
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">{writing.title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/65">
            {writing.description} Each piece lists the published byline and{' '}
            {profile.identity.preferredName}'s contribution.
          </p>
          {companions.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {companions.map((link) => (
                <li key={link.id}>
                  <a
                    className="text-sky-200 underline underline-offset-4"
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </header>

      <section id="writing-selected" className="py-6" aria-labelledby="writing-selected-title">
        <div className="flex items-end justify-between gap-4 pb-3">
          <h2
            id="writing-selected-title"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-white/75"
          >
            Selected analysis
          </h2>
          <span className="font-mono text-[10px] text-white/35">Newest first</span>
        </div>

        <ol className="border-t border-white/18">
          {writing.entries.map((note, index) => (
            <li
              key={note.id}
              className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 border-b border-white/10 py-5 sm:grid-cols-[3rem_minmax(0,1fr)_7rem] sm:gap-x-4"
            >
              <span className="font-mono text-xs text-sky-300">
                {String(index + 1).padStart(2, '0')}
              </span>

              <article>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-200">
                    {note.kind}
                  </p>
                  <time className="font-mono text-[10px] text-white/38 sm:hidden">
                    {note.publishedOn}
                  </time>
                </div>
                <h3 className="mt-2 text-lg font-semibold leading-snug">
                  <a
                    href={note.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-sky-100"
                  >
                    {note.title} ↗
                  </a>
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/65">{note.subtitle}</p>
                <dl className="mt-3 grid gap-2 text-xs leading-5 text-white/65">
                  <div>
                    <dt className="inline text-white/70">Connected system:</dt>{' '}
                    <dd className="inline">
                      {profile.handle === 'dessi' && relatedWork[note.id] ? (
                        <a
                          className="text-sky-200 underline underline-offset-4"
                          href={`/@${profile.handle}${relatedWork[note.id]}`}
                        >
                          {note.relatedSystem} →
                        </a>
                      ) : (
                        note.relatedSystem
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline text-white/70">Publication byline:</dt>{' '}
                    <dd className="inline">{note.authorship.byline}</dd>
                  </div>
                  <div>
                    <dt className="text-white/70">
                      {profile.identity.possessiveName} contribution
                      <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.08em] text-sky-200/65">
                        {contributionConfidenceLabels[note.authorship.contributionConfidence]}
                      </span>
                    </dt>
                    <dd className="mt-1 max-w-2xl">{note.authorship.contribution}</dd>
                  </div>
                </dl>

                <details className="group mt-4 border-t border-white/10 pt-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xs text-white/55 transition hover:text-sky-100">
                    <span>Scope and limitation</span>
                    <span
                      aria-hidden="true"
                      className="font-mono text-sky-300 transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 border-l border-sky-300/30 pl-3 text-xs leading-5 text-white/58">
                    {note.boundary}
                  </p>
                </details>
              </article>

              <div className="hidden text-right sm:block">
                <time className="font-mono text-[10px] text-white/38">{note.publishedOn}</time>
                <p className="mt-2 text-[10px] uppercase tracking-[0.1em] text-white/45">
                  {note.readingTime}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <footer id="writing-archive" className="border-t border-white/12 pt-5">
        <p className="max-w-2xl text-xs leading-5 text-white/50">{writing.archive.boundary}</p>
        <a
          href={writing.archive.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex rounded-sm border border-sky-300/35 bg-sky-400/10 px-3 py-2 text-xs font-semibold text-sky-100 transition hover:bg-sky-400/20"
        >
          {writing.archive.label} ↗
        </a>
      </footer>
    </section>
  );
}
