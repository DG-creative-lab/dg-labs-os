import { resolveActiveProfile } from '../profiles/runtime';
import { resolvePublicProfileModules } from '../profiles/modules/runtime';

/** Browser portfolio presentation; the Workbench remains a separate OS app. */
export const dessiSelectedWork = {
  handle: 'dessi',
  path: '/@dessi/work',
  title: 'Selected work',
  description:
    'Selected AI systems engineering by Dessi Georgieva, led by OneSuite Programmatic at Publicis Media.',
} as const;

export const onesuiteProgrammaticCase = {
  handle: 'dessi',
  workbenchItemId: 'enterprise-multi-tenant-platform',
  primaryClaimId: 'production-agent-platform',
  claimIds: ['production-agent-platform', 'production-onboarding', 'production-playbooks'],
  path: '/@dessi/onesuite-programmatic',
  title: 'The campaign is behind. Now what?',
  subtitle: 'Taking OneSuite’s Programmatic agent from prototype to production at Publicis Media.',
  description:
    'Dessi Georgieva’s OneSuite Programmatic case study: joining report evidence, client policies, and playbooks to prepare changes a trader can review and approve.',
} as const;

/** Resolve only the reviewed public records shared by the Browser portfolio pages. */
export function resolveDessiPortfolio() {
  const profile = resolveActiveProfile(onesuiteProgrammaticCase.handle);
  const modules = resolvePublicProfileModules(profile.handle);
  const work = modules.workbench.items.find(
    (item) => item.id === onesuiteProgrammaticCase.workbenchItemId
  );
  if (!work) throw new Error('The Browser portfolio requires its published OneSuite record.');
  const claims = onesuiteProgrammaticCase.claimIds.map((id) => {
    const claim = modules.evidenceEvolution.claims.find((candidate) => candidate.id === id);
    if (!claim || claim.confidence !== 'self-reported') {
      throw new Error(`The OneSuite case requires its owner-reported public claim: ${id}`);
    }
    return claim;
  });
  return { profile, work, claims };
}

export type DessiPortfolio = ReturnType<typeof resolveDessiPortfolio>;
