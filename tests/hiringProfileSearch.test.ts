import { describe, expect, it } from 'vitest';
import { findProfileAgentContext } from '../src/profiles/agentEvidence';
import { searchKnowledgeEntries } from '../src/knowledge';
import { citeKnowledge, retrieveKnowledge } from '../src/utils/terminalKnowledge';
import { POST } from '../src/pages/api/tools';
import { profileHighlights, subjectTerms } from '../src/knowledge/profileSearch';

const { profile, evidence } = findProfileAgentContext('dessi')!;
const context = {
  ...evidence,
  user: {
    name: profile.identity.displayName,
    role: profile.identity.role,
    roleFocus: profile.identity.roleFocus,
    location: profile.identity.location,
    website: profile.contact.website,
  },
};
const oneSuite = 'https://dg-os.com/@dessi/onesuite-programmatic';
const questions = [
  ['How did she make production agents reliable?', 'tool selection'],
  ['What was Dessi’s role at Publicis Media?', 'DV360'],
  ['What did she actually build at Publicis?', 'DV360'],
  ['Tell me about her work on AI agents.', 'three global advertiser accounts'],
  ['What can she help my team with?', 'turning an AI prototype'],
  ['What has Dessi built?', 'three global advertiser accounts'],
  ['Which work demonstrates agent reliability?', 'tool selection'],
  ['What kind of problems is Dessi best suited to solve?', 'turning an AI prototype'],
  ['What did Dessi personally build at Publicis Media?', 'DV360'],
  ['What experience does Dessi have with production AI agents?', 'three days of coordination'],
  ['Tell me about her production experience', 'three global advertiser accounts'],
  ['How does she evaluate agent reliability?', 'tool selection'],
] as const;

describe('hiring questions', () => {
  it.each([
    'What work has Dessi done with Gateplane?',
    'Tell me about Dessi’s work with Gateplane',
    'What work has Dessi been doing with Gateplane?',
    'How has Dessi used Gateplane?',
  ])('recognises the project in the API paraphrase %s', async (query) => {
    const request = new Request('http://localhost/api/tools', {
      method: 'POST',
      body: JSON.stringify({ profileHandle: 'dessi', tool: 'retrieve', input: { query } }),
    });
    const response = await POST({ request } as Parameters<typeof POST>[0]);
    expect(response.status).toBe(200);
    const { result } = await response.json();
    expect(result.hits.length).toBeGreaterThan(0);
    for (const hit of result.hits) {
      expect(`${hit.title} ${hit.snippet}`.toLowerCase()).toContain('gateplane');
    }
  });
  it.each([
    'What work has Dessi done with Kubernetes?',
    'What work has Dessi been doing with AWS and Kubernetes?',
    'How has Dessi used C++?',
    'What work has Dessi done with C#?',
  ])('retains the unsupported subject in %s', (query) => {
    expect(retrieveKnowledge(query, context)).toEqual([]);
  });
  it.each([
    'What production experience does Dessi have with Kubernetes?',
    'What production experience does Dessi have with kubernetes?',
    'What production experience does Dessi have with AWS and Kubernetes?',
    'What production experience does Dessi have in AWS and Kubernetes?',
    'What production experience does Dessi have on AWS and Kubernetes?',
    'What production experience does Dessi have using AWS and Kubernetes?',
    'AWS and Kubernetes production experience',
    'What production experience does Dessi have in AWS Kubernetes?',
    'What production experience does Dessi have with C++?',
    'What production experience does Dessi have in C++?',
    'What production experience does Dessi have using C++?',
    'C++ production experience',
    'What production experience does Dessi have in C#?',
    'What production experience does Dessi have with C#?',
  ])('returns no API matches for unsupported technology in %s', async (query) => {
    const request = new Request('http://localhost/api/tools', {
      method: 'POST',
      body: JSON.stringify({ profileHandle: 'dessi', tool: 'retrieve', input: { query } }),
    });
    const response = await POST({ request } as Parameters<typeof POST>[0]);
    expect(response.status).toBe(200);
    const { result } = await response.json();
    expect(result.hits).toEqual([]);
  });
  it('distinguishes symbolic language names and matches them only to their own records', () => {
    const fixture = {
      ...context,
      workbench: [],
      writing: [],
      network: [],
      brain: ['C++', 'C#', 'C'].map((language) => ({
        ...evidence.brain[0],
        id: language,
        title: `${language} production service`,
        content: `Built a production service in ${language}.`,
        tags: [language],
        highlights: undefined,
      })),
    };
    for (const language of ['C++', 'C#']) {
      expect(subjectTerms(`Experience with ${language}`, profile.identity.displayName)).toContain(
        language.toLowerCase()
      );
      expect(
        retrieveKnowledge(
          `What production experience does Dessi have with ${language}?`,
          fixture
        ).map((hit) => hit.id)
      ).toEqual(['brain-' + language]);
    }
    const unsupported = { ...fixture, brain: fixture.brain.filter((entry) => entry.id === 'C') };
    expect(retrieveKnowledge('Production experience with C++', unsupported)).toEqual([]);
    expect(retrieveKnowledge('Production experience with C#', unsupported)).toEqual([]);
  });
  it.each(['AWS', 'Gateplane', 'YouTube'])(
    'keeps mixed hiring searches relevant to %s',
    (subject) => {
      const hits = retrieveKnowledge(
        `What production experience does Dessi have with ${subject}?`,
        context,
        10
      );
      expect(hits.length).toBeGreaterThan(0);
      for (const hit of hits) {
        expect(`${hit.title} ${hit.tags.join(' ')} ${hit.snippet}`.toLowerCase()).toContain(
          subject.toLowerCase()
        );
      }
    }
  );
  it.each([
    ['What skills does Dessi bring?', ['skills', 'bring']],
    ['How did Dessi improve production reliability?', ['improve', 'production', 'reliability']],
  ])('retains the subject when ranking %s', async (query, terms) => {
    expect(subjectTerms(query, profile.identity.displayName)).toEqual(terms);
    const hits = retrieveKnowledge(query, context);
    expect(hits.length).toBeGreaterThan(0);
    if (query.includes('reliability')) {
      expect(hits[0].title).toMatch(/Production|OneSuite|Publicis/i);
    } else {
      expect(hits[0].title + ' ' + hits[0].snippet).toMatch(/skills|capabilit/i);
    }
    const request = new Request('http://localhost/api/tools', {
      method: 'POST',
      body: JSON.stringify({ profileHandle: 'dessi', tool: 'retrieve', input: { query } }),
    });
    const response = await POST({ request } as Parameters<typeof POST>[0]);
    expect(response.status).toBe(200);
    const { result } = await response.json();
    expect(result.hits[0].id).toBe(hits[0].id);
    expect(citeKnowledge(query, context).verdict).not.toBe('supported');
  });
  it('keeps completed work ahead of location and requires an availability cue', () => {
    for (const query of ['What has Dessi built in London?', 'What has Dessi built?']) {
      expect(retrieveKnowledge(query, context)[0].url).toBe(oneSuite);
      expect(profileHighlights(evidence.brain, query)[0].text).toContain(
        'three global advertiser accounts'
      );
    }
    for (const query of [
      'What roles is Dessi open to in London?',
      'Is Dessi looking for roles in London?',
    ]) {
      expect(retrieveKnowledge(query, context)[0].snippet).toContain(
        'forward-deployed engineering roles in London'
      );
    }
    expect(
      profileHighlights(evidence.brain, 'London').some((hit) => hit.text.includes('open to'))
    ).toBe(false);
  });
  it('retains a named subject alongside hiring terms in fallback search', () => {
    expect(
      subjectTerms('How did Dessi improve Gateplane reliability?', profile.identity.displayName)
    ).toEqual(['improve', 'gateplane', 'reliability']);
    expect(
      retrieveKnowledge('How did Dessi improve Gateplane reliability?', context)[0].title
    ).toContain('Gateplane');
    expect(
      profileHighlights(evidence.brain, 'What production experience does Dessi have in London?')[0]
        .text
    ).toContain('three global advertiser accounts');
  });
  it.each(questions)(
    'answers %s from the selected profile without granting strict support',
    async (query, phrase) => {
      const request = new Request('http://localhost/api/tools', {
        method: 'POST',
        body: JSON.stringify({ profileHandle: 'dessi', tool: 'retrieve', input: { query } }),
      });
      const response = await POST({ request } as Parameters<typeof POST>[0]);
      const { result } = await response.json();
      expect(result.hits[0]).toMatchObject({
        id: 'brain-project-onesuite-programmatic',
        url: oneSuite,
        snippet: expect.stringContaining(phrase),
      });
      for (const hit of result.hits) {
        expect(hit.snippet).toMatch(/[.!?]$/);
        expect(hit.snippet).not.toMatch(
          /#|\*\*|Identity aliases|network-relationship|private-employer/
        );
        expect(hit.url).toMatch(/^https:\/\//);
      }
      expect(searchKnowledgeEntries(evidence.brain, query, 1)[0].id).toBe(
        'project-onesuite-programmatic'
      );
      expect(citeKnowledge(query, context).verdict).not.toBe('supported');
    }
  );
  it('answers role questions from the published profile and keeps unrelated topics separate', () => {
    const [role] = retrieveKnowledge('What roles is Dessi open to?', context);
    expect(retrieveKnowledge('Who is Dessi?', context)[0].snippet).toContain(
      'AI systems engineer in London'
    );
    expect(retrieveKnowledge('What did she build for YouTube?', context)[0].title).toContain(
      'YouTube'
    );
    expect(
      retrieveKnowledge('help with agent models', context, 100).some(
        (hit) => hit.id === 'brain-meta-how-to-query'
      )
    ).toBe(false);
    expect(role.url).toBe('https://dg-os.com/@dessi');
    expect(role.snippet).toContain('forward-deployed engineering roles in London');
    expect(retrieveKnowledge('What does Dessi do with zxyzzq?', context)).toHaveLength(0);
  });
  it('uses only available sources and keeps specialist queries on topic', () => {
    const blank = { ...context, brain: [], workbench: [], writing: [], network: [] };
    expect(retrieveKnowledge('What has Dessi built?', blank).some((h) => h.url === oneSuite)).toBe(
      false
    );
    expect(retrieveKnowledge('What has Dessi built?', context, 1)).toHaveLength(1);
    expect(retrieveKnowledge('Gateplane reliability', context)[0].title).toContain('Gateplane');
    expect(retrieveKnowledge('What is zxyzzq?', context)).toHaveLength(0);
    expect(retrieveKnowledge('What has Dessi built?', context).map((h) => h.title)).toEqual([
      'OneSuite Programmatic Case Study',
      'Agentic Commerce Learning Loop',
      'Learning Foundry',
    ]);
    expect(retrieveKnowledge('agent reliability', context).at(-1)?.snippet).toContain(
      'independent beta'
    );
  });
});
