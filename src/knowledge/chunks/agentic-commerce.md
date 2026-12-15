---
id: 'project-agentic-commerce'
type: 'project'
title: 'Agentic Commerce Learning Loop'
tags: ['project', 'flagship', 'scout', 'learning-systems', 'multi-tenant', 'commerce', 'agents']
confidence: 'verified'
sources:
  [
    'https://github.com/ai-knowledge-hub/deep-dive-analysis-agentic-commerce-augmentation',
    'https://github.com/ai-knowledge-hub/deep-dive-analysis-agentic-commerce-augmentation/blob/349959592a87a95b8719b4926f437aa0bd2c3d85/docs/merchant-diagnostic-pilot.md#L91-L137',
    'https://github.com/ai-knowledge-hub/deep-dive-analysis-agentic-commerce-augmentation/blob/349959592a87a95b8719b4926f437aa0bd2c3d85/docs/debug/2026-12-13-saved-run-acceptance.md#L7-L65',
  ]
last_verified: '2026-12-15'
related:
  [
    'experience-publicis-engineering',
    'capability-agent-architecture',
    'research-themes',
    'identity-philosophy',
  ]
---

# Agentic Commerce Learning Loop

**Classification**: Flagship system, long-term research and delivery project
**Status**: Collaborative public engineering project / active development

## System Shape

Scout is the commerce assistant in Agentic Commerce. It helps teams decide when to rewrite product information and when to seek missing evidence from a seller. Dessi designed the workspace, experiment system, learning loop and supervised agent workflow.

## Architecture

### Evidence-Learning Core

Synthetic validation, observed outcomes, and imported evidence remain different evidence classes. Heuristic evidence updates and decision policies inform later recommendations while retaining provenance and uncertainty. The current learning scores are explicitly uncalibrated; they are not probabilities of commercial improvement. The system does not claim to retrain its foundation model.

### Practitioner Workflow

Scout proposes a plan for an existing experiment. Operators select variants, approve actions separately and review results in the saved conversation. Earlier results inform later descriptions and shopping questions. Optional read-only UCP catalogue search and ACP feed retrieval distinguish live sources from local metadata. A local record can pass every readiness check without establishing live access. Cart, checkout, payment execution and Business Agents for Leads are outside this workflow.

Reviewers compare two descriptions using the same buyer tasks and source notes. They record prompts, responses, conditions and findings for five stages — source access, product accuracy, buyer fit, offer verification and the next step. Saving a diagnostic alone cannot update beliefs, approve work or publish changes.

### Multi-Tenant Isolation

The domain model scopes learning and operational state across client, brand, product, and experiment boundaries. This is the intended isolation model for shared infrastructure; production isolation requires evidence from the deployed environment.

### Feedback Loop Design

The critical decision is to close the loop without collapsing its stages. A model may propose a plan, but policy admits tools and effects. Receipts record execution. Observations update evidence and beliefs. Memory is quality-gated. Human approval controls consequential transitions and future harness changes.

## What the December 2026 checks established

**4 December, TV comparison.** Six ChatGPT responses covered three paired questions about a 55-inch Samsung TV — glare, delivery to London by Friday and free collection after a change of mind. Both versions preserved the manufacturer’s qualifications about glare. Neither established seller-specific stock, delivery or collection terms. The next step was to obtain a seller’s offer and policies. The exercise used supplied notes and assisted grading. No merchant participated. None of the three pairs had complete evidence across all five stages. The effect of rewriting remained unknown.

**13 December, separate saved simulation.** A reviewer reopened a database copy using a test identity. The system verified receipts for all nine actions and displayed reported charges for ten requests without repeating paid work. This review did not produce the TV responses or establish a total invoice. Operators can resume eligible steps from checkpoints after reconciliation. Expired approvals require a fresh decision.

## Current Boundary

The runtime executes approved actions sequentially. Dynamic workflows and parallel subagents remain planned. The TV comparison and saved simulation establish neither organic discovery nor commercial uplift. Independent validation and merchant adoption remain open questions.

## Technical Stack

Python, FastAPI, Pydantic, pytest, TypeScript, React, SQL, provider adapters, policy and evidence contracts

## Connection to Philosophy

The system gives operators a reviewable account of what was proposed, authorised, executed, observed, learned, and retained. That makes improvement contestable and reversible instead of treating model output or optimisation metrics as unquestionable authority.
