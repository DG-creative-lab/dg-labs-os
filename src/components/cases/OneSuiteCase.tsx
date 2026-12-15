import type { ReactNode } from 'react';
import { dessiSelectedWork, onesuiteProgrammaticCase as study } from '../../data/portfolioCases';
import ProgrammaticExhibit from './ProgrammaticExhibit';

export default function OneSuiteCase({
  children,
  embedded = false,
}: {
  children?: ReactNode;
  embedded?: boolean;
}) {
  const Surface = embedded ? 'article' : 'main';
  return (
    <Surface className={`programmatic-case ${embedded ? 'is-in-browser' : 'is-compact-reading'}`}>
      <header className="case-local-nav">
        <a href={dessiSelectedWork.path}>← Back to Selected work</a>
        <span>Dessi’s Work / OneSuite Programmatic</span>
      </header>
      <section className="case-opening" aria-labelledby="case-title">
        <div className="case-intro">
          <p className="case-kicker">OneSuite / Publicis Media</p>
          <h1 id="case-title">
            The campaign is behind.
            <br />
            <em>Now what?</em>
          </h1>
          <p className="case-subtitle">{study.subtitle}</p>
          <div className="case-ownership">
            <p className="case-kicker">Dessi’s production scope</p>
            <p>
              Agent workflows, typed tools, live DV360 &amp; TTD integrations, data and serving,
              evaluation, advertiser and user onboarding.
            </p>
          </div>
        </div>
        <ProgrammaticExhibit initialLayout={embedded ? 'scene' : 'reading'} />
        <div className="case-proof" aria-label="Owner-reported outcomes">
          <p className="case-kicker">
            Owner-reported
            <br />
            outcomes
          </p>
          <p>
            <strong>3 global advertiser accounts</strong>
            <span>Supported by internal US agency teams</span>
          </p>
          <p>
            <strong>At least 3 days saved per onboarding cycle</strong>
            <span>Less cross-team coordination through configuration-driven onboarding</span>
          </p>
        </div>
      </section>
      <div className="case-body">{children}</div>
    </Surface>
  );
}
