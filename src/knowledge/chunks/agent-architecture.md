---
id: 'capability-agent-architecture'
type: 'capability'
title: 'Agent Architecture & Multi-Agent Systems'
tags: ['capability', 'agents', 'orchestration', 'bayesian', 'multi-agent', 'architecture']
confidence: 'verified'
sources: ['https://github.com/DG-creative-lab', 'https://github.com/ai-knowledge-hub']
last_verified: '2026-08-22'
related:
  [
    'project-intent-recognition',
    'project-agentic-commerce',
    'project-ai-skills-framework',
    'research-themes',
  ]
---

# Agent Architecture & Multi-Agent Systems

## Engineering Scope

Dessi designs the architecture around agents: the objects they can access, the authority they receive, the tools they can invoke, the evidence they must retain, and the conditions under which work can continue or leave the system.

### System Architecture

Agentic Commerce combines an evidence-learning engine with a governed execution control plane. Separately, Gateplane is an independent beta with private source. Its guided example separates approval of a fixed summarisation request from publication of its output. The optional sandbox still needs full hosted validation. The wider Human Systems Platform separates private observation, shared learning, reviewed public projection, and planned organisational context into distinct authority planes.

### Skill & Capability Design

The AI Agent Skills Framework explores modular capabilities across runtimes. Learning Foundry keeps evidence, interpretation, theory, memory, and activated capability distinct, with consent before activation.

### Orchestration Patterns

The current public systems emphasise supervised and bounded sequential work. Parallel-agent and dynamic workflow tiers remain future capability because child authority, evidence propagation, budgets, completion, and rollback need deterministic contracts before orchestration can safely expand.

## Deterministic Authority Boundary

Models interpret ambiguous requests, form hypotheses, recommend actions, and draft explanations. Validated systems retain authority over identity, tenant and resource scope, tool grammar, retries, approvals, external effects, evidence, publication, and rollback.

Specific signals:

- Multi-tenant and workspace scope represented as explicit operational objects
- Tools and effects admitted through policy, approvals, typed contracts, and state machines
- Synthetic evidence, observations, beliefs, memory, and publication kept separate
- Architecture, safety, security, regression, replay, recovery, and receipt checks

## Relevance to Current AI Landscape

The evidence is concrete but bounded. Public repositories show implementation, tests, state transitions, provenance, and human-control patterns. They do not establish production-scale agent traffic, automatic foundation-model learning, or unrestricted autonomous operation.
