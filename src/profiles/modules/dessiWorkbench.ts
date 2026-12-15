import type { WorkbenchCategory, WorkbenchItem } from './contracts';

export const workbenchCategories = [
  'Professional Context',
  'Selected Systems',
] as const satisfies readonly WorkbenchCategory[];

export const workbenchCategoryDescriptions = {
  'Selected Systems': 'Independent systems and agents, with their scope and available evidence.',
  'Professional Context': 'Production experience described within employer and client boundaries.',
} as const satisfies Readonly<Record<WorkbenchCategory, string>>;

export const workbench: readonly WorkbenchItem[] = [
  {
    id: 'ai-news-hub',
    category: 'Selected Systems',
    classification: 'Independent publication · Active',
    title: 'AI Knowledge Hub',
    subtitle: 'Research and practical work on AI in marketing, growth, and go-to-market',
    summary:
      'Dessi publishes research, essays, and experiments on what AI changes in marketing, growth, and go-to-market, and how teams can test those changes in practice.',
    stack: ['Astro', 'TypeScript', 'MDX', 'Editorial workflows'],
    links: {
      site: 'https://ai-knowledge-hub.org/',
      article: 'https://ai-knowledge-hub.org/library/',
    },
    highlights: [
      'The library includes revised editions of Dessi’s earlier articles alongside new work.',
      'Skills makes reusable packages and tools available to inspect and adapt. Harness explains the engineering behind these systems with guides and interactive examples.',
    ],
  },
  {
    id: 'ai-skills-platform',
    category: 'Selected Systems',
    classification: 'Open-source public platform · Active',
    title: 'AI Knowledge Hub Skills',
    subtitle: 'Reusable skills, agents, plugins, and tools',
    summary:
      'The publication’s open catalogue of reusable skills, agent templates, plugins, and tool connectors for marketing, engineering, security, and agent operations.',
    stack: ['Go', 'Next.js', 'TypeScript', 'Markdown', 'JSON registries', 'Playwright'],
    links: {
      site: 'https://skills.ai-knowledge-hub.org/',
      repo: 'https://github.com/ai-knowledge-hub/ai-skills-guide',
      article:
        'https://ai-knowledge-hub.org/library/agent-architect-playbook-building-ai-skills-marketing-adtech/',
    },
    highlights: [
      'Readers can inspect and adapt the source of each package. The catalogue states which resources are documentation or templates, which need setup, and which are ready to use.',
      'Versioned registries and manifests describe readiness, authentication, permissions, and approval requirements.',
    ],
  },
  {
    id: 'ai-harness-lab',
    category: 'Selected Systems',
    classification: 'Open-source engineering guide · Active',
    title: 'AI Knowledge Hub Harness',
    subtitle: 'System design, algorithms, software production, and AI engineering',
    summary:
      'The publication’s practical engineering companion uses guides, reference architectures, and interactive visualisers to explain how AI systems are designed, built, and evaluated.',
    stack: ['System design', 'Algorithm visualisation', 'Software production', 'Agent engineering'],
    links: {
      site: 'https://harness.ai-knowledge-hub.org/',
      repo: 'https://github.com/ai-knowledge-hub/ai-harness-lab',
      article:
        'https://ai-knowledge-hub.org/library/deterministic-core-algorithms-data-structures-marketing-agents/',
    },
    highlights: [
      'Connects algorithms, data structures, and agent harnesses to marketing, growth, and go-to-market workflows.',
      'Interactive examples let readers inspect how retrieval, routing, ordering, and other deterministic operations work.',
    ],
  },
  {
    id: 'direct-acquisition-agent',
    category: 'Selected Systems',
    classification: 'Independent prototype · Active development',
    title: 'Direct Acquisition Agent',
    subtitle: 'Email, assisted calls and direct-mail experiments',
    summary:
      'Which message should a team try next? The workspace connects a company brief to draft outreach, human review and recorded outcomes.',
    stack: ['Python', 'React', 'TypeScript', 'SQLite', 'OpenRouter'],
    links: {
      repo: 'https://github.com/DG-creative-lab/gtm-agent-platform',
    },
    highlights: [
      'I built a workspace for reviewed email drafts, assisted-call rehearsals and direct-mail experiments using A/B and no-mail groups with mature synthetic responses.',
      'An operator can review an exact email batch and export it as JSON. A revised draft needs a new decision.',
      'Recorded postal reports survive restarts. Missing responses stay unknown. Only complete groups that have reached the end of the observation window count.',
      'Local demonstrations use synthetic contacts and simulated handoffs. The workspace sends no email, places no calls and establishes no commercial lift.',
    ],
  },
  {
    id: 'youtube-ad-agent',
    category: 'Selected Systems',
    classification: 'Independent prototype · Active development',
    title: 'YouTube Ad Agent',
    subtitle: 'Placement ranking and campaign learning',
    summary:
      'Which ad fits a video, and is the evidence strong enough to try it again? A buyer can inspect the match and review findings before reusing them.',
    stack: ['Python', 'React', 'TypeScript', 'SQLite', 'YouTube Data API', 'Google Ads API'],
    links: {
      repo: 'https://github.com/DG-creative-lab/youtube-ad-agent',
    },
    highlights: [
      'I built a YouTube planner that ranks placement and creative pairs by text relevance and keeps saved delivery reports and local viewer activity separate.',
      'Buyers can save a brief, revisit its draft and inspect the guidance used to prepare it. A material correction makes the earlier handoff stale.',
      'The Learning view shows the observation window and uncertainty. A reviewer can keep a finding, retire it or use it in a new draft.',
      'Offline trials use synthetic responses and hypothetical prices. Relevance scores cannot establish ad performance or authorise spend.',
    ],
  },
  {
    id: 'agentic-commerce-loop',
    category: 'Selected Systems',
    classification: 'Collaborative public system · Active',
    title: 'Agentic Commerce Learning Loop',
    subtitle: 'Buyer questions, product evidence and supervised experiments',
    summary:
      'Scout helps teams decide whether to rewrite product information or ask a seller for evidence about stock, delivery and returns.',
    stack: [
      'Next.js',
      'TypeScript',
      'FastAPI',
      'Python',
      'SQLite',
      'OpenRouter',
      'pytest',
      'CI/CD',
    ],
    links: {
      repo: 'https://github.com/ai-knowledge-hub/deep-dive-analysis-agentic-commerce-augmentation',
      article:
        'https://ai-knowledge-hub.org/library/building-to-learn-agentic-marketing-optimization/',
    },
    highlights: [
      'Shows whether product records came from local data, read-only UCP catalogue search or ACP feeds. A readiness score alone cannot establish live access.',
      'Pairs responses to the same buyer question across two descriptions. Operators record the sources, conditions and gaps separately from simulation results.',
      'Uses earlier results to suggest new descriptions and questions. Learning scores are heuristic.',
      'Operators approve each action separately, resume eligible steps from checkpoints and review saved results and receipts.',
    ],
  },
  {
    id: 'human-systems-platform',
    category: 'Selected Systems',
    classification: 'Founder product · Private platform development',
    title: 'Human Systems Platform',
    subtitle:
      'AI-augmented career development, evidence-backed talent discovery, and opportunity research',
    summary:
      'An owner-controlled product that helps people develop capability through human-AI work, demonstrate it through evidence, and explore jobs, collaborators, funding, and markets. It also gives organisations a stronger way to discover relevant talent. Owner-approved profiles create a public interface for human and agent discovery without turning evidence into an automated employment decision.',
    stack: [
      'Federated product',
      'Evidence contracts',
      'Owner review',
      'Opportunity intelligence',
      'Protected publication',
      'Outcome feedback',
    ],
    links: {
      site: 'https://dg-os.com/',
    },
    highlights: [
      'Responds to a growing trust problem: polished output is easy to generate, while CVs, interviews, and course completion reveal little about how someone worked with AI, detected failure, or transferred learning into practice.',
      'Dessi Space preserves private continuity; Learning Foundry develops human and agent capability; Opportunity Studio researches where it may create value; DG-OS publishes approved evidence; Organization Foundry will describe organisational demand.',
      'The product combines exploitation and exploration: it connects evidenced current capability to talent demand while researching adjacent roles, collaborators, funding, markets, and capabilities the person could develop. Opportunity Studio validates approved missions and returns cited hypotheses with visible coverage; it cannot act for the owner.',
      'Learning Foundry (MIT) and DG-OS (AGPL-3.0-only) are open source and adaptable. Human Systems Platform, Dessi Space, and Opportunity Studio remain private, keeping personal evidence outside public code.',
    ],
  },
  {
    id: 'dessi-space',
    category: 'Selected Systems',
    classification: 'Private local product · Active development',
    title: 'Dessi Space',
    subtitle: 'The first Personal Space deployment for private continuity and owner control',
    summary:
      'A local system that preserves selected work and learning context, provenance, reflection, and review decisions. Dessi Space is the first personal deployment of a reusable module: its purpose is to give an evidence owner continuity and control before any record enters learning, research, or publication workflows.',
    stack: ['Node.js', 'Local-first', 'Append-only evidence', 'Owner review', 'Privacy policy'],
    links: {},
    highlights: [
      'Observes only approved sources and records bounded evidence without turning a private workspace into continuous surveillance.',
      'Keeps reflection private and prepares reviewable candidate projections without publication authority.',
      'Contributes selected, provenance-bearing observations to Human Systems Platform while its private ledger remains canonical inside Dessi Space.',
      'The current Dessi instance proves the first-review boundary; the broader Personal Space product, durable records, and complete feedback loop remain under development.',
    ],
  },
  {
    id: 'learning-foundry',
    category: 'Selected Systems',
    classification: 'Open-source hackathon prototype · Active development',
    title: 'Learning Foundry',
    subtitle: 'Learning by exploring ideas, testing understanding and revising explanations',
    summary:
      'A hackathon prototype inspired by Alan Kay’s Dynabook that explores how people can turn source material and practical work into understanding they can explain, test, apply, and revise. Human learning and agent capabilities keep separate evidence.',
    stack: ['TypeScript', 'React', 'Codex', 'Evidence ledger', 'Deterministic projections'],
    links: {
      repo: 'https://github.com/DG-creative-lab/codex-hack-learning-foundry',
    },
    highlights: [
      'Demonstrates one prepared journey through approved sources, explanation, prediction, exploration, observation, reflection, and application in an unfamiliar interface.',
      'Keeps human understanding, agent memory, shared theory, and evaluated agent capabilities separate, so an agent succeeding cannot be presented as proof that the person understands the task.',
      'Continues as the learning and capability-development direction within Human Systems Platform, with the private learning ledger kept inside its own boundary.',
      'The MIT-licensed prototype began during OpenAI Build Week. Adaptive journeys and personal-agent integrations are proposed future work, not implemented features of this prototype. Longitudinal learning outcomes and full platform integration remain unproven.',
    ],
  },
  {
    id: 'opportunity-studio',
    category: 'Selected Systems',
    classification: 'Private research module · Preview implemented',
    title: 'Opportunity Studio',
    subtitle: 'Owner-controlled opportunity and market intelligence',
    summary:
      'A Personal Space research surface that starts from an explicitly disclosed profile and project snapshot, then investigates direct, adjacent, developmental, and exploratory possibilities across work, collaboration, founder programmes, investment, and product markets.',
    stack: [
      'Research missions',
      'Cited observations',
      'Scope validation',
      'Coverage reports',
      'Owner decisions',
    ],
    links: {},
    highlights: [
      'The current E05-B1 preview validates the approved mission and disclosed profile before accepting provider-neutral research output.',
      'It separates source observations from candidate and market hypotheses, carries contradictions and unknowns, and reports freshness, scope, budgets, and incomplete coverage.',
      'The first dogfood research exposed a mission-design gap: project and product context must be resolved before market research begins, rather than inferred from a narrow profile summary.',
      'It cannot promise exhaustive coverage or act externally. Applications, contact, introductions, investment, spending, publication, and employment decisions remain with the owner or a human reviewer.',
    ],
  },
  {
    id: 'dg-os',
    category: 'Selected Systems',
    classification: 'Open-source public system · Active',
    title: 'DG-OS',
    subtitle: 'Owner-approved public evidence and professional discovery',
    summary:
      'A living professional profile that helps people and agents understand how someone works, what evidence supports each claim, and where the limits remain. It is also the public expression and discovery product within Human Systems Platform.',
    stack: ['Astro', 'React', 'TypeScript', 'Retrieval', 'Provider gateway', 'Streaming'],
    links: {
      repo: 'https://github.com/DG-creative-lab/dg-labs-os',
      site: 'https://dg-os.com/',
    },
    highlights: [
      'Creates independent value as a richer alternative to a static CV or portfolio, with navigable systems, evidence, writing, development history, and a source-grounded Profile Agent.',
      'Receives only material the owner has chosen and approved for publication. Private experience and learning remain in their original products.',
      'Within Human Systems Platform, DG-OS is the reusable external expression and discovery module. My profile is its first live public instance, rather than the limit of the product model.',
      'The AGPL-3.0-only software can be inspected and adapted while profile content and private evidence remain separately owned. Automated ingestion, durable version activation, and the complete feedback path remain under development.',
    ],
  },
  {
    id: 'intent-geometry-agent',
    category: 'Selected Systems',
    classification: 'Collaborative public experiment',
    title: 'Intent Recognition Agent',
    subtitle: 'An applied-AI experiment for interpreting intent beyond keyword matching',
    summary:
      'An inspectable prototype combining contextual signals, intent classification, behavioural embeddings, clustering, and activation.',
    stack: ['Python', 'Gradio', 'SQLite', 'sentence-transformers', 'HDBSCAN', 'OpenRouter'],
    links: {
      repo: 'https://github.com/ai-knowledge-hub/deep-dive-analysis-intent-recognition-agent',
      demo: 'https://huggingface.co/spaces/Dessi/gradio-mcp-hack',
      article:
        'https://ai-knowledge-hub.org/library/geometry-of-intention-llms-human-goals-marketing/',
    },
    highlights: [
      'Captures contextual signals across identity, history, situation, and constraints.',
      'Calibrates intent classifications with explicit signal-strength modifiers.',
      'Uses embeddings and HDBSCAN to discover and inspect behavioural patterns.',
      'Connects analysis to bounded activation and privacy-aware audience export.',
    ],
  },
  {
    id: 'gateplane-enterprise-auth',
    category: 'Selected Systems',
    classification: 'Independent deployed beta · Private source',
    title: 'Gateplane Agent Control Plane',
    subtitle: 'Identity, authority, and execution control for enterprise agent systems',
    summary:
      'Who can approve an agent’s next action? Gateplane connects tenant permissions to a specific tool request, then makes the output available for separate review.',
    stack: ['React', 'Vite', 'FastAPI', 'Microsoft Entra SSO', 'OIDC', 'Postgres', 'RBAC'],
    links: {
      site: 'https://gateplane-beta.vercel.app/overview',
    },
    highlights: [
      'The beta supports tenant-specific sign-in, roles, configuration previews, approval history and rollback.',
      'The guided example asks for approval of one summarisation request. A reviewer can inspect the output before deciding whether to publish it.',
      'The optional sandbox runs one fixed summariser in an isolated workspace. Execution is off by default.',
      'The source is private. End-to-end hosted validation of the showcase and production adoption remain unproven.',
    ],
  },
  {
    id: 'enterprise-multi-tenant-platform',
    category: 'Professional Context',
    classification: 'Employer system · Outcome-level description',
    title: 'Production Programmatic Agent Platform',
    subtitle: 'OneSuite at Publicis Media · Production agent architecture for agency teams',
    summary:
      'OneSuite’s production Programmatic capability connects campaign evidence, client policies, and user-owned playbooks to proposed changes that a trader previews and approves.',
    stack: [
      'AWS Bedrock AgentCore',
      'Claude Agent SDK',
      'AWS Lambda',
      'Databricks',
      'Amazon S3',
      'GitHub Actions',
      'CloudWatch',
      'PostHog',
      'DV360 and TTD',
    ],
    links: {},
    highlights: [
      'Evolved from a prototype into a production system used by internal agency teams across three major global advertiser accounts.',
      'Designed the agent harness and an intent-based CLI around supported business tasks, with deterministic controls for tenant scope, evidence, provider writes, and approval of the exact previewed change.',
      'Automates advertiser onboarding and ingestion, replacing spreadsheet exchange and removing at least three days of cross-team coordination per onboarding cycle.',
      'Built ingestion connectors, Databricks ELT pipelines, and serving APIs for historical DV360 reporting, alongside live DV360 and The Trade Desk integrations. Added schema, freshness, completeness, and reconciliation checks.',
      'Designed production S3 landing, read-only staging access, and schema-based development reads using test data.',
      'Measures routing and correctness alongside tool use, grounding, latency, and cost, with AgentCore traces, CloudWatch, and PostHog supporting diagnosis.',
      'Turns agency feedback into reusable product capabilities, including tenant-scoped, persistent, versioned, and shareable campaign playbooks.',
      'Development deployments exposed AgentCore version-headroom limits; the team restored delivery, then added runtime rotation and headroom checks to prevent recurrence.',
      'Only responsibility, architecture, and sanitised outcome scope are public; employer code, customer identities, traces, measurements, and infrastructure details remain private.',
    ],
  },
] as const;
