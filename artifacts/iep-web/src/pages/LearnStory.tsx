import React, { useState } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useGetStory, useCreateLearningSession } from '@workspace/api-client-react';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronLeft, CheckCircle, Clock, Award, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { motion, useScroll, useSpring } from 'framer-motion';

export default function LearnStory() {
  const [, params] = useRoute('/learn/story/:id');
  const id = params?.id || '';
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  
  const { data: story, isLoading } = useGetStory(id, {
    query: { enabled: !!id, queryKey: ['getStory', id] }
  });

  const sessionMutation = useCreateLearningSession();
  const [isCompleted, setIsCompleted] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const handleComplete = () => {
    if (!story) return;
    
    sessionMutation.mutate(
      { 
        data: {
          contentType: 'story',
          contentId: story.id,
          durationMinutes: story.readTimeMin,
          xpEarned: story.xpReward || 10
        }
      },
      {
        onSuccess: () => {
          setIsCompleted(true);
          toast.success(`Mashallah! You completed the story and earned ${story.xpReward} XP.`);
          setTimeout(() => setLocation('/learn'), 2000);
        },
        onError: () => {
          toast.error("Failed to mark as complete.");
        }
      }
    );
  };

  const showArabic = user?.language === 'ar' || story?.contentAr;

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto p-6 md:p-10 space-y-6">
        <Skeleton className="w-24 h-6 mb-8" />
        <Skeleton className="w-full h-12" />
        <Skeleton className="w-3/4 h-12" />
        <div className="flex gap-4 my-8">
          <Skeleton className="w-20 h-8" />
          <Skeleton className="w-20 h-8" />
        </div>
        <div className="space-y-4">
          <Skeleton className="w-full h-4" />
          <Skeleton className="w-full h-4" />
          <Skeleton className="w-5/6 h-4" />
          <Skeleton className="w-full h-4" />
        </div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <h2 className="text-xl font-bold mb-4">Story not found</h2>
        <Button onClick={() => setLocation('/learn')}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-background">
      {/* Reading Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-primary z-50 origin-left"
        style={{ scaleX }}
      />
      
      <div className="max-w-3xl mx-auto px-6 py-12 md:py-16">
        <Button variant="ghost" className="mb-8 pl-0 text-muted-foreground hover:text-foreground" onClick={() => setLocation('/learn')}>
          <ChevronLeft className="w-4 h-4 mr-1" /> Back to Library
        </Button>
        
        <header className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-xs font-semibold px-3 py-1 bg-secondary text-secondary-foreground rounded-full">
              {story.topicTitle}
            </span>
            <span className="text-xs font-semibold px-3 py-1 bg-accent/20 text-accent-foreground rounded-full capitalize">
              {story.difficulty}
            </span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 leading-tight">
            {story.title}
          </h1>
          <h2 className="text-3xl text-right font-arabic text-muted-foreground mb-8" dir="rtl">
            {story.titleAr}
          </h2>
          
          <div className="flex items-center gap-6 text-sm font-medium text-muted-foreground border-y border-border py-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" /> {story.readTimeMin} min read
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-primary" /> {story.xpReward} XP
            </div>
          </div>
        </header>

        <article className="prose prose-lg dark:prose-invert prose-headings:font-bold prose-a:text-primary max-w-none mb-16">
          {showArabic && story.contentAr && (
            <div className="font-arabic text-2xl leading-loose text-right mb-12" dir="rtl">
              {story.contentAr.split('\n').map((paragraph, i) => (
                <p key={`ar-${i}`} className="mb-6">{paragraph}</p>
              ))}
            </div>
          )}
          
          <div className="text-lg leading-relaxed text-foreground/90">
            {story.content.split('\n').map((paragraph, i) => (
              <p key={`en-${i}`} className="mb-6">{paragraph}</p>
            ))}
          </div>
        </article>

        <div className="border-t border-border pt-10 pb-20 flex flex-col items-center">
          <Button 
            size="lg" 
            className={`h-14 px-8 text-lg ${isCompleted ? 'bg-green-600 hover:bg-green-700' : ''}`}
            onClick={handleComplete}
            disabled={isCompleted || sessionMutation.isPending}
            data-testid="btn-complete-story"
          >
            {isCompleted ? (
              <><CheckCircle className="w-5 h-5 mr-2" /> Completed</>
            ) : sessionMutation.isPending ? (
              'Marking as complete...'
            ) : (
              <><BookOpen className="w-5 h-5 mr-2" /> Mark as Complete</>
            )}
          </Button>
          {!isCompleted && (
            <p className="text-sm text-muted-foreground mt-4">Earn {story.xpReward} XP for completing this story.</p>
          )}
        </div>
      </div>
    </div>
  );
}
