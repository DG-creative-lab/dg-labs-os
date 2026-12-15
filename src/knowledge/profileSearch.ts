import type { KnowledgeEntry } from './schema';

type Topic = keyof NonNullable<KnowledgeEntry['highlights']>;
export const searchWords = (text: string) =>
  new Set(text.toLowerCase().match(/[\p{L}\p{N}]+(?:\+\+|#)?/gu) ?? []);
const words = searchWords;
const questionWords = words(
  'a an and as at about are be been being can did do does for from give has have her how i in into is me my of on s she show tell the to what where which who was were with you your personally actually example examples please explain describe make makes made handle handles'
);
const generalTerms = words(
  'agent agents ai architecture best building contributions contribution contribute demonstrates demonstrate engineer engineering experience kind media system systems technical work worked project team london'
);

// Keep specific subjects (such as YouTube, AWS or Gateplane) ahead of broad
// hiring language. Multiple signals use the more specific topic first.
const topics: Array<[Topic, Set<string>]> = [
  ['reliability', words('reliability reliable evaluation evaluate failures failure testing tests')],
  ['publicis', words('publicis onesuite')],
  ['identity', words('role background profile')],
  ['production', words('production enterprise deploy deployed')],
  ['fit', words('fit suited strengths strength problems problem solve solving skills skill help')],
  [
    'portfolio',
    words('build built builds projects portfolio shipped ship deliver delivered strongest'),
  ],
];

const hiringWords = new Set([
  ...topics.flatMap(([, terms]) => [...terms]),
  ...words('open opportunities looking available seeking availability jobs job roles'),
]);
function queryTerms(query: string, name: string) {
  const identity = words(name);
  const terms = [...words(query)].filter((word) => word.length > 1 && !questionWords.has(word));
  const subject = terms.filter((word) => !identity.has(word));
  const specific = subject.filter((word) => !generalTerms.has(word) && !hiringWords.has(word));
  return { terms, subject, specific };
}

export function subjectTerms(query: string, name: string) {
  const { terms, subject } = queryTerms(query, name);
  // Unfamiliar wording must not erase the skills, project or production subject.
  return subject.length ? subject : terms;
}

// These describe the question's action, rather than its technology or project.
// They still participate in ranking through subjectTerms.
const actionTerms = words(
  'do does did done doing use uses used using bring brings brought improve improves improved improving control controls controlled controlling'
);

export function subjectRequirements(query: string, name: string) {
  return queryTerms(query, name).specific.filter((term) => !actionTerms.has(term));
}

function hiringTopic(query: string, name: string): Topic | undefined {
  const { terms, subject, specific } = queryTerms(query, name);
  if (!terms.length || specific.length) return;
  if (!subject.length) return 'identity';
  if (/\b(?:open\s+to|looking\s+for|seeking|available(?:\s+for)?|availability)\b/i.test(query))
    return 'availability';
  const match = topics.find(([, keywords]) => subject.some((term) => keywords.has(term)));
  if (match) return match[0];
  if (
    subject.some((term) =>
      ['agents', 'agent', 'projects', 'project', 'work', 'experience'].includes(term)
    )
  )
    return 'portfolio';
}

export function profileHighlights(entries: readonly KnowledgeEntry[], query: string) {
  const identity = entries.find((entry) => entry.id === 'identity-profile');
  const topic = hiringTopic(query, identity?.title ?? '');
  if (!topic) return [];
  // Lead with production work when a question also has experimental examples.
  return entries
    .flatMap((entry) => {
      const text = entry.highlights?.[topic];
      return text && entry.sources.length ? [{ entry, text }] : [];
    })
    .sort(
      (a, b) =>
        Number(Boolean(b.entry.highlights?.production)) -
        Number(Boolean(a.entry.highlights?.production))
    );
}
