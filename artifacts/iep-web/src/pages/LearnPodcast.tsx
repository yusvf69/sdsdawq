import React, { useState, useRef } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useGetPodcast, useCreateLearningSession } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronLeft, Play, Pause, SkipBack, SkipForward, Volume2, FileText, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function LearnPodcast() {
  const [, params] = useRoute('/learn/podcast/:id');
  const id = params?.id || '';
  const [, setLocation] = useLocation();
  
  const { data: podcast, isLoading } = useGetPodcast(id, {
    query: { enabled: !!id, queryKey: ['getPodcast', id] }
  });
  
  const sessionMutation = useCreateLearningSession();

  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  
  // Fake audio logic since we might not have a real URL
  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleComplete = () => {
    if (!podcast) return;
    
    sessionMutation.mutate(
      { 
        data: {
          contentType: 'podcast',
          contentId: podcast.id,
          durationMinutes: podcast.durationMin,
          xpEarned: podcast.xpReward || 15
        }
      },
      {
        onSuccess: () => {
          setIsCompleted(true);
          setIsPlaying(false);
          setProgress(100);
          toast.success(`Mashallah! Podcast completed. You earned ${podcast.xpReward} XP.`);
        }
      }
    );
  };

  // Simulate progress
  React.useEffect(() => {
    let interval: any;
    if (isPlaying && progress < 100) {
      interval = setInterval(() => {
        setProgress(prev => {
          const next = prev + 0.5;
          if (next >= 100) {
            setIsPlaying(false);
            return 100;
          }
          return next;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, progress]);

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto p-6 md:p-10 space-y-8">
        <Skeleton className="w-32 h-8" />
        <div className="aspect-square max-w-sm mx-auto rounded-3xl overflow-hidden">
          <Skeleton className="w-full h-full" />
        </div>
        <Skeleton className="h-6 w-3/4 mx-auto" />
        <Skeleton className="h-4 w-1/2 mx-auto" />
        <div className="space-y-4 pt-8">
          <Skeleton className="h-2 w-full" />
          <div className="flex justify-center gap-6">
            <Skeleton className="w-12 h-12 rounded-full" />
            <Skeleton className="w-16 h-16 rounded-full" />
            <Skeleton className="w-12 h-12 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!podcast) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center">
        <h2 className="text-xl font-bold mb-4">Podcast not found</h2>
        <Button onClick={() => setLocation('/learn')}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-3xl mx-auto p-6 md:p-10">
        <Button variant="ghost" className="mb-8 pl-0 text-muted-foreground hover:text-foreground" onClick={() => setLocation('/learn')}>
          <ChevronLeft className="w-4 h-4 mr-1" /> Back
        </Button>

        <div className="flex flex-col items-center">
          {/* Cover Art */}
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`w-64 h-64 md:w-80 md:h-80 rounded-3xl shadow-2xl mb-8 flex items-center justify-center bg-gradient-to-br from-primary to-sidebar-primary border border-border/10 ${isPlaying ? 'animate-[pulse_4s_ease-in-out_infinite]' : ''}`}
          >
            <div className="w-3/4 h-3/4 rounded-full border-4 border-white/20 flex items-center justify-center">
               <div className="w-2/3 h-2/3 rounded-full border-4 border-white/40 flex items-center justify-center">
                 <div className="w-1/2 h-1/2 rounded-full bg-white/20" />
               </div>
            </div>
          </motion.div>

          {/* Info */}
          <div className="text-center w-full mb-10">
            <div className="inline-block px-3 py-1 bg-secondary/50 text-secondary-foreground text-xs font-semibold rounded-full mb-4">
              Episode {podcast.episodeNumber} • {podcast.topicTitle}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">{podcast.title}</h1>
            {podcast.titleAr && (
              <h2 className="text-xl font-arabic text-muted-foreground mb-4" dir="rtl">{podcast.titleAr}</h2>
            )}
            <p className="text-sm text-muted-foreground max-w-lg mx-auto">{podcast.description}</p>
          </div>

          {/* Player Controls */}
          <div className="w-full max-w-md glass-card rounded-3xl p-6 md:p-8">
            <div className="mb-6">
              <Slider 
                value={[progress]} 
                max={100} 
                step={1} 
                onValueChange={(v) => setProgress(v[0])}
                className="cursor-pointer" 
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-2 font-mono">
                <span>{Math.floor((progress / 100) * podcast.durationMin)}:{(Math.floor((((progress / 100) * podcast.durationMin) % 1) * 60)).toString().padStart(2, '0')}</span>
                <span>{podcast.durationMin}:00</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-6 md:gap-8">
              <Button variant="ghost" size="icon" className="w-12 h-12 rounded-full hover:bg-muted" onClick={() => setProgress(Math.max(0, progress - 10))}>
                <SkipBack className="w-6 h-6" />
              </Button>
              
              <Button 
                size="icon" 
                className="w-16 h-16 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg"
                onClick={togglePlay}
              >
                {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
              </Button>

              <Button variant="ghost" size="icon" className="w-12 h-12 rounded-full hover:bg-muted" onClick={() => setProgress(Math.min(100, progress + 10))}>
                <SkipForward className="w-6 h-6" />
              </Button>
            </div>
            
            <div className="mt-8 flex justify-between items-center border-t border-border pt-6">
              <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setShowTranscript(!showTranscript)}>
                <FileText className="w-4 h-4 mr-2" /> Transcript
              </Button>
              
              <Button 
                size="sm" 
                variant={isCompleted ? "default" : "outline"}
                className={isCompleted ? "bg-green-600 hover:bg-green-700 text-white border-transparent" : ""}
                onClick={handleComplete}
                disabled={isCompleted || sessionMutation.isPending}
              >
                {isCompleted ? <><CheckCircle className="w-4 h-4 mr-2" /> Finished</> : "Mark Done"}
              </Button>
            </div>
          </div>

          {/* Transcript Panel */}
          <AnimatePresence>
            {showTranscript && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="w-full max-w-2xl mt-8 overflow-hidden"
              >
                <div className="bg-card border border-border rounded-2xl p-6">
                  <h3 className="font-bold mb-4">Transcript</h3>
                  <div className="prose prose-sm dark:prose-invert text-muted-foreground">
                    {podcast.transcript ? (
                      <p>{podcast.transcript}</p>
                    ) : (
                      <p className="italic">Transcript is not available for this episode.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
