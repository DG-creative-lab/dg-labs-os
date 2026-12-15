import { getKnowledgeEntries, type KnowledgeEntry } from '../knowledge';
import { dessiProfileModules, type PublicProfileModules } from './modules';
import { dessiNetworkModule, type PublicNetworkModule } from './network';
import { findActiveProfile, type ActiveProfileRuntime } from './runtime';
import { dessiWritingModule, type PublicWritingModule } from './writing';

export type ProfileAgentEvidence = {
  workbench: PublicProfileModules['workbench']['items'];
  evidenceEvolution: PublicProfileModules['evidenceEvolution'];
  writing: PublicWritingModule['entries'];
  network: PublicNetworkModule['nodes'];
  brain: readonly KnowledgeEntry[];
  currentFocus: readonly string[];
};

const estimateTokens = (text: string): number =>
  Math.max(1, Math.ceil(text.trim().split(/\s+/).length * 0.75));

export function buildProfileModuleKnowledgeEntries(
  modules: PublicProfileModules,
  reviewedQuestions: Readonly<Record<string, readonly string[]>> = {}
): readonly KnowledgeEntry[] {
  const workbenchEntries = modules.workbench.items.map((item) => {
    const content = [item.subtitle, item.summary, ...item.highlights].join(' ');
    return {
      id: `module-workbench-${item.id}`,
      type: 'project' as const,
      title: item.title,
      tags: [item.category, ...item.stack],
      confidence: item.links.repo ? ('verified' as const) : ('self-reported' as const),
      sources: Object.values(item.links).filter((value): value is string => Boolean(value)),
      lastVerified: modules.publication.reviewedAt.slice(0, 10),
      related: [],
      content,
      tokenEstimate: estimateTokens(content),
      file: 'profile-module:workbench',
    };
  });

  const claimEntries = modules.evidenceEvolution.claims.map((claim) => {
    const content = [claim.statement, claim.boundary].filter(Boolean).join(' Boundary: ');
    return {
      id: `module-claim-${claim.id}`,
      type: 'capability' as const,
      title: claim.statement,
      tags: [claim.visibility, claim.confidence],
      confidence: claim.confidence,
      reviewedClaim: { questions: reviewedQuestions[claim.id] ?? [], boundary: claim.boundary },
      sources: claim.evidence.map((link) => link.url),
      lastVerified: claim.lastVerified,
      related: [],
      content,
      tokenEstimate: estimateTokens(content),
      file: 'profile-module:evidence-evolution',
    };
  });

  const caseStudyEntries = modules.evidenceEvolution.caseStudies.map((study) => {
    const content = [
      `Contribution: ${study.contribution}`,
      `Limitation: ${study.limitation}`,
      `Failure surface: ${study.problem}`,
      `Intervention: ${study.intervention}`,
      `Evaluation: ${study.evaluation}`,
      `Result: ${study.result}`,
    ].join(' ');
    return {
      id: `module-case-study-${study.id}`,
      type: 'project' as const,
      title: study.title,
      tags: ['case study', study.classification, ...study.roleSignals],
      confidence: 'self-reported' as const,
      sources: study.evidence.map((link) => link.url),
      lastVerified: modules.publication.reviewedAt.slice(0, 10),
      related: [],
      content,
      tokenEstimate: estimateTokens(content),
      file: 'profile-module:evidence-evolution',
    };
  });

  const boundaryEntries = modules.evidenceEvolution.boundaries.map((boundary, index) => ({
    id: `module-boundary-${String(index + 1).padStart(2, '0')}`,
    type: 'meta' as const,
    title: `Current evidence boundary ${String(index + 1).padStart(2, '0')}`,
    tags: ['boundary', 'limitation', 'evidence scope'],
    confidence: 'self-reported' as const,
    sources: [],
    lastVerified: modules.publication.reviewedAt.slice(0, 10),
    related: [],
    content: boundary,
    tokenEstimate: estimateTokens(boundary),
    file: 'profile-module:evidence-evolution',
  }));

  const evolutionEntries = modules.evidenceEvolution.entries.map((entry) => {
    const supportingClaims = modules.evidenceEvolution.claims.filter((claim) =>
      entry.evidenceIds.includes(claim.id)
    );
    const content = `${entry.summary} State: ${entry.state}.`;
    return {
      id: `module-evolution-${entry.date}-${entry.kind}-${entry.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      type: 'research' as const,
      title: entry.title,
      tags:
        entry.state === 'active'
          ? [entry.kind, entry.state, 'current focus', 'working on now', 'currently building']
          : [entry.kind, entry.state],
      confidence: entry.kind === 'question' ? ('inferred' as const) : ('self-reported' as const),
      sources: Array.from(
        new Set(supportingClaims.flatMap((claim) => claim.evidence.map((link) => link.url)))
      ),
      lastVerified: entry.date,
      related: entry.evidenceIds.map((id) => `module-claim-${id}`),
      content,
      tokenEstimate: estimateTokens(content),
      file: 'profile-module:evidence-evolution',
    };
  });

  return [
    ...workbenchEntries,
    ...claimEntries,
    ...caseStudyEntries,
    ...boundaryEntries,
    ...evolutionEntries,
  ];
}

export function buildWritingModuleKnowledgeEntries(
  writing: PublicWritingModule
): readonly KnowledgeEntry[] {
  return writing.entries.map((entry) => {
    const content = [
      entry.subtitle,
      `Published by: ${entry.authorship.byline}.`,
      `Profile contribution: ${entry.authorship.contribution}`,
      `Connected system: ${entry.relatedSystem}.`,
      `Boundary: ${entry.boundary}`,
    ].join(' ');
    return {
      id: `writing-${entry.id}`,
      type: 'research' as const,
      title: entry.title,
      tags: [entry.kind, ...entry.topics],
      confidence: entry.authorship.contributionConfidence,
      sources: entry.evidence.map((source) => source.url),
      lastVerified: entry.reviewedOn,
      related: [],
      content,
      tokenEstimate: estimateTokens(content),
      file: 'profile-module:writing',
    };
  });
}

const mapNetworkRelationshipConfidence = (
  relationship: PublicNetworkModule['relationships'][number]
): KnowledgeEntry['confidence'] => {
  if (relationship.confidence === 'interpretive') return 'inferred';
  if (relationship.confidence === 'supported') return 'self-reported';
  return relationship.evidenceVisibility === 'public' ? 'verified' : 'self-reported';
};

export function buildNetworkModuleKnowledgeEntries(
  network: PublicNetworkModule
): readonly KnowledgeEntry[] {
  const nodeById = new Map(network.nodes.map((node) => [node.id, node] as const));
  const nodeEntries = network.nodes.map((node) => {
    const relationships = network.relationships.filter(
      (relationship) => relationship.from === node.id || relationship.to === node.id
    );
    const content = [
      node.subtitle,
      ...node.bullets,
      `Provenance: ${node.provenance}`,
      `Evidence confidence: ${node.evidenceConfidence}.`,
      `Evidence visibility: ${node.evidenceVisibility}.`,
      `Boundary: ${node.boundary}`,
    ].join(' ');

    return {
      id: `network-${node.id}`,
      type: node.kind === 'System' ? ('project' as const) : ('research' as const),
      title: node.title,
      tags: [node.kind, node.evidence, ...node.tags],
      confidence: node.evidenceConfidence,
      sources: Object.values(node.links ?? {}).filter((value): value is string => Boolean(value)),
      lastVerified: network.publication.reviewedAt.slice(0, 10),
      related: relationships.flatMap((relationship) => [
        `network-relationship-${relationship.id}`,
        `network-${relationship.from === node.id ? relationship.to : relationship.from}`,
      ]),
      content,
      tokenEstimate: estimateTokens(content),
      file: 'profile-module:network',
    };
  });

  const relationshipEntries = network.relationships.flatMap((relationship) => {
    const fromNode = nodeById.get(relationship.from);
    const toNode = nodeById.get(relationship.to);
    if (!fromNode || !toNode) return [];

    const content = [
      `${fromNode.title} (${fromNode.id}) ${relationship.relation} ${toNode.title} (${toNode.id}).`,
      `Evidence: ${relationship.evidence}`,
      `Relationship confidence: ${relationship.confidence}.`,
      `Evidence visibility: ${relationship.evidenceVisibility}.`,
    ].join(' ');

    return [
      {
        id: `network-relationship-${relationship.id}`,
        type: 'meta' as const,
        title: `${fromNode.title} ${relationship.relation} ${toNode.title}`,
        tags: [
          'network relationship',
          relationship.relation,
          relationship.confidence,
          relationship.evidenceVisibility,
        ],
        confidence: mapNetworkRelationshipConfidence(relationship),
        sources: [],
        lastVerified: network.publication.reviewedAt.slice(0, 10),
        related: [`network-${relationship.from}`, `network-${relationship.to}`],
        content,
        tokenEstimate: estimateTokens(content),
        file: 'profile-module:network',
      },
    ];
  });

  return [...nodeEntries, ...relationshipEntries];
}

export type ProfileAgentContext = {
  profile: ActiveProfileRuntime;
  evidence: ProfileAgentEvidence;
};

// Attach each excerpt to its source in this profile only. Missing records cannot
// contribute a summary, a link or an extra citation to another profile.
const dessiHighlights: Readonly<Record<string, KnowledgeEntry['highlights']>> = {
  'identity-profile': {
    identity:
      'Dessi Georgieva is an AI systems engineer in London. She built the production Programmatic agent at Publicis Media and publishes AI Knowledge Hub.',
    availability:
      'Dessi is open to applied AI, AI systems and forward-deployed engineering roles in London.',
  },
  'project-onesuite-programmatic': {
    portfolio:
      'At Publicis Media, Dessi built the production Programmatic agent for OneSuite. Agency teams used it across three global advertiser accounts.',
    publicis:
      'Dessi built OneSuite’s production Programmatic agent at Publicis Media. She connected campaign data to DV360 and The Trade Desk, built the approval workflow and automated advertiser onboarding. She reports saving at least three days of coordination per onboarding cycle.',
    production:
      'Dessi took OneSuite’s Programmatic agent into production at Publicis Media for teams supporting three global advertiser accounts. She built the data pipelines, live advertising integrations and approval workflow. She reports that automated onboarding saved at least three days of coordination per cycle.',
    reliability:
      'Dessi designed checks for tool selection and answer quality in OneSuite at Publicis Media. The agent distinguishes partial reports from complete ones. A trader approves the exact change, and the backend independently checks access before execution.',
    fit: 'Dessi’s work is a strong match for teams turning an AI prototype into a service people can use safely. At Publicis Media, she connected live advertising data to OneSuite and gave traders control over campaign changes.',
  },
  'project-agentic-commerce': {
    portfolio:
      'Dessi designed a supervised shopping assistant with her team. Their TV experiment showed why a delivery promise needs evidence from a seller.',
    fit: 'Her commerce work shows how she designs experiments to separate a writing problem from a missing fact, such as whether a seller can deliver on time.',
  },
  'project-learning-foundry': {
    portfolio:
      'In this hackathon prototype, Dessi designed an exercise where learners predict what will happen, test it and revise their explanation.',
  },
  'module-case-study-gateplane-control-plane': {
    reliability:
      'In this independent beta, Dessi separated permission to run a tool from the decision to publish its output. Full hosted validation remains open.',
  },
};

function withDessiHighlights(entry: KnowledgeEntry): KnowledgeEntry {
  const highlights = dessiHighlights[entry.id];
  return highlights ? { ...entry, highlights } : entry;
}

/*
 * Evidence is registered explicitly per published profile. A profile that has
 * no entry here has no Profile Agent, which prevents it from inheriting
 * another person's public corpus by default.
 */
const evidenceByProfileHandle = new Map<string, ProfileAgentEvidence>([
  [
    'dessi',
    {
      workbench: dessiProfileModules.workbench.items,
      evidenceEvolution: dessiProfileModules.evidenceEvolution,
      writing: dessiWritingModule.entries,
      network: dessiNetworkModule.nodes,
      brain: [
        ...buildProfileModuleKnowledgeEntries(dessiProfileModules, {
          'geometry-of-intention-authorship': [
            'Who wrote The Geometry of Intention?',
            'Who is the author of The Geometry of Intention?',
          ],
        }),
        ...buildWritingModuleKnowledgeEntries(dessiWritingModule),
        ...buildNetworkModuleKnowledgeEntries(dessiNetworkModule),
        ...getKnowledgeEntries(),
      ].map(withDessiHighlights),
      currentFocus: dessiProfileModules.evidenceEvolution.entries
        .filter((entry) => entry.state === 'active')
        .map((entry) => entry.title),
    },
  ],
]);

export function findProfileAgentContext(handle: string): ProfileAgentContext | undefined {
  const profile = findActiveProfile(handle);
  const evidence = evidenceByProfileHandle.get(handle);
  if (!profile || !evidence) return undefined;
  return { profile, evidence };
}
