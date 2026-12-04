import type { ReactNode } from 'react';
import FoundryExhibit from './FoundryExhibit';

export type LearningFoundryCaseProps = {
  children?: ReactNode;
  backHref: string;
  embedded?: boolean;
};

export default function LearningFoundryCase({
  children,
  backHref,
  embedded = false,
}: LearningFoundryCaseProps) {
  const Surface = embedded ? 'article' : 'main';
  const prefix = embedded ? 'browser-foundry' : 'foundry';
  return (
    <Surface className={`foundry-case ${embedded ? 'is-in-browser' : 'is-compact-reading'}`}>
      <nav className="foundry-nav" aria-label="Case study">
        <a href={backHref}>← Back to Selected work</a>
        <span>Dessi’s Work / Learning Foundry</span>
      </nav>
      <header className="foundry-opening">
        <div className="foundry-intro">
          <p className="foundry-kicker">Learning Foundry / Hackathon prototype</p>
          <h1>
            When AI helps you learn,
            <br />
            <em>what counts as understanding?</em>
          </h1>
          <p className="foundry-subtitle">A hackathon prototype inspired by Alan Kay’s Dynabook.</p>
          <p className="foundry-role">
            <span>Dessi’s role</span>Product and interaction design, evidence architecture and
            prototype delivery, built collaboratively with Codex and GPT-5.6.
          </p>
        </div>
        <FoundryExhibit prefix={prefix} />
      </header>
      <div className="foundry-scope">
        <p>
          <span>Built</span>One prepared learning journey
        </p>
        <p>
          <span>Demonstrated here</span>A local, illustrative learning loop
        </p>
        <p>
          <span>Future work</span>Adaptive journeys and personal-agent connections
        </p>
      </div>
      <div className="foundry-body">{children}</div>
    </Surface>
  );
}
