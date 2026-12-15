export type MachineMaturity = 'explicit-reducer' | 'boundary-enforced' | 'implicit';

export type StateMachineDefinition = {
  id: string;
  purpose: string;
  maturity: MachineMaturity;
  implementation: readonly string[];
  states: readonly string[];
  inputs: readonly string[];
  outputs: readonly string[];
  invariants: readonly string[];
  nonDeterministicEffects: readonly string[];
};

export const stateMachineCatalog = [
  {
    id: 'visitor-navigation',
    purpose: 'Keep profile examples, publication steps and guided map views local to the reader.',
    maturity: 'boundary-enforced',
    implementation: [
      'src/components/global/PlatformHome.tsx',
      'src/components/global/CreativeMachineMonitor.tsx',
      'src/components/network/NetworkApp.tsx',
    ],
    states: [
      'automatic or selected step',
      'understand, imagine or build',
      'unfiltered or selected profile path',
    ],
    inputs: [
      'timer',
      'motion preference',
      'select step',
      'select mode',
      'initial path',
      'toggle path',
      'filter',
    ],
    outputs: ['highlight and description', 'visible profile nodes and relationships'],
    invariants: [
      'Manual selection overrides rotation until remount. Reduced motion prevents automatic step changes.',
      'Mode selection changes the explanation only and cannot authorise an operation.',
      'The active answer is readable before hydration. Path, search and view controls wait for their handlers.',
      'Only paths registered for this profile can initialise a selection. Invalid values leave the view unfiltered.',
    ],
    nonDeterministicEffects: ['browser timer and motion preference'],
  },
  {
    id: 'foundry-exhibit',
    purpose:
      'Keep a fictional layout prediction, observation and reflection distinct without assessment.',
    maturity: 'explicit-reducer',
    implementation: ['src/services/foundryExhibit.ts'],
    states: ['predict', 'explore', 'observed', 'reflected'],
    inputs: ['PREDICT', 'CONFIGURE', 'OBSERVE', 'REFLECT', 'RESET'],
    outputs: ['layout properties', 'prediction', 'observation snapshot', 'reflection'],
    invariants: [
      'A prediction precedes configuration, observation and reflection.',
      'Observation snapshots derive only from the current layout configuration.',
      'Changing a layout invalidates its observation and reflection, retaining the original prediction.',
      'Invalid and duplicate transitions preserve state; reset clears all records.',
      'State is ephemeral and local with no model, network, persistence, grade or activation.',
      'A static worked example remains readable without JavaScript; interactive controls stay disabled.',
      'Focus follows accepted user transitions; initial hydration does not take focus.',
    ],
    nonDeterministicEffects: [],
  },
  {
    id: 'programmatic-exhibit',
    purpose: 'Explain exact-change approval using one fixed fictional proposal without effects.',
    maturity: 'explicit-reducer',
    implementation: ['src/services/programmaticExhibit.ts'],
    states: ['locked', 'previewed', 'approved'],
    inputs: ['PREVIEW', 'APPROVE', 'RESET'],
    outputs: ['fictional preview snapshot', 'fictional approved snapshot', 'simulated status'],
    invariants: [
      'Approval is rejected until the exact fixed fictional change has been previewed.',
      'Target, field, currency, before, after, and rule version must match the preview.',
      'Reset clears both preview and approval; repeated transitions are idempotent.',
      'State is local, deterministic, ephemeral, and cannot invoke a provider or account action.',
      'The complete story and example remain readable without JavaScript; approval stays disabled.',
      'Reader beat navigation alone cannot prepare or approve a change.',
      'The Browser first paint shows the first scene with controls locked until hydration.',
    ],
    nonDeterministicEffects: [],
  },
  {
    id: 'desktop-shell',
    purpose: 'Keep window visibility and focus deterministic across desktop events.',
    maturity: 'explicit-reducer',
    implementation: ['src/services/desktopShellReducer.ts', 'src/services/desktopWindowService.ts'],
    states: ['ready'],
    inputs: ['OPEN_WINDOW', 'TOGGLE_WINDOW', 'FOCUS_APP', 'CLOSE_WINDOW'],
    outputs: ['DesktopOpenState', 'DesktopFocusedAppId'],
    invariants: [
      'The focused target is home or a registered application.',
      'Logical application focus may exist independently of window visibility.',
      'Closing the focused application returns focus to home.',
      'The same state and input produce the same next state.',
    ],
    nonDeterministicEffects: [],
  },
  {
    id: 'profile-activation',
    purpose: 'Activate and retain only valid, owner-approved public profile projections.',
    maturity: 'boundary-enforced',
    implementation: [
      'src/profiles/runtime.ts',
      'src/profiles/validation.ts',
      'src/utils/profileRoutes.ts',
      'src/services/appOpenHandlers.ts',
    ],
    states: ['draft', 'published', 'withdrawn', 'rejected'],
    inputs: ['VALIDATE', 'ACTIVATE', 'RESOLVE', 'NAVIGATE_MODULE'],
    outputs: ['ActiveProfileRuntime', 'profile-scoped route', 'typed rejection'],
    invariants: [
      'Only a published projection can become active.',
      'Unknown handles never fall back to another profile.',
      'An active runtime contains no private source metadata.',
      'Profile module actions preserve the selected handle and never fall back to another profile.',
    ],
    nonDeterministicEffects: [],
  },
  {
    id: 'profile-module-registration',
    purpose: 'Bind reviewed public modules to exactly one matching published profile.',
    maturity: 'boundary-enforced',
    implementation: [
      'src/profiles/modules/runtime.ts',
      'src/profiles/modules/validation.ts',
      'src/profiles/network/runtime.ts',
      'src/profiles/network/validation.ts',
      'src/profiles/writing/runtime.ts',
      'src/profiles/writing/validation.ts',
      'src/profiles/resume/runtime.ts',
      'src/profiles/resume/validation.ts',
    ],
    states: ['unregistered', 'registered', 'rejected'],
    inputs: ['VALIDATE', 'REGISTER', 'RESOLVE'],
    outputs: [
      'PublicProfileModules',
      'PublicNetworkModule',
      'PublicWritingModule',
      'PublicResumeModule',
      'typed rejection',
    ],
    invariants: [
      'Profile ID, handle, and projection version match the owning profile.',
      'Invalid or unpublished modules cannot be registered.',
      'Resolving one profile never returns another profile module bundle, Network, Writing, or Resume projection.',
    ],
    nonDeterministicEffects: [],
  },
  {
    id: 'profile-cv-resolution',
    purpose: 'Resolve one approved CV variant without crossing profile or privacy boundaries.',
    maturity: 'boundary-enforced',
    implementation: [
      'src/profiles/cvRuntime.ts',
      'scripts/resume/build-profile-cv.mjs',
      'scripts/resume/cv-build-manifest.json',
      'src/profiles/resume/viewModel.ts',
      'src/profiles/resume/markdown.ts',
    ],
    states: ['unresolved', 'resolved', 'rejected'],
    inputs: ['SELECT_PROFILE', 'SELECT_VARIANT', 'BUILD'],
    outputs: ['ResolvedProfileCv', 'ResumeViewModel', 'public CV assets', 'typed rejection'],
    invariants: [
      'Profile handle and CV variant are always selected explicitly.',
      'Unknown profiles and variants never fall back to Dessi or another profile.',
      'A resolved CV belongs to the selected published profile.',
      'Local CV source paths remain build-only and never enter the public profile runtime.',
      'Document metadata comes from the selected build profile rather than renderer defaults.',
      'A build verifies fresh Markdown, DOCX, and PDF artifacts before replacing public assets.',
      'The general CV is rendered from the selected profile Resume and approved evidence modules.',
      'Broken Resume references and drift between approved data and public Markdown fail the build.',
    ],
    nonDeterministicEffects: ['Document renderer availability'],
  },
  {
    id: 'profile-agent-request',
    purpose: 'Keep request validation, evidence scope, provider execution, and streaming ordered.',
    maturity: 'implicit',
    implementation: [
      'src/pages/api/chat.ts',
      'src/pages/api/chat/stream.ts',
      'src/services/chatService.ts',
      'src/components/global/AgentsTerminal.tsx',
      'src/knowledge/profileSearch.ts',
    ],
    states: ['received', 'validated', 'scoped', 'executing', 'completed', 'failed', 'cancelled'],
    inputs: [
      'REQUEST',
      'PROFILE_RESOLVED',
      'PROFILE_SEARCH',
      'PROVIDER_EVENT',
      'CANCEL',
      'TIMEOUT',
      'FAILURE',
    ],
    outputs: ['ChatSuccessEnvelope', 'SSE event sequence', 'profile search results', 'typed error'],
    invariants: [
      'A request is validated before provider execution.',
      'Evidence is resolved from the requested profile before retrieval.',
      'A terminal SSE sequence emits at most one terminal result or error before done.',
      'Provider text never changes evidence authority or tool permissions.',
      'The question field and starter controls stay disabled until hydration.',
      'Profile search uses only the selected records and never grants strict support or consumes a model request.',
      'Cancelled or superseded requests cannot append profile results or replace evidence.',
    ],
    nonDeterministicEffects: ['Model-generated text', 'Provider latency', 'Provider availability'],
  },
] as const satisfies readonly StateMachineDefinition[];
