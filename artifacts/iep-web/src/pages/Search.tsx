import React, { useState } from 'react';
import { useSearch, SearchType } from '@workspace/api-client-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search as SearchIcon, BookOpen, HelpCircle, Layers, Headphones, Loader2 } from 'lucide-react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';

export default function Search() {
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [type, setType] = useState<SearchType>('all');
  
  const { data: results, isLoading } = useSearch({ query: { q: activeQuery, type: type === 'all' ? undefined : type } as any });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setActiveQuery(query);
    }
  };

  const renderIcon = (itemType: string) => {
    switch(itemType) {
      case 'story': return <BookOpen className="w-5 h-5 text-blue-500" />;
      case 'quiz': return <HelpCircle className="w-5 h-5 text-green-500" />;
      case 'flashcard_deck': return <Layers className="w-5 h-5 text-amber-500" />;
      case 'podcast': return <Headphones className="w-5 h-5 text-purple-500" />;
      default: return <BookOpen className="w-5 h-5 text-primary" />;
    }
  };

  const getUrl = (item: any) => {
    switch(item.type) {
      case 'story': return `/learn/story/${item.id}`;
      case 'quiz': return `/learn/quiz/${item.id}`;
      case 'flashcard_deck': return `/learn/flashcards/${item.id}`;
      case 'podcast': return `/learn/podcast/${item.id}`;
      default: return `/learn`;
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="text-4xl font-bold text-foreground mb-4">What do you want to learn?</h1>
        
        <form onSubmit={handleSearch} className="relative mt-8 group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <SearchIcon className="h-6 w-6 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <Input 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-16 w-full pl-12 pr-32 rounded-full text-lg shadow-sm border-2 border-border/50 bg-card focus-visible:ring-0 focus-visible:border-primary transition-all"
            placeholder="Search stories, topics, quizzes..."
          />
          <div className="absolute inset-y-0 right-2 flex items-center">
            <Button type="submit" size="sm" className="h-12 px-6 rounded-full font-bold">
              Search
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap justify-center gap-2 mt-6">
          {(['all', 'stories', 'quizzes', 'flashcards', 'podcasts'] as SearchType[]).map(t => (
            <Button 
              key={t}
              variant={type === t ? 'default' : 'outline'}
              size="sm"
              className="rounded-full"
              onClick={() => setType(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : activeQuery && results?.items ? (
          <div>
            <p className="text-sm text-muted-foreground mb-6">Found {results.total} results for "{activeQuery}"</p>
            <div className="grid grid-cols-1 gap-4">
              {results.items.length > 0 ? results.items.map((item, i) => (
                <motion.div 
                  key={`${item.type}-${item.id}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link href={getUrl(item)}>
                    <div className="glass-card rounded-2xl p-5 flex gap-5 hover:bg-muted/50 transition-colors cursor-pointer group">
                      <div className="w-12 h-12 rounded-xl bg-background border border-border flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        {renderIcon(item.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="font-bold text-lg truncate group-hover:text-primary transition-colors">{item.title}</h3>
                          {item.titleAr && <span className="font-arabic text-muted-foreground shrink-0" dir="rtl">{item.titleAr}</span>}
                        </div>
                        <div className="flex items-center gap-2 mt-1 mb-2">
                          <span className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground bg-background px-2 py-0.5 rounded border border-border">{item.type.replace('_', ' ')}</span>
                          <span className="text-xs font-medium text-muted-foreground">{item.topicTitle}</span>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">{item.excerpt}</p>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              )) : (
                <div className="text-center p-12 bg-card rounded-2xl border border-dashed border-border text-muted-foreground">
                  No results found. Try a different search term.
                </div>
              )}
            </div>
          </div>
        ) : !activeQuery ? (
          <div className="text-center p-12 text-muted-foreground">
            Type something above to start searching.
          </div>
        ) : null}
      </div>
    </div>
  );
}
