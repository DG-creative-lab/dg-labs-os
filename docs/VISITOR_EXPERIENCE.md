# DG-OS visitor experience

The dark desktop, fine lines and blue light should feel like an invitation to explore a person’s work.
Lead with the profile, follow with three project stories, offer the full record and finish with a
way to reach Dessi. Keep the existing entrance, let a single highlight follow the reader’s decision
and give the dock a subtle lift on focus or hover.

## Issue map

| Priority | ID  | Visitor problem                                       | Acceptance check                                                                                                                           | State              |
| -------- | --- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ |
| P0       | 01  | The profile link disappears inside the desktop window | Profile link fully visible from 1280 × 720 through 1920 × 1080 and on phones. Profile precedes method.                                     | Implemented        |
| P0       | 02  | Progress differs between projects and their accounts  | Check all three source projects against Workbench, claims, cases, Evolution, Map, agent and CVs. Keep simulations and production separate. | Implemented        |
| P1       | 03  | The profile tells me little about Dessi               | Introduce the person, give the philosophy context and offer a guided career question.                                                      | Implemented        |
| P1       | 04  | I cannot predict where to find work or experience     | Connect Selected work to all projects, align CV labels and improve web CV hierarchy.                                                       | Implemented        |
| P1       | 05  | Evolution leads with a platform explanation           | Show a change first, retain methods and source links, connect cases to relevant entries.                                                   | Implemented        |
| P1       | 06  | The case study ends without a next step               | Keep three stories in order, move the TV comparison up, clarify onboarding savings and offer direct contact.                               | Implemented        |
| P1       | 07  | Process controls feel abstract                        | Connect three modes to one fictional decision. Preserve keyboard, mobile, hydration and reduced motion behaviour.                          | Implemented        |
| P2       | 08  | Secondary text and controls are hard to scan          | Increase legibility, improve focus and add restrained feedback to the dock, map and work links.                                            | Implemented        |
| P2       | 09  | Related writing is hard to discover                   | Link relevant published pieces to matching work and keep byline and scope visible.                                                         | Implemented        |
| P2       | 10  | Real visitor comprehension is unknown                 | Observe first-time visitors finding a project, explaining its limits, locating the CV and getting in touch.                                | Needs participants |

## Engineering scope

The UI, profile data and content zones own presentation and copy. Service edits only change visitor-facing labels. Profile registries and the CV renderer
remain the source of public records. No new schema, provider call, publication transition or
dependency budget. The desktop shell still owns window transitions. A sample on the profile cannot
operate the case exhibit. Keep the fictional approval and learning exercises independent.

Run the engineering harness, project checks, build and targeted browser journeys. Use the existing
local pilot profile for portfolio examples. No production deployment is part of this work.

## Evidence update, 15 December 2026

| Project                  | Evidence used                                                                                                                                                                                                                                                                                                                                              | What stays out of the claim                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Gateplane                | The independent beta’s [public overview](https://gateplane-beta.vercel.app/overview) and the developer’s local project account. The guided example separates review of a tool request and publication.                                                                                                                                                     | Private source, customer adoption and end-to-end hosted sandbox validation.                                              |
| Direct Acquisition Agent | [Current project](https://github.com/DG-creative-lab/gtm-agent-platform) and [recorded offline evaluation](https://github.com/DG-creative-lab/gtm-agent-platform/blob/main/docs/evaluations/issue-23-offline-journey.md). The evaluation concerns postal experiments. The newer public project also covers email preparation and assisted-call rehearsals. | Live outreach, CRM activation, commercial improvement and claims that the postal evaluation measured the other channels. |
| YouTube Ad Agent         | [Campaign learning](https://github.com/DG-creative-lab/youtube-ad-agent/blob/main/docs/campaign-learning.md), [working briefs](https://github.com/DG-creative-lab/youtube-ad-agent) and [offline benchmark](https://github.com/DG-creative-lab/youtube-ad-agent/blob/main/docs/contextual-benchmark.md).                                                   | Live spend allocation, measured participant outcomes and return on ad spend.                                             |

Learning Foundry retains its hackathon scope. OneSuite’s reported results remain separate from the
fictional demonstration. The TV comparison comes from the existing Agentic Commerce case. No new
employer metrics or private records were added.

## Next visitor test

Start at the homepage on a phone and a laptop. Give each participant the same tasks without naming
the controls. Record the first click, any wrong turns and their explanation in their own words.

1. Find a system Dessi helped put into production. Which numbers describe a demonstration?
2. Find an experiment that changed a decision and explain what the evidence left open.
3. Find the CV and a way to contact Dessi without using the agent.

Revisit the labels or placement wherever readers take a wrong turn or mistake a simulation for a
production result.
