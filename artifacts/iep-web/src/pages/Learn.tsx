import React, { useState } from 'react';
import { Link } from 'wouter';
import { useGetTopics, useGetStories, useGetQuizzes, useGetFlashcardDecks, useGetPodcasts } from '@workspace/api-client-react';
import { BookOpen, HelpCircle, Layers, Headphones, Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';

export default function Learn() {
  const [searchQuery, setSearchQuery] = useState('');
  
  const { data: topics, isLoading: isLoadingTopics } = useGetTopics();
  const { data: stories, isLoading: isLoadingStories } = useGetStories();
  const { data: quizzes, isLoading: isLoadingQuizzes } = useGetQuizzes();
  const { data: decks, isLoading: isLoadingDecks } = useGetFlashcardDecks();
  const { data: podcasts, isLoading: isLoadingPodcasts } = useGetPodcasts();

  const filterContent = (items: any[]) => {
    if (!items) return [];
    if (!searchQuery) return items;
    const lowerQ = searchQuery.toLowerCase();
    return items.filter(item => 
      item.title?.toLowerCase().includes(lowerQ) || 
      item.titleAr?.includes(searchQuery) ||
      item.topicTitle?.toLowerCase().includes(lowerQ)
    );
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Learning Hub</h1>
          <p className="text-muted-foreground mt-2">Explore the vast oceans of Islamic knowledge.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search topics, stories..." 
            className="pl-9 bg-card border-border"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Topics Grid */}
      {!searchQuery && (
        <section className="mb-12">
          <h2 className="text-xl font-bold mb-4">Topics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoadingTopics ? (
              Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
            ) : topics?.map((topic, i) => (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                key={topic.id}
                className="group relative overflow-hidden rounded-xl border border-border p-5 hover:shadow-md transition-all cursor-pointer bg-card"
                style={{ borderBottomWidth: '4px', borderBottomColor: topic.color }}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white" style={{ backgroundColor: topic.color }}>
                    <BookOpen className="w-5 h-5" /> {/* Ideally use dynamic icon from topic.icon */}
                  </div>
                  <span className="font-arabic text-lg text-muted-foreground group-hover:text-foreground transition-colors" dir="rtl">{topic.titleAr}</span>
                </div>
                <h3 className="font-bold text-lg">{topic.title}</h3>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{topic.contentCount} items</span>
                  {topic.masteryPercent !== undefined && topic.masteryPercent !== null && (
                    <span className="font-medium text-foreground">{topic.masteryPercent}% Mastery</span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Content Tabs */}
      <Tabs defaultValue="stories" className="w-full">
        <TabsList className="bg-card/50 backdrop-blur border border-border mb-6 flex-wrap h-auto p-1">
          <TabsTrigger value="stories" className="gap-2"><BookOpen className="w-4 h-4" /> Stories</TabsTrigger>
          <TabsTrigger value="quizzes" className="gap-2"><HelpCircle className="w-4 h-4" /> Quizzes</TabsTrigger>
          <TabsTrigger value="flashcards" className="gap-2"><Layers className="w-4 h-4" /> Flashcards</TabsTrigger>
          <TabsTrigger value="podcasts" className="gap-2"><Headphones className="w-4 h-4" /> Podcasts</TabsTrigger>
        </TabsList>

        <TabsContent value="stories" className="focus-visible:outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoadingStories ? (
               Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)
            ) : filterContent(stories || []).length > 0 ? (
               filterContent(stories || []).map(story => (
                 <Link key={story.id} href={`/learn/story/${story.id}`}>
                   <div className="glass-card rounded-xl p-5 hover:-translate-y-1 transition-transform cursor-pointer h-full flex flex-col group">
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-xs font-semibold px-2 py-1 rounded bg-secondary text-secondary-foreground">
                          {story.topicTitle}
                        </span>
                        <span className="text-xs font-medium text-muted-foreground bg-background px-2 py-1 rounded border border-border">
                          {story.readTimeMin} min read
                        </span>
                      </div>
                      <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">{story.title}</h3>
                      <p className="font-arabic text-sm text-muted-foreground mb-3 text-right" dir="rtl">{story.titleAr}</p>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{story.excerpt}</p>
                      <div className="flex justify-between items-center text-xs mt-auto pt-4 border-t border-border">
                        <span className="capitalize">{story.difficulty}</span>
                        <span className="font-bold text-primary">+{story.xpReward} XP</span>
                      </div>
                   </div>
                 </Link>
               ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-foreground">No stories found.</div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="quizzes" className="focus-visible:outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoadingQuizzes ? (
               Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)
            ) : filterContent(quizzes || []).length > 0 ? (
               filterContent(quizzes || []).map(quiz => (
                 <Link key={quiz.id} href={`/learn/quiz/${quiz.id}`}>
                   <div className="glass-card rounded-xl p-5 hover:-translate-y-1 transition-transform cursor-pointer h-full flex flex-col group">
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-xs font-semibold px-2 py-1 rounded bg-secondary text-secondary-foreground">
                          {quiz.topicTitle}
                        </span>
                        <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                          <HelpCircle className="w-3 h-3" /> {quiz.questionCount} Qs
                        </span>
                      </div>
                      <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">{quiz.title}</h3>
                      <p className="font-arabic text-sm text-muted-foreground mb-4 text-right" dir="rtl">{quiz.titleAr}</p>
                      <div className="flex justify-between items-center text-xs mt-auto pt-4 border-t border-border">
                        <span className="capitalize">{quiz.difficulty}</span>
                        <span className="font-bold text-primary">Up to {quiz.xpReward} XP</span>
                      </div>
                   </div>
                 </Link>
               ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-foreground">No quizzes found.</div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="flashcards" className="focus-visible:outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoadingDecks ? (
               Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
            ) : filterContent(decks || []).length > 0 ? (
               filterContent(decks || []).map(deck => (
                 <Link key={deck.id} href={`/learn/flashcards/${deck.id}`}>
                   <div className="glass-card rounded-xl p-5 hover:-translate-y-1 transition-transform cursor-pointer h-full flex flex-col group border-l-4 border-l-primary">
                      <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">{deck.title}</h3>
                      <p className="font-arabic text-sm text-muted-foreground mb-4" dir="rtl">{deck.titleAr}</p>
                      <div className="flex justify-between items-center text-sm mt-auto pt-4 border-t border-border">
                        <span className="text-muted-foreground">{deck.cardCount} cards total</span>
                        {deck.dueCount > 0 && (
                          <span className="font-bold text-destructive px-2 py-1 bg-destructive/10 rounded-full text-xs">
                            {deck.dueCount} due
                          </span>
                        )}
                      </div>
                   </div>
                 </Link>
               ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-foreground">No flashcards found.</div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="podcasts" className="focus-visible:outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoadingPodcasts ? (
               Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)
            ) : filterContent(podcasts || []).length > 0 ? (
               filterContent(podcasts || []).map(pod => (
                 <Link key={pod.id} href={`/learn/podcast/${pod.id}`}>
                   <div className="glass-card rounded-xl p-5 hover:-translate-y-1 transition-transform cursor-pointer h-full flex flex-col group">
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-xs font-semibold px-2 py-1 rounded bg-secondary text-secondary-foreground">
                          {pod.topicTitle}
                        </span>
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                          <Headphones className="w-4 h-4" />
                        </div>
                      </div>
                      <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">{pod.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 flex-1 mt-2">{pod.description}</p>
                      <div className="flex justify-between items-center text-xs mt-auto pt-4 border-t border-border">
                        <span className="font-medium text-muted-foreground">{pod.durationMin} mins</span>
                        <span className="font-bold text-primary">+{pod.xpReward} XP</span>
                      </div>
                   </div>
                 </Link>
               ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-foreground">No podcasts found.</div>
            )}
          </div>
        </TabsContent>

      </Tabs>

    </div>
  );
}
