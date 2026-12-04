# Engineering Harness Testing Strategy

## Principles

1. Test invariants and boundaries, not implementation trivia.
2. Test interactions as well as isolated modules.
3. Keep generated tests reproducible with fixed seeds.
4. Fail closed at identity, evidence, permission, and publication boundaries.
5. Keep contract fixtures for every supported public schema version.
6. Prefer fast deterministic tests on every change and deeper fault testing on pull requests or a
   schedule.

## Test groups

| Group         | Protects                                                        |
| ------------- | --------------------------------------------------------------- |
| Architecture  | Zones, cycles, fan-out, graph density, dependency depth         |
| Contracts     | Schema compatibility, validation, privacy, registry matching    |
| Machines      | Transitions, invalid events, replay, state invariants           |
| Interactions  | Identity and evidence across registry, agent, API, and UI seams |
| Security      | Secrets, local paths, tenant/profile isolation, rate limits     |
| API contracts | Request schemas, responses, SSE order, fallback and errors      |
| E2E smoke     | Critical desktop and mobile visitor flows in a real browser     |

## Commands

```bash
pnpm architecture:check
pnpm test:architecture
pnpm test:contracts
pnpm test:machines
pnpm test:interactions
pnpm test:harness
pnpm check
pnpm test:e2e:smoke
```

`pnpm test:harness` is the focused development loop. `pnpm check` is the full handoff and CI gate.

`pnpm test:e2e:smoke` runs both `tests/e2e/smoke.spec.ts` and
`tests/e2e/mobile-design.spec.ts`, plus `tests/e2e/onesuite-case.spec.ts`. The existing E2E Smoke CI job uses this same command, covering
desktop flows as well as mobile navigation, layouts, native disclosures and delayed hydration.
The OneSuite case checks add the recruiter journey, direct route, exact fictional approval,
reset, reduced motion, and complete no-JavaScript reading without account or tracking requests.
`tests/e2e/commerce-case.spec.ts` also runs in the smoke command. It protects the second Browser
case's desktop and mobile entry, source disclosures, keyboard access, no-JavaScript reading,
reduced motion, and return path while keeping OneSuite first and checking the actual CV PDF.
The learning-flow link must resolve to one target across embedded and fallback markup and scroll
the visible section into view, including without JavaScript. Reduced motion disables smooth
scrolling on the case's document root as well as motion in its content.

Compact commerce reading (mobile and the desktop no-JavaScript fallback) uses immediate native
scrolling. A focus scroll must not race fragment navigation or the next disclosure interaction.
The no-JavaScript checks retain native keyboard link activation, exact target visibility and
pointer activation of the source disclosure.

`tests/e2e/learning-foundry-case.spec.ts` also runs in the smoke command. Its 1280×720 opening must
show the title, prediction control and complete scope strip with both system and fallback sans-serif
font metrics. The suite also checks local prediction/observation/reflection invalidation, keyboard
focus, mobile layout, reduced motion, no-JavaScript reading and the existing CV download.

`tests/e2e/browser-loading.spec.ts` covers the platform home and Dessi's landing page with the Browser
and Dock entry bundles deliberately held back. The server-rendered Browser and heading must already be visible
at 1280×720 and 1440×900. Releasing the bundle must preserve window geometry, entrance animations,
monitor-control readiness and close/reopen behavior. A no-JavaScript journey also follows the native
links from the platform home through Dessi's profile to Selected work. The entry matcher covers both
development and hashed production scripts. While those bundles are held, every Browser client
action must be disabled and the native CV download must work. After release, keyboard activation
of Explore desktop must close the Browser and the Dock must reopen it; no-JavaScript readers
retain disabled client actions and usable navigation links.

## Contract compatibility

Committed fixtures under `tests/fixtures/contracts/` represent the minimum valid form of every
supported schema. Existing fixtures must remain valid. Breaking semantics require a new schema
version, fixture, migration, and consumer tests.

## Property sequences

Machine tests should generate many valid and invalid event orders with fixed seeds. The seed and
input sequence must appear in a failure so the behaviour can be replayed. Property testing does not
replace targeted examples; it covers transition combinations examples commonly miss.

## Non-deterministic systems

Do not test that a model always produces exact prose. Test the deterministic envelope around it:

- selected profile and evidence;
- prompt authority boundaries;
- provider selection and fallback policy;
- allowed tool calls;
- SSE event ordering;
- timeouts and typed errors;
- source and confidence metadata.
