'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export type DemoStationQuestion = {
  id: string;
  time: string;
  question: string;
  quickAnswer: string;
  searchText: string;
  keywords: string[];
};

export type DemoStationQuestionGroup = {
  title: string;
  description: string;
  questions: DemoStationQuestion[];
};

export function DemoStationNavigator({ groups }: { groups: DemoStationQuestionGroup[] }) {
  const [search, setSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState('All topics');
  const groupNames = ['All topics', ...groups.map((group) => group.title)];
  const matches = useMemo(() => {
    const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return groups.map((group) => ({
      ...group,
      questions: group.questions.filter((item) => {
        const inGroup = activeGroup === 'All topics' || activeGroup === group.title;
        const haystack = [group.title, group.description, item.question, item.quickAnswer, item.searchText, ...item.keywords].join(' ').toLowerCase();
        return inGroup && terms.every((term) => haystack.includes(term));
      }),
    })).filter((group) => group.questions.length > 0);
  }, [activeGroup, groups, search]);
  const count = matches.reduce((total, group) => total + group.questions.length, 0);

  return (
    <div className="space-y-4">
      <label className="relative block">
        <span className="sr-only">Search questions, answers, files, tools, and concepts</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search the questions and examples: invoice, memory, missing owner, PDF…" className="pl-9 pr-10" />
        {search && <Button type="button" size="icon" variant="ghost" aria-label="Clear search" onClick={() => setSearch('')} className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2"><X className="h-4 w-4" /></Button>}
      </label>
      <div className="flex flex-wrap gap-2" aria-label="Filter by category">
        {groupNames.map((name) => <Button key={name} type="button" size="sm" variant={activeGroup === name ? 'default' : 'outline'} onClick={() => setActiveGroup(name)}>{name}</Button>)}
      </div>
      <p aria-live="polite" className="text-xs text-muted-foreground">{count} {count === 1 ? 'result' : 'results'} · Search covers questions, quick answers, concepts, files, tools, and indexed example text. Results jump directly to the expanded example. The structured entries have stable IDs and category metadata for future semantic/vector search; current matching is instant local text search.</p>
      {matches.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {matches.map((group) => <section key={group.title} className="min-w-0 rounded-lg border p-3">
          <div className="mb-2"><h3 className="font-semibold">{group.title}</h3><p className="text-xs text-muted-foreground">{group.description}</p></div>
          <ul className="space-y-2">
            {group.questions.map((item) => <li key={item.id}>
              <a href={`#${item.id}`} className="block rounded-md border p-3 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="block text-xs font-semibold text-primary">{item.time}</span>
                <span className="mt-1 block text-sm font-medium">{item.question}</span>
                <span className="mt-2 block text-xs leading-relaxed text-muted-foreground">{item.quickAnswer}</span>
                <span className="mt-1 inline-flex items-center text-xs text-muted-foreground">Jump to example <ArrowRight className="ml-1 h-3 w-3" /></span>
              </a>
            </li>)}
          </ul>
        </section>)}
      </div> : <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No topics match “{search}”. Try “memory”, “PDF”, “context”, or “audit”.</div>}
    </div>
  );
}
