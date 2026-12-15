import type {
  ApplicationCaseStudy,
  ApplicationClaim,
  EvidenceLink,
  EvolutionEntry,
} from './contracts';

const commerceRepository =
  'https://github.com/ai-knowledge-hub/deep-dive-analysis-agentic-commerce-augmentation';
const commerceDocs = `${commerceRepository}/blob/349959592a87a95b8719b4926f437aa0bd2c3d85/docs`;

const links = {
  independentPublication: {
    label: 'AI Knowledge Hub library',
    url: 'https://ai-knowledge-hub.org/library/',
    kind: 'site',
  },
  aiHarness: {
    label: 'AI Knowledge Hub Harness repository',
    url: 'https://github.com/ai-knowledge-hub/ai-harness-lab',
    kind: 'repository',
  },
  aiSkillsPlatform: {
    label: 'AI Skills Platform',
    url: 'https://skills.ai-knowledge-hub.org/',
    kind: 'site',
  },
  aiSkillsRepository: {
    label: 'AI Skills Platform repository',
    url: 'https://github.com/ai-knowledge-hub/ai-skills-guide',
    kind: 'repository',
  },
  directAcquisition: {
    label: 'Direct Acquisition Agent repository',
    url: 'https://github.com/DG-creative-lab/gtm-agent-platform',
    kind: 'repository',
  },
  youtubeAdAgent: {
    label: 'YouTube Ad Agent repository',
    url: 'https://github.com/DG-creative-lab/youtube-ad-agent',
    kind: 'repository',
  },
  agenticCommerce: {
    label: 'Agentic Commerce repository',
    url: commerceRepository,
    kind: 'repository',
  },
  buyerComparison: {
    label: 'TV comparison and evidence limits',
    url: `${commerceDocs}/merchant-diagnostic-pilot.md#L91-L137`,
    kind: 'repository',
  },
  savedRun: {
    label: 'Saved experiment and execution receipts',
    url: `${commerceDocs}/debug/2026-12-13-saved-run-acceptance.md#L7-L65`,
    kind: 'repository',
  },
  learningFoundry: {
    label: 'Learning Foundry open-source repository',
    url: 'https://github.com/DG-creative-lab/codex-hack-learning-foundry',
    kind: 'repository',
  },
  dgOs: {
    label: 'DG-OS repository',
    url: 'https://github.com/DG-creative-lab/dg-labs-os',
    kind: 'repository',
  },
  humanSystemsPublicEvidence: {
    label: 'Public Human Systems components',
    url: 'https://github.com/DG-creative-lab',
    kind: 'repository',
  },
  intentRecognition: {
    label: 'Intent Recognition repository',
    url: 'https://github.com/ai-knowledge-hub/deep-dive-analysis-intent-recognition-agent',
    kind: 'repository',
  },
  geometryArticle: {
    label: 'The Geometry of Intention',
    url: 'https://ai-knowledge-hub.org/library/geometry-of-intention-llms-human-goals-marketing/',
    kind: 'article',
  },
  awardPlatform: {
    label: 'Public award case study',
    url: 'https://www.performancemarketingworldawards.com/finalists/unifying-retail-data-with-publicis-warehouse-7y3bxeifqg035ne',
    kind: 'article',
  },
  gateplane: {
    label: 'Gateplane product overview',
    url: 'https://gateplane-beta.vercel.app/overview',
    kind: 'site',
  },
} as const satisfies Record<string, EvidenceLink>;

export const applicationClaims: readonly ApplicationClaim[] = [
  {
    id: 'ai-knowledge-hub-publication',
    statement:
      'Dessi publishes AI Knowledge Hub, an independent publication covering AI in marketing, growth, and go-to-market, with reusable resources in Skills and engineering guides and interactive examples in Harness.',
    confidence: 'verified',
    visibility: 'public',
    lastVerified: '2026-11-10',
    evidence: [links.independentPublication, links.aiSkillsPlatform, links.aiHarness],
  },
  {
    id: 'direct-acquisition-agent',
    statement:
      'I built the Direct Acquisition Agent to prepare email drafts for exact review and export, rehearse human calls and compare direct-mail experiments against a no-mail group.',
    confidence: 'verified',
    visibility: 'public',
    lastVerified: '2026-12-15',
    evidence: [links.directAcquisition],
    boundary:
      'Local examples use synthetic contacts and simulated handoffs. The application sends no email and places no calls. Recorded outcomes do not establish commercial lift.',
  },
  {
    id: 'youtube-ad-agent',
    statement:
      'I built the YouTube Ad Agent to rank placement and creative pairs by text relevance. Buyers can inspect campaign evidence, keep or retire a finding, or use it to prepare a new draft.',
    confidence: 'verified',
    visibility: 'public',
    lastVerified: '2026-12-15',
    evidence: [links.youtubeAdAgent],
    boundary:
      'The prototype uses sample delivery, local viewer activity and offline simulations. It includes a paused Google Ads test-account path. No live advertising return is claimed.',
  },
  {
    id: 'geometry-of-intention-authorship',
    statement: 'Dessi Georgieva wrote The Geometry of Intention, available on AI Knowledge Hub.',
    confidence: 'verified',
    visibility: 'public',
    lastVerified: '2026-11-10',
    evidence: [links.geometryArticle],
  },
  {
    id: 'ai-skills-platform',
    statement:
      'Built AI Skills Platform to turn applied AI research into reusable capabilities that practitioners can inspect, install, test, and adapt across agent runtimes.',
    confidence: 'verified',
    visibility: 'public',
    lastVerified: '2026-08-23',
    evidence: [links.aiSkillsPlatform, links.aiSkillsRepository],
    boundary:
      'The public catalog verifies package structure, tooling, and declared usability. Adoption and production impact require separate evidence.',
  },
  {
    id: 'human-systems-platform',
    statement:
      'I am developing Human Systems Platform for AI-augmented career and capability development. It turns selected human-AI work into private learning and evidence, helps individuals explore jobs, collaborators, funding, markets, and next capabilities, and helps organisations discover relevant talent through owner-approved public profiles.',
    confidence: 'self-reported',
    visibility: 'public',
    lastVerified: '2026-09-05',
    evidence: [links.humanSystemsPublicEvidence, links.learningFoundry, links.dgOs],
    boundary:
      'The shared product repository is private and the joined platform remains under development. Public component repositories support the direction, but product-market fit, beneficial outcomes, customer demand, and willingness to pay are not yet established.',
  },
  {
    id: 'agent-runtime',
    statement:
      'I built a supervised commerce workspace that compares product descriptions against buyer questions and flags missing evidence about stock, delivery and returns.',
    confidence: 'verified',
    visibility: 'collaborative-public',
    lastVerified: '2026-12-15',
    evidence: [links.agenticCommerce, links.buyerComparison],
    boundary:
      'The TV comparison used supplied source notes. It did not measure organic discovery, purchases or sales.',
  },
  {
    id: 'feedback-loop',
    statement:
      'I designed a learning loop that uses earlier results to propose the next test. Teams approve each action separately and can distinguish simulations from recorded assistant responses.',
    confidence: 'verified',
    visibility: 'collaborative-public',
    lastVerified: '2026-12-15',
    evidence: [links.agenticCommerce, links.savedRun, links.buyerComparison],
    boundary:
      'Learning scores are heuristic, not calibrated probabilities of commercial improvement.',
  },
  {
    id: 'codex-capability',
    statement:
      "I built Learning Foundry as an open-source hackathon prototype inspired by Alan Kay’s Dynabook. Its prepared journey explores how people can explain, predict, test and revise ideas while developing evaluated agent capabilities separately, without treating an agent's successful output as proof of human understanding.",
    confidence: 'verified',
    visibility: 'public',
    lastVerified: '2026-12-04',
    evidence: [links.learningFoundry],
    boundary:
      'The MIT-licensed prototype demonstrates one bounded Build Week journey and continues as a product direction within Human Systems Platform. Longitudinal learning outcomes and full platform integration remain unproven. Adaptive journeys and personal-agent integrations are proposed future work, not implemented features of this prototype.',
  },
  {
    id: 'provider-runtime',
    statement:
      "I built DG-OS as a stand-alone public profile and discovery product where visitors can inspect a person's systems, evidence, writing, and development or ask questions grounded in reviewed public sources.",
    confidence: 'verified',
    visibility: 'public',
    lastVerified: '2026-08-22',
    evidence: [links.dgOs],
  },
  {
    id: 'gateplane-control-plane',
    statement:
      'I built Gateplane to connect tenant permissions to a specific agent request. Its guided example separates approval to run a tool from the decision to publish the output.',
    confidence: 'self-reported',
    visibility: 'public',
    lastVerified: '2026-12-15',
    evidence: [links.gateplane],
    boundary:
      'Independent beta with a public overview and private source. The optional sandbox supports one fixed tool. Complete hosted validation and production adoption remain unproven.',
  },
  {
    id: 'intent-ml',
    statement:
      'Implemented behavioural embeddings, unsupervised clustering, and grounded persona generation for intent analysis.',
    confidence: 'verified',
    visibility: 'collaborative-public',
    lastVerified: '2026-08-22',
    evidence: [links.intentRecognition, links.geometryArticle],
  },
  {
    id: 'production-agent-platform',
    statement:
      'I architected and evolved a production Programmatic agent platform used by internal agency teams across three major global advertiser accounts, taking it from prototype through changing engineering and user requirements.',
    confidence: 'self-reported',
    visibility: 'private-employer',
    lastVerified: '2026-09-21',
    evidence: [],
    boundary:
      'This is an owner-reported description of Dessi’s work at Publicis Media. Source code, client data, logs, infrastructure details, and operational measurements remain private.',
  },
  {
    id: 'production-agent-runtime',
    statement:
      'I designed its provider-neutral, intent-based CLI grammar and orchestration across Claude Agent SDK on AWS Bedrock AgentCore, Lambda services, analytical data, and hierarchical DV360 and TTD APIs, while deterministic controls retain tenant scope, evidence, approvals, and provider writes.',
    confidence: 'self-reported',
    visibility: 'private-employer',
    lastVerified: '2026-09-21',
    evidence: [],
    boundary:
      'This is a responsibility-level description of a private employer system. Provider credentials, tenant mappings, client configuration, and runtime records remain confidential.',
  },
  {
    id: 'production-onboarding',
    statement:
      'I built configuration-driven advertiser onboarding and ingestion workflows that replace spreadsheet-led enablement and remove at least three days of cross-team coordination from each onboarding cycle.',
    confidence: 'self-reported',
    visibility: 'private-employer',
    lastVerified: '2026-09-21',
    evidence: [],
    boundary:
      'The workflow and time reduction are owner-reported. Client identities, onboarding records, credentials, and internal operational evidence remain private.',
  },
  {
    id: 'production-evaluation',
    statement:
      'I designed routing and correctness evaluations for the agent; the production platform combines those checks with AgentCore traces, CloudWatch, PostHog, and automated measures for tool use, grounding, latency, and cost.',
    confidence: 'self-reported',
    visibility: 'private-employer',
    lastVerified: '2026-09-21',
    evidence: [],
    boundary:
      'Evaluation datasets, traces, thresholds, results, and production measurements are employer-confidential. The claim is limited to design responsibility and the implemented evaluation surface.',
  },
  {
    id: 'production-playbooks',
    statement:
      'I translated agency-user requirements into tenant-scoped CLI workflows for creating, persisting, versioning, and sharing campaign playbooks that users can maintain as their operating practice changes.',
    confidence: 'self-reported',
    visibility: 'private-employer',
    lastVerified: '2026-09-21',
    evidence: [],
    boundary:
      'This describes the reusable product capability without exposing customer playbook content, tenant configuration, or private implementation details.',
  },
  {
    id: 'production-data-platform',
    statement:
      'I built ingestion connectors and bronze, silver, and gold Databricks ELT pipelines for advertising datasets that could reach millions of records. I designed the production S3 landing layer, read-only staging access, and schema-based development reads using test data.',
    confidence: 'self-reported',
    visibility: 'private-employer',
    lastVerified: '2026-11-10',
    evidence: [],
    boundary:
      'The S3 and environment access model describes design responsibility. Bucket identifiers, access configurations, and production rollout details remain private.',
  },
  {
    id: 'production-data-serving',
    statement:
      'I built Databricks-backed serving APIs for historical DV360 reporting and typed CLI routing to live DV360 and The Trade Desk APIs. I added schema, freshness, and completeness checks and reconciled serving results to source totals.',
    confidence: 'self-reported',
    visibility: 'private-employer',
    lastVerified: '2026-11-10',
    evidence: [],
    boundary:
      'This describes implementation scope. Employer code, customer data, performance measurements, and rollout details remain private.',
  },
  {
    id: 'production-backend',
    statement:
      'I delivered backend services and cloud data workflows for an award-recognised ecommerce optimisation platform.',
    confidence: 'self-reported',
    visibility: 'private-employer',
    lastVerified: '2026-08-28',
    evidence: [links.awardPlatform],
    boundary:
      'The public case study verifies the platform and award context. My detailed implementation contribution remains employer-confidential.',
  },
] as const;

export const applicationCaseStudies: readonly ApplicationCaseStudy[] = [
  {
    id: 'direct-acquisition-agent',
    title: 'Direct Acquisition Agent',
    classification: 'Independent prototype · Active development',
    contribution:
      'Built a workspace for reviewing company evidence, preparing email batches, rehearsing assisted calls and testing direct mail.',
    problem:
      'When a brief changes or a report arrives late, how does a team know what it approved and which responses count?',
    intervention:
      'Bound export to the reviewed draft, kept call rehearsals local and assigned synthetic businesses to A/B and no-mail groups for postal comparisons.',
    evaluation:
      'The recorded offline evaluation covered desktop and mobile postal journeys, including recovery after a restart. Each journey recorded 77 observations, including seven controls, and counted the cohort once.',
    result:
      'A reviewer can export an approved email batch as JSON. In the postal exercise, the follow-up proposal required a fresh decision.',
    limitation:
      'The evaluation covers synthetic postal journeys. Email and calls remain local preparation or rehearsal. No live delivery or commercial lift is established.',
    roleSignals: ['marketing agents', 'experiment design', 'data quality', 'human approval'],
    evidence: [
      links.directAcquisition,
      {
        label: 'Recorded offline evaluation',
        kind: 'repository',
        url: `${links.directAcquisition.url}/blob/main/docs/evaluations/issue-23-offline-journey.md`,
      },
    ],
  },
  {
    id: 'youtube-ad-agent',
    title: 'YouTube Ad Agent',
    classification: 'Independent prototype · Active development',
    contribution:
      'Built a local planner that ranks ad and placement pairs, saves working briefs and lets buyers review what they learned from earlier tests.',
    problem:
      'A buyer needs to see which ads ran, what viewers did after arriving, and which part of the campaign is worth testing next.',
    intervention:
      'Kept delivery reports separate from viewer observations and tied each decision to the finding and draft the buyer reviewed.',
    evaluation:
      'The offline benchmark covers 576 synthetic allocation trials with sparse or delayed reports, missing prices and tracking gaps. It tests experimental policies separately from the planner.',
    result:
      'A reviewer can keep or retire a finding, or use it to prepare a new draft. A delayed decision cannot replace a newer review.',
    limitation:
      'The prototype uses sample delivery, local viewer activity and offline simulations. It includes a paused Google Ads test-account path. No live advertising return is claimed.',
    roleSignals: ['marketing agents', 'contextual advertising', 'measurement', 'human approval'],
    evidence: [
      links.youtubeAdAgent,
      {
        label: 'Campaign learning review',
        kind: 'repository',
        url: `${links.youtubeAdAgent.url}/blob/main/docs/campaign-learning.md`,
      },
      {
        label: 'Synthetic ranking and allocation benchmark',
        kind: 'repository',
        url: `${links.youtubeAdAgent.url}/blob/main/docs/contextual-benchmark.md`,
      },
    ],
  },
  {
    id: 'ai-skills-platform',
    title: 'AI Knowledge Hub Skills',
    classification: 'Open-source public catalog and installation platform',
    contribution:
      'Designed and built the catalog model, reusable packages, generated registries, install flows, web interface, validation rules, and QA conventions.',
    problem:
      'Articles can explain agent workflows, but practitioners still need reusable packages that state what they do, what they can access, and what must be approved.',
    intervention:
      'Turned selected published ideas into skills, agents, plugins, and tool connectors with manifests, examples, test prompts, usability labels, and cross-runtime installation support.',
    evaluation:
      'The reviewed public registry contains 42 skills, 7 agents, 8 tool or MCP entries, and 11 plugins, supported by 69 test-prompt suites and a public Next.js catalog.',
    result:
      'Readers can move from understanding an AI workflow to inspecting, installing, testing, and adapting a practical implementation.',
    limitation:
      'Registry inclusion verifies packaging and declared usability. Some entries require setup or implementation, and public adoption or production impact is not claimed.',
    roleSignals: [
      'capability design',
      'developer tooling',
      'agent operations',
      'cross-runtime packaging',
      'evaluation',
    ],
    evidence: [links.aiSkillsPlatform, links.aiSkillsRepository],
  },
  {
    id: 'agentic-commerce',
    title: 'Agentic Commerce',
    classification: 'Collaborative public engineering project · active development',
    contribution:
      'I designed the commerce workspace, its experiments and learning loop, and the supervised workflow behind Scout, the commerce assistant.',
    problem:
      'When a shopping assistant cannot recommend a product, should the team rewrite the description or ask the seller for evidence?',
    intervention:
      'Scout proposes a plan for an existing experiment. Operators choose variants, approve actions separately and review the results. They can compare recorded answers to the same buyer question and identify which claims each source supports.',
    evaluation:
      'We compared six ChatGPT responses across three TV buying questions, using the same source notes for both versions. In a separate test, we reopened a copy of a saved simulation and checked the receipts for all nine actions.',
    result:
      'Neither version established a seller with stock and a delivery commitment. The next step was to obtain an offer and return terms. The separate review verified all nine actions without repeating paid requests.',
    limitation:
      'No merchant participated in the TV comparison. The evidence leaves organic discovery, ranking and commercial impact unmeasured.',
    roleSignals: [
      'product optimisation',
      'learning from evidence',
      'feedback systems',
      'human control',
      'reliability and recovery',
    ],
    evidence: [links.agenticCommerce, links.buyerComparison, links.savedRun],
  },
  {
    id: 'gateplane-control-plane',
    title: 'Gateplane Agent Control Plane',
    classification: 'Independent deployed beta with private source and public product overview',
    contribution:
      'Designed the tenant access model and a guided workflow for approving one tool request, inspecting its result and deciding what to publish.',
    problem:
      'An LLM can propose useful work, but enterprise systems still need deterministic control over who may act, which resources they may reach, and which effects may leave the workspace.',
    intervention:
      'Bound approval to the exact request, isolated each run and required separate review of the declared output.',
    evaluation:
      'The hosted beta has exercised Google and Microsoft Entra sign-in. The guided workflow covers a fixed summariser with optional sandbox execution. Full hosted validation remains open.',
    result:
      'An evaluator can inspect the request, its approval history and the output before publishing it. The default configuration does not execute tools.',
    limitation:
      'Independent beta with private source. One optional sandbox tool is implemented. General model orchestration, production hardening and adoption remain unproven.',
    roleSignals: [
      'systems engineering',
      'identity and authorisation',
      'agent execution',
      'authority boundaries',
      'failure analysis',
    ],
    evidence: [links.gateplane],
  },
  {
    id: 'human-systems-platform',
    title: 'Human Systems Platform',
    classification: 'Founder product in private active development',
    contribution:
      'Defined the product thesis, federated module boundaries, evidence and authority model, initial commercial application, opportunity-research surface, validation questions, and the first executable publication workflow.',
    problem:
      'AI makes polished work and professional claims cheap to produce, but existing profiles, interviews, and learning records reveal little about how a person worked with AI, exercised judgement, learned from failure, or could transfer that capability into a different situation.',
    intervention:
      'Designed an owner-controlled product loop in which selected experience can become private learning, approved evidence, a bounded opportunity hypothesis, and a later outcome that corrects the next cycle.',
    evaluation:
      'The private working repository contains shared evidence contracts and tested adapters for owner review, exact approval, signing, protected local persistence, Dessi Space proposals, Learning Foundry evidence, DG-OS publication preparation, and a deterministic Opportunity Studio preview. The public Learning Foundry and DG-OS repositories provide inspectable component evidence.',
    result:
      'The current work establishes a credible technical and product foundation for connecting useful private learning with trustworthy public representation while preserving separate authority boundaries.',
    limitation:
      'The federation is not yet an integrated product. Opportunity research is manually invoked, and receiver-observed publication, the complete outcome feedback loop, Organization Foundry, customer pilots, and commercial validation remain incomplete or planned.',
    roleSignals: [
      'founder product strategy',
      'systems engineering',
      'human-AI interaction',
      'evidence and authority design',
      'commercial validation',
    ],
    evidence: [links.humanSystemsPublicEvidence, links.learningFoundry, links.dgOs],
  },
  {
    id: 'learning-foundry',
    title: 'Learning Foundry',
    classification: 'MIT-licensed hackathon prototype · active development',
    contribution:
      'Directed product and interaction design and evidence architecture, then built the prototype collaboratively with Codex and GPT-5.6.',
    problem:
      'People can use AI to produce an answer quickly, but the finished answer does not show what they understood, what the agent contributed, or whether either capability will survive a new situation.',
    intervention:
      'Inspired by Alan Kay’s Dynabook, created a prepared interface-density journey through explanation, prediction, exploration, observation, reflection and transfer. The evidence ledger and deterministic projections keep original sources, human learning, shared theory, agent memory and versioned capabilities separate, with human review before capability approval and separate activation.',
    evaluation:
      'A deterministic prepared adapter, an evaluated value-density capability, and regression tests cover provenance, state transitions, IPC boundaries, accessibility, and fallback behaviour.',
    result:
      'The prepared journey demonstrates explanation, prediction, exploration, reflection and transfer alongside a separately evaluated agent capability. Corrections retain the original evidence.',
    limitation:
      'The public prototype demonstrates one bounded Build Week learning domain. Longitudinal learning gains are not established, and private persistence and full integration with Human Systems Platform remain under development. Adaptive journeys and personal-agent integrations are proposed future work, not implemented features of this prototype.',
    roleSignals: [
      'Codex capabilities',
      'evaluation design',
      'context construction',
      'deterministic replay',
      'steerability',
    ],
    evidence: [links.learningFoundry],
  },
  {
    id: 'dg-os-runtime',
    title: 'DG-OS',
    classification: 'Personal public system · active',
    contribution:
      'Designed and built the public profile product, evidence contracts, system map, deterministic CV pipeline, Profile Agent, provider gateway, and publication verification boundary.',
    problem:
      'A static CV compresses a person into claims and dates. A generic portfolio chatbot adds fluent answers, but it can make those claims harder to inspect rather than more trustworthy.',
    intervention:
      'Built a navigable public model of systems, professional context, writing, evidence, and change. Direct exploration and source-grounded questions share the same reviewed public profile.',
    evaluation:
      'The repository contains more than 180 TypeScript test declarations covering routing, context, streaming, API contracts, provider health, fallback, and desktop state.',
    result:
      "Visitors can understand and verify Dessi's work through more than one route, while Dessi retains control over which evidence becomes part of the public representation.",
    limitation:
      'DG-OS is functional as a public profile product. Automated private-to-public ingestion, durable activation, rollback, and the later-outcome feedback loop remain under development in Human Systems Platform.',
    roleSignals: [
      'context construction',
      'provider reliability',
      'agent UX',
      'streaming',
      'regression testing',
    ],
    evidence: [links.dgOs],
  },
] as const;

export const currentBoundaries = [
  'No public coding-task solve-rate benchmark yet.',
  'No claim of model fine-tuning experience.',
  'No public production measurements for token cost, latency, or capacity.',
  'Employer systems are described at outcome level; private code, logs, clients, and infrastructure remain private.',
  'Human Systems Platform is a founder product in private active development. Its components are functional at different levels, but the complete joined workflow and commercial demand are not yet proven.',
  'Current learning updates evidence, beliefs, memory, policy, and versioned harness configuration; it does not retrain a foundation model or permit silent self-modification.',
] as const;

export const evolutionEntries: readonly EvolutionEntry[] = [
  {
    date: '2026-12-15',
    kind: 'observation',
    title: 'When does a shopping assistant need evidence from the seller?',
    summary:
      'In the Agentic Commerce TV comparison, two descriptions explained the same glare claim. Neither could establish stock, delivery by Friday or free collection. The team needed the seller’s offer and terms before testing another rewrite.',
    state: 'observed',
    evidenceIds: ['agent-runtime', 'feedback-loop'],
  },
  {
    date: '2026-12-15',
    kind: 'question',
    title:
      'What can the Direct Acquisition Agent and YouTube Ad Agent learn from campaign evidence?',
    summary:
      'Dessi is building two marketing agents. She added checks for synthetic report completeness after a restart in the acquisition workspace. The YouTube planner separates delivery from local viewer activity and lets buyers keep or retire a finding. Which findings still apply when the brief changes?',
    state: 'active',
    evidenceIds: ['direct-acquisition-agent', 'youtube-ad-agent'],
  },
  {
    date: '2026-12-07',
    kind: 'revision',
    title: 'Should permission to run a tool also allow publication?',
    summary:
      'Gateplane now walks through one request to summarise a document. Approval covers that request alone. A reviewer inspects the result before deciding whether to publish it. The optional sandbox still needs a complete hosted trial.',
    state: 'reviewed',
    evidenceIds: ['gateplane-control-plane'],
  },
  {
    date: '2026-11-10',
    kind: 'observation',
    title: 'What can an incomplete campaign report tell us?',
    summary:
      'The early postal experiment needed a complete group of responses before comparing messages. For video ads, delivery reports and viewer activity answered different questions. Those limits shaped the next round of work on both prototypes.',
    state: 'observed',
    evidenceIds: ['direct-acquisition-agent', 'youtube-ad-agent'],
  },
  {
    date: '2026-11-10',
    kind: 'revision',
    title: 'Data engineering and agent data access',
    summary:
      'The profile records the ingestion and transformation work behind the programmatic agent, including the S3 environment design, Databricks pipelines and serving APIs, and checks for data quality.',
    state: 'reviewed',
    evidenceIds: ['production-data-platform', 'production-data-serving'],
  },
  {
    date: '2026-11-10',
    kind: 'revision',
    title: 'Dessi’s independent publication and research library',
    summary:
      'Dessi publishes her research, essays, and practical guides independently at AI Knowledge Hub. The library includes revised editions of her earlier work alongside new writing.',
    state: 'reviewed',
    evidenceIds: ['ai-knowledge-hub-publication', 'geometry-of-intention-authorship'],
  },
  {
    date: '2026-09-21',
    kind: 'revision',
    title: 'Enterprise delivery evidence became explicit',
    summary:
      'The profile now records the production Programmatic lifecycle from agency requirements and rapid prototyping through AgentCore delivery, evaluation, advertiser onboarding, user-owned playbooks, and operational recovery without exposing client identities or private implementation data.',
    state: 'reviewed',
    evidenceIds: [
      'production-agent-platform',
      'production-agent-runtime',
      'production-onboarding',
      'production-evaluation',
      'production-playbooks',
      'production-data-platform',
    ],
  },
  {
    date: '2026-09-05',
    kind: 'revision',
    title: 'Opportunity research completed the personal product loop',
    summary:
      "Opportunity Studio now connects an explicitly disclosed profile and project snapshot to bounded, cited opportunity and market research. Its first dogfood run exposed the need to resolve a person's full project portfolio before designing a market mission.",
    state: 'active',
    evidenceIds: ['human-systems-platform'],
  },
  {
    date: '2026-08-28',
    kind: 'revision',
    title: 'Production and public evidence became separate proof planes',
    summary:
      'Employer work now demonstrates production agent, data, and multi-tenant constraints at a confidentiality-safe level, while independent systems provide inspectable evidence of the corresponding authority, evaluation, and recovery patterns.',
    state: 'reviewed',
    evidenceIds: [
      'production-agent-platform',
      'production-data-platform',
      'gateplane-control-plane',
      'agent-runtime',
    ],
  },
  {
    date: '2026-08-23',
    kind: 'revision',
    title: 'The founder product became the orienting system',
    summary:
      'Human Systems Platform now provides the product frame for Dessi Space, Learning Foundry, Opportunity Studio, DG-OS, and the planned Organization Foundry. Each remains useful on its own while contributing to one owner-controlled evidence, learning, research, and feedback loop.',
    state: 'reviewed',
    evidenceIds: ['human-systems-platform', 'codex-capability', 'provider-runtime'],
  },
  {
    date: '2026-08-23',
    kind: 'revision',
    title: 'Research became reusable through Skills',
    summary:
      'AI Knowledge Hub Skills turns selected research ideas into packages that practitioners can inspect, install, and test.',
    state: 'reviewed',
    evidenceIds: ['ai-skills-platform'],
  },
  {
    date: '2026-08-22',
    kind: 'revision',
    title: 'Current projects became one system map',
    summary:
      'Dessi Space, Learning Foundry, DG-OS, and the shared Human Systems Platform are now described as separate authority planes with explicit dependencies, maturity, and publication boundaries.',
    state: 'reviewed',
    evidenceIds: ['codex-capability', 'provider-runtime'],
  },
  {
    date: '2026-08-22',
    kind: 'observation',
    title: 'Models propose; validated systems decide',
    summary:
      'Across Gateplane and Agentic Commerce, improving intelligence remains inside deterministic controls for identity, permissions, evidence, state transitions, effects, and rollback.',
    state: 'observed',
    evidenceIds: ['gateplane-control-plane', 'agent-runtime', 'feedback-loop'],
  },
  {
    date: '2026-07-26',
    kind: 'revision',
    title: 'Claims became typed evidence',
    summary:
      'DG-OS replaced inherited profile content and broad self-description with claims that carry visibility, confidence, provenance, and an explicit boundary.',
    state: 'reviewed',
    evidenceIds: ['agent-runtime', 'feedback-loop', 'codex-capability', 'provider-runtime'],
  },
  {
    date: '2026-07-26',
    kind: 'observation',
    title: 'Reliability is a product surface',
    summary:
      'Across Agentic Commerce, Learning Foundry, and DG-OS, the recurring work is making agent plans, evidence, failures, and human decisions inspectable.',
    state: 'observed',
    evidenceIds: ['agent-runtime', 'codex-capability', 'provider-runtime'],
  },
  {
    date: '2026-07-26',
    kind: 'question',
    title: 'Can reliability become measurable across real coding tasks?',
    summary:
      'The next research step is a reproducible task suite that records solve rate, regression, latency, token use, failure class, and intervention effect.',
    state: 'active',
    evidenceIds: ['agent-runtime', 'provider-runtime'],
  },
  {
    date: '2026-07-26',
    kind: 'experiment',
    title: 'Private evidence, deliberate publication',
    summary:
      'Dessi Space now observes approved repositories read-only and records private review events. Public DG-OS receives only separately approved projections.',
    state: 'active',
    evidenceIds: ['provider-runtime'],
  },
] as const;
