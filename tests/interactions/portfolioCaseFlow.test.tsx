import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import WorkbenchApp from '../../src/components/global/WorkbenchApp';
import ProgrammaticExhibit from '../../src/components/cases/ProgrammaticExhibit';
import OneSuiteCase from '../../src/components/cases/OneSuiteCase';
import {
  onesuiteProgrammaticCase as study,
  agenticCommerceCase,
  resolveAgenticCommerceCase,
} from '../../src/data/portfolioCases';
import { activeProfile, activeProfileModules } from '../../src/profiles';

describe('OneSuite case and published profile interaction', () => {
  it('initially renders one Browser scene without granting interactive approval', () => {
    const html = renderToStaticMarkup(<OneSuiteCase embedded />);
    expect(html).toContain('is-pending');
    expect(html).toContain('data-phase="locked"');
    expect(html).not.toContain('Read the three beats');
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Approve in demo<\/button>/);
    expect(html).toContain('aria-label="Exact illustrative change" aria-hidden="true" inert=""');
  });
  it('links one existing Workbench item without changing its approved source or other profiles', () => {
    const render = (handle: string) =>
      renderToStaticMarkup(
        <WorkbenchApp
          profile={{ ...activeProfile, handle }}
          workbench={activeProfileModules.workbench}
        />
      );
    const html = render('dessi');
    expect(html.split(`href="${study.path}"`)).toHaveLength(2);
    expect(html).toContain('Read case study');
    expect(render('another-profile')).not.toContain(study.path);
    expect(html.split(`href="${agenticCommerceCase.path}"`)).toHaveLength(2);
    expect(render('another-profile')).not.toContain(agenticCommerceCase.path);
    const item = activeProfileModules.workbench.items.find(
      (candidate) => candidate.id === study.workbenchItemId
    );
    expect(item?.links).toEqual({});
    for (const id of study.claimIds) {
      expect(
        activeProfileModules.evidenceEvolution.claims.find((claim) => claim.id === id)?.confidence
      ).toBe('self-reported');
    }
  });

  it('resolves commerce sources from the existing public profile records', () => {
    const commerce = resolveAgenticCommerceCase();
    expect(commerce.profile.handle).toBe('dessi');
    expect(commerce.work).toBe(
      activeProfileModules.workbench.items.find(
        (item) => item.id === agenticCommerceCase.workbenchItemId
      )
    );
    expect(commerce.application).toBe(
      activeProfileModules.evidenceEvolution.caseStudies.find(
        (item) => item.id === agenticCommerceCase.applicationCaseStudyId
      )
    );
    expect(commerce.sources.repository).toBe(commerce.work.links.repo);
    expect(commerce.sources.article).toBe(commerce.work.links.article);
  });

  it('server-renders the complete fictional example with locked approval controls', () => {
    const html = renderToStaticMarkup(<ProgrammaticExhibit />);
    for (const text of [
      'See the signal',
      'Check the playbook',
      'Review the change',
      'DEMO-LI-014',
      '£100',
      '£120',
      'fictional-playbook-v1',
      'No account connected',
      'Locked · No approval',
    ]) {
      expect(html).toContain(text);
    }
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Approve in demo<\/button>/);
    expect(html).not.toContain('Simulated outcome · Exact preview approved');
  });
});
