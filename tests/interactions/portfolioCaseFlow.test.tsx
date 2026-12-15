import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import WorkbenchApp from '../../src/components/global/WorkbenchApp';
import ProgrammaticExhibit from '../../src/components/cases/ProgrammaticExhibit';
import OneSuiteCase from '../../src/components/cases/OneSuiteCase';
import LearningFoundryCase from '../../src/components/cases/LearningFoundryCase';
import {
  onesuiteProgrammaticCase as study,
  agenticCommerceCase,
  dessiSystemStudies,
  dessiWorkGroups,
  resolveAgenticCommerceCase,
  learningFoundryCase,
  resolveLearningFoundryCase,
} from '../../src/data/portfolioCases';
import { activeProfile, activeProfileModules } from '../../src/profiles';

describe('OneSuite case and published profile interaction', () => {
  it('groups all selected projects exactly once and keeps the original project anchors', () => {
    const items = activeProfileModules.workbench.items;
    const ids = dessiWorkGroups.flatMap((group) => group.ids);
    expect([...ids].sort()).toEqual(
      items
        .filter((item) => item.category === 'Selected Systems')
        .map((item) => item.id)
        .sort()
    );
    const html = renderToStaticMarkup(
      <WorkbenchApp profile={activeProfile} workbench={activeProfileModules.workbench} />
    );
    let last = -1;
    for (const id of ['enterprise-multi-tenant-platform', ...ids]) {
      const marker = 'id="project-' + id + '"';
      expect(html.split(marker)).toHaveLength(2);
      expect(html.indexOf(marker)).toBeGreaterThan(last);
      last = html.indexOf(marker);
    }
  });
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
    for (const [workId, caseId] of dessiSystemStudies) {
      expect(activeProfileModules.workbench.items.some((item) => item.id === workId)).toBe(true);
      expect(
        activeProfileModules.evidenceEvolution.caseStudies.some((item) => item.id === caseId)
      ).toBe(true);
      expect(html).toContain(`href="/systems#case-${caseId}"`);
      expect(render('another-profile')).not.toContain(`/systems#case-${caseId}`);
    }
    expect(render('another-profile')).not.toContain(study.path);
    expect(html.split(`href="${agenticCommerceCase.path}"`)).toHaveLength(2);
    expect(render('another-profile')).not.toContain(agenticCommerceCase.path);
    expect(html.split(`href="${learningFoundryCase.path}"`)).toHaveLength(2);
    expect(render('another-profile')).not.toContain(learningFoundryCase.path);
    expect(html).toContain(
      'Adaptive journeys and personal-agent integrations are proposed future work'
    );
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
    expect(commerce.sources.records.map(({ url }) => url)).toEqual([
      expect.stringMatching(/\/docs\/merchant-diagnostic-pilot\.md#/),
      expect.stringMatching(/\/docs\/debug\/2026-12-13-saved-run-acceptance\.md#/),
    ]);
    for (const record of commerce.sources.records) {
      expect(commerce.application.evidence).toContain(record);
      expect(record.url.startsWith(`${commerce.sources.repository}/blob/`)).toBe(true);
    }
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

  it('reuses reviewed Foundry sources and server-renders prediction without granting interaction', () => {
    const foundry = resolveLearningFoundryCase();
    const work = activeProfileModules.workbench.items.find(
      (item) => item.id === 'learning-foundry'
    );
    expect(foundry.profile.handle).toBe('dessi');
    expect(foundry.repository).toBe(work?.links.repo);
    expect(foundry.contribution).toBe(
      activeProfileModules.evidenceEvolution.caseStudies.find(
        (item) => item.id === 'learning-foundry'
      )?.contribution
    );
    const html = renderToStaticMarkup(<LearningFoundryCase embedded backHref="/@dessi/work" />);
    expect(html).toContain('data-phase="predict" data-ready="false"');
    expect(html).toContain('Hackathon prototype');
    expect(html).toContain('Future work');
    expect(html).toMatch(/<select[^>]*id="browser-foundry-prediction"[^>]*disabled=""/);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Record prediction<\/button>/);
    expect(html).not.toContain('<textarea');
  });
});
