# State Machines and Invariants

## Model

DG-OS is a federation of small state machines, not one global machine. Each machine owns a bounded
state, accepts typed inputs, produces deterministic outputs, and isolates external effects.

The executable catalogue is `architecture/state-machines/catalog.ts`.

## Current machines

| Machine                     | Current maturity  | Deterministic boundary                                              |
| --------------------------- | ----------------- | ------------------------------------------------------------------- |
| Visitor navigation          | Boundary-enforced | Publication diagram, process example and current profile map path   |
| Desktop shell               | Explicit reducer  | Open windows and focused application                                |
| Programmatic exhibit        | Explicit reducer  | One fixed fictional preview and its exact approval; no effects      |
| Foundry exhibit             | Explicit reducer  | Local prediction, layout observation and reflection; no assessment  |
| Profile activation          | Boundary-enforced | Published projection, handle-preserving route, or rejection         |
| Profile module registration | Boundary-enforced | Matching profile, Network, Writing, and Resume modules or rejection |
| Profile CV resolution       | Boundary-enforced | Approved Resume view, matching CV variant, or rejection             |
| Terminal prompt             | Explicit reducer  | Local draft and bounded command recall                              |
| Profile Agent request       | Implicit          | Validation, evidence scope, provider and SSE sequencing             |

`implicit` means behaviour is tested across services but is not yet represented by one transition
function. New complex workflows should prefer an explicit transition model.

Publication Bundle verification is a stateless, boundary-enforced operation rather than a state
machine. It validates one request, resolves one pre-registered public key, returns one versioned
receipt and performs no persistence or profile activation. It must not add a catalogue entry or
claim a publication transition until persistence, idempotency and rollback are implemented.

## Required machine definition

Every new stateful workflow defines:

1. State names and state data.
2. Typed inputs or events.
3. Guards and rejected inputs.
4. Next-state rules.
5. Outputs and external effects.
6. Invariants that must hold after every transition.
7. Replay and idempotency expectations.
8. Recovery, cancellation, and terminal states.
9. Which effects are intentionally non-deterministic.

## Testing rules

- Test every named transition and rejection.
- Generate deterministic event sequences and check invariants after every step.
- Replay identical sequences and compare final state and outputs.
- Inject timeouts, malformed events, missing identities, and unavailable dependencies.
- Keep model-generated text non-deterministic, but keep evidence scope, permissions, tool execution,
  response envelopes, and publication deterministic.
- Strict evidence answers display the profile owner’s statement, source, and any recorded
  limitation from a unique matching verified claim. An unmatched or canceled request cannot
  publish a cited answer.
- Narrative answers label question matches as context. Retrieval and question matching do not
  verify the generated reply. Inline context opens the evidence saved with that reply, even
  after a later request changes the latest evidence.

## Programmatic exhibit

The OneSuite case exhibit is a local educational state machine, separate from the Profile Agent
and every real provider boundary. It describes a fictional decision, not employer runtime code.

`locked --PREVIEW(exact fictional change)--> previewed --APPROVE(same change)--> approved`

- The initial state has no preview and no approval. PREVIEW accepts only the fixed fictional
  target, field, currency, before/after values, and rule version. APPROVE must match that exact
  preview. Invalid or out-of-order events leave state unchanged.
- Repeated PREVIEW/APPROVE inputs are idempotent. RESET from any state clears the preview and
  approval. Reload starts locked. There is no persistence, asynchronous operation, model output,
  provider invocation, or external effect to cancel, retry, or recover.
- Approval controls are disabled until hydration. The server-rendered story, three exhibit
  steps, chart/table, rule, and exact before/after change remain available without JavaScript.
- The Browser's initial HTML presents the first scene at its interactive size while keeping
  every demo control disabled. Hydration enables interaction without first showing all three
  scenes or a bare desktop. The separate no-JavaScript reading fallback retains all three beats.
- Focus follows an accepted preview to Approve in demo, an approval to its simulated result,
  and a reset back to the first beat heading. Beat navigation focuses its heading; initial
  hydration never takes focus from the reader. The approval control describes its exact target,
  before/after values, and rule for assistive technology.
- Reader-controlled beats select the presentation only. Jumping directly to the final beat
  uses a visibly named step control; all three names remain visible at narrow phone widths.
  The active step is marked visually and with aria-pressed. Selecting a beat
  does not prepare or approve a change. Preparing the exact preview is an explicit reader action.
  Returning to an earlier beat retains the same immutable proposal; reset clears its approval.
  Motion reveals the signal, playbook constraint, and preview within one canvas. Reduced motion
  shows those same states immediately. Static reading contains all three beats and the data table.
- Approval updates a clearly labelled simulated result. It grants no real permission and does
  not represent a campaign outcome. Report observations, fictional policy, and a candidate
  response remain distinct. The exhibit does not infer a cause from a pacing gap.

## Foundry exhibit

The Learning Foundry portfolio example is a local illustration, not the prototype's evidence ledger
or a learner assessment. `predict -> explore -> observed -> reflected` records three different kinds
of input. PREDICT accepts one of three named predictions; OBSERVE derives a frozen snapshot from the
current spacing and hierarchy. REFLECT accepts non-blank text up to 600 characters after observation.
It never grades that text or infers mastery.

- Configuration is locked until a prediction exists. Changing either layout property clears its
  observation and reflection, retaining the original prediction for comparison. An unchanged
  configuration and repeated or out-of-order transitions are idempotent.
- RESET from any stage clears every record. Reload or remount starts from the initial state. There
  is no persistence, asynchronous operation, network request, model execution or activation to
  cancel or recover. Nothing in the example changes the real prototype's state.
- Native controls remain disabled until hydration. A worked example provides all four layout
  combinations, an illustrative prediction, observation and reflection without JavaScript.
- Focus follows prediction to the layout controls, observation to reflection, reflection to its
  status, and reset to prediction. Initial hydration does not move focus. Reduced motion disables
  smooth document scrolling as well as visual transitions.
- Personal-agent integrations and adaptive learning journeys are labelled proposed future work;
  the example offers no connection controls or claims that these features exist.

## Publication machine gate

Before local-to-public publication is implemented, it must be added to the executable catalogue and
define at least:

```text
draft -> prepared -> reviewed -> approved -> publishing -> published -> superseded
                   \-> rejected            \-> failed
published -> rollback-requested -> rolled-back
```

Publication must be idempotent, versioned, attributable to an actor, and recoverable without
rewriting previous public evidence. Approval binds one immutable bundle digest, and a repeated
publication request returns the existing result rather than creating another version. Profile,
workspace, base-version, signature, permission, and privacy mismatches fail before activation.

The target envelope, API boundary, persistence split, AI-client scopes, and full invariants are in
[`WORKSPACE_PUBLICATION_ARCHITECTURE.md`](./WORKSPACE_PUBLICATION_ARCHITECTURE.md). That document is
the design gate; `architecture/state-machines/catalog.ts` becomes executable authority when the
workflow is implemented.

The CV build boundary follows the same fail-closed principle: profile metadata is selected before
rendering, and the public Markdown, DOCX, and PDF set is replaced only after a fresh PDF is verified.
The general CV is a deterministic view of the selected published profile, its independently
approved Resume module, and its referenced Workbench and Evidence records. A versioned artifact
manifest binds every committed Markdown, DOCX, and PDF to its profile, variant, source fingerprint,
approval version, and SHA-256 digest. Missing references, source drift, missing artifact records, or
binary drift are rejected before release.

## Visitor navigation

The publication diagram starts at step one. A timer advances it while the visitor allows motion.
A click or keyboard activation fixes the selected step until remount, including after a preference
change. Cancelling the timer on cleanup prevents later updates. Repeating a selection is idempotent.

The profile starts at Understand. Enabled controls and keys 1–3 choose one mode. Editable fields
retain keyboard input. The text, node and indicator derive from that mode. On phones, tapping a process reveals the explanation without moving keyboard focus. No input here changes
the approval exhibit or invokes an agent.

A map link may name an initial path. Match it against the current profile’s published paths before
selecting its first node. The server renders the answer. Path, search, filter and view controls
stay disabled until the browser attaches their handlers. Missing or unknown paths select nothing. Activating the same path again
clears it, as do search and category changes. Reloading the link restores its initial view.

## Terminal prompt

The line editor starts in editing mode with a blank draft. Submitting a non-empty question
or command records it once and clears the draft. The latest 100 entries stay in memory only.
Previous and next move through those entries, stopping at the oldest and returning to the
draft after the newest. Editing a recalled line creates a new draft without changing history.
Recall and unique prefix completion never submit text. Normal selection, composition,
multi-line editing and Tab navigation remain available.

The clear command, Ctrl+L, ⌘K and the menu clear the display and latest evidence controls
while preserving command recall and conversation context. Start over also discards the draft,
recall and conversation context. Closing the terminal drops this local state. Ctrl+C without
a selection interrupts pending requests or discards a draft. A cancelled tool or response
cannot add output later. The terminal accepts only the existing profile commands and questions.
No operating system command execution is involved.

## Profile Agent search

Starter buttons and text input wait for hydration so early typing cannot be lost.
When AI is unavailable or its status is pending and the visitor has no personal key, use the
profile search path. It shares the request controller, cancellation, timeout and reset guards
with streamed answers. It does not consume the model allowance. Strict evidence always takes
precedence and still needs one verified claim. A provider failure after retrieval may display the
same selected records as search results. A cancelled request cannot publish results.

Hiring questions can prioritise complete excerpts attached to the selected profile’s records.
Each link comes from the matching record. Excerpts do not establish verification or change a
source’s confidence. A missing source cannot supply a featured answer. Specialist questions use
ordinary retrieval. Presentation can group duplicate titles without discarding searchable records.
Fallback ranking retains all subject terms after removing question words and the selected
identity. Unfamiliar wording cannot discard recognised skills or production terms. Location
alone cannot select the availability excerpt, which requires an explicit availability cue.
Fallback candidates must match a specific subject before generic hiring terms contribute to
ranking. All named subjects must occur in the candidate’s indexed text regardless of preposition
or word order. At least one must occur in its displayed excerpt, title or tags. Public record text
can establish the remaining subjects without cutting the display excerpt mid-sentence.
An absent technology therefore yields no records, including in a mixed known/unknown query.
Query and candidate tokenization both preserve symbolic names such as C++ and C# as distinct terms.
Question actions and their inflections, such as “done”, “doing”, “used”, “bring” and “improve”,
remain ranking terms without becoming subject gates. Auxiliary forms such as “been” are question
words. A named project or technology remains mandatory in these paraphrases.
