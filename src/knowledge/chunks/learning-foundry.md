---
id: 'project-learning-foundry'
type: 'project'
title: 'Learning Foundry'
tags: ['open-source', 'learning', 'human-agent', 'evidence', 'capabilities', 'codex', 'evaluation']
confidence: 'verified'
sources:
  - 'https://github.com/DG-creative-lab/codex-hack-learning-foundry'
  - 'https://github.com/DG-creative-lab/codex-hack-learning-foundry/blob/main/docs/hackathon/design-density-demo.md'
  - 'https://scienceplusplus.org/visions/assets/Kay1972.pdf'
last_verified: '2026-12-04'
related: ['project-human-systems-platform', 'project-dg-labs-os', 'identity-philosophy']
---

# Learning Foundry

Learning Foundry is an MIT-licensed hackathon prototype under active development. It explores how people can turn approved sources and practical work into understanding they can explain, test, apply, and revise, while developing agent capabilities separately.

The idea draws on Alan Kay’s Dynabook: a computer as a personal medium for exploring ideas and building models through active participation. The prototype began as an OpenAI Build Week submission, built collaboratively with Codex and GPT-5.6 under Dessi’s product, interaction and evidence-architecture direction.

A polished answer cannot show whether the person understood the problem or whether the agent supplied the capability. Learning Foundry records those paths separately. Human explanation, prediction, practice, and transfer belong to the human learning record. Agent memory, evaluation, approval, and activation belong to the agent capability record.

## What the Prepared Prototype Demonstrates

- Preserves original sources while allowing interpretations and explanations to change.
- Creates grounded explanations, checks, predictions, practice, and bounded interactive exercises.
- Records practical application, feedback, failure, and correction.
- Develops versioned agent capabilities that require evaluation and human approval before activation.
- Keeps missing evidence visible instead of translating it into a score or a claim of incapability.

One prepared interface-density journey connects sources, explanation, prediction, exploration, observation, reflection and transfer to an unfamiliar interface. The learner can change spacing, hierarchy and visible fields, then examine an illustrative result. These records describe an attempt; they do not establish mastery or measured learning gains.

The agent path uses a separately evaluated, versioned capability. A human reviews the exact version before approval and separate activation. Successful agent execution provides different evidence from a person’s explanation or practical attempt.

Within Human Systems Platform, Learning Foundry continues as the learning and capability-development product direction. Its intended contribution is curated evidence while the private learning ledger stays inside its own boundary. Full platform integration remains under development.

The software is open source under MIT so other learning contexts can inspect and adapt the system. Dessi's current learning domain is one implementation, not the product boundary.

## Current State

The public implementation demonstrates an append-only evidence ledger, deterministic projections, learning checks, a capability lifecycle, and a consent-gated Codex adapter in one bounded domain. The main demonstration uses prepared data and an offline execution adapter; optional live Codex execution requires explicit consent.

The prototype does not establish longitudinal learning outcomes or broad capability transfer. Private persistence, wider real-world use, and full integration with Human Systems Platform remain under development.

## Proposed Future Work

A personal agent could use someone’s goals, previous attempts and practical work to propose a useful next experiment, prediction challenge or application in a new situation. Activities could adapt between attempts while retaining stable criteria during an attempt and letting the learner inspect or challenge the interpretation.

Adaptive journeys and personal-agent integrations are proposed future work, not implemented features of this prototype. They could involve a dedicated Learning Foundry agent or a connection to an existing personal agent where supported.

## Portfolio Case

[Read the Learning Foundry case](https://dg-os.com/@dessi/learning-foundry). Its simplified local example records a prediction, layout observation and reflection in memory only. It sends no responses, invokes no model and does not assess the visitor’s understanding. It illustrates the learning sequence rather than running the prototype’s evidence ledger or future adaptive agent.
