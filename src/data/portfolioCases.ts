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

export const agenticCommerceCase = {
  handle: 'dessi',
  workbenchItemId: 'agentic-commerce-loop',
  applicationCaseStudyId: 'agentic-commerce',
  path: '/@dessi/agentic-commerce',
  title: 'Can a shopping agent find and understand your product?',
  subtitle:
    'When should a team rewrite the description, and when does it need evidence from the seller?',
  description:
    'Dessi Georgieva designed Scout’s supervised workflow. See how six responses about a TV exposed gaps in the evidence for stock, delivery and returns.',
} as const;

export const learningFoundryCase = {
  handle: 'dessi',
  workbenchItemId: 'learning-foundry',
  applicationCaseStudyId: 'learning-foundry',
  path: '/@dessi/learning-foundry',
  title: 'When AI helps you learn, what counts as understanding?',
  description:
    'Dessi Georgieva’s Learning Foundry hackathon prototype: exploring ideas, testing understanding and separately evaluating agent capabilities, inspired by Alan Kay’s Dynabook.',
} as const;

// An index for visitors. Retain module categories and item IDs for existing menus and links.
export const dessiWorkGroups = [
  {
    label: 'Agent infrastructure and reliability',
    ids: ['gateplane-enterprise-auth', 'ai-harness-lab', 'ai-skills-platform'],
  },
  {
    label: 'Applied AI and experiments',
    ids: [
      'agentic-commerce-loop',
      'direct-acquisition-agent',
      'youtube-ad-agent',
      'intent-geometry-agent',
    ],
  },
  {
    label: 'Human–AI interaction',
    ids: [
      'learning-foundry',
      'dg-os',
      'human-systems-platform',
      'dessi-space',
      'opportunity-studio',
    ],
  },
  { label: 'Research and publications', ids: ['ai-news-hub'] },
];

export const dessiSystemStudies: ReadonlyMap<string, string> = new Map([
  ['direct-acquisition-agent', 'direct-acquisition-agent'],
  ['youtube-ad-agent', 'youtube-ad-agent'],
  ['gateplane-enterprise-auth', 'gateplane-control-plane'],
]);

export const dessiPortfolioCases = [
  onesuiteProgrammaticCase,
  agenticCommerceCase,
  learningFoundryCase,
] as const;

export function resolveLearningFoundryCase() {
  const profile = resolveActiveProfile(learningFoundryCase.handle);
  const modules = resolvePublicProfileModules(profile.handle);
  const work = modules.workbench.items.find(
    (item) => item.id === learningFoundryCase.workbenchItemId
  );
  const application = modules.evidenceEvolution.caseStudies.find(
    (item) => item.id === learningFoundryCase.applicationCaseStudyId
  );
  if (!work?.links.repo || !application)
    throw new Error('The Foundry case requires its reviewed public project records.');
  return { profile, repository: work.links.repo, contribution: application.contribution };
}

export function resolveAgenticCommerceCase() {
  const profile = resolveActiveProfile(agenticCommerceCase.handle);
  const modules = resolvePublicProfileModules(profile.handle);
  const work = modules.workbench.items.find(
    (item) => item.id === agenticCommerceCase.workbenchItemId
  );
  const application = modules.evidenceEvolution.caseStudies.find(
    (item) => item.id === agenticCommerceCase.applicationCaseStudyId
  );
  if (!work || !application || !work.links.repo || !work.links.article) {
    throw new Error('The commerce case requires its published Workbench and evidence records.');
  }
  return {
    profile,
    work,
    application,
    sources: {
      repository: work.links.repo,
      article: work.links.article,
      records: application.evidence.filter((link) => link.url !== work.links.repo),
    },
  };
}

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
