import React from 'react';
import { useGetLearningProgress, useGetMastery, useGetStreak } from '@workspace/api-client-react';
import { Trophy, BookOpen, Brain, Flame, Target, CalendarDays, History } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';
import { format, subDays, isSameDay, parseISO } from 'date-fns';

export default function ProgressPage() {
  const { data: progress, isLoading: isProgressLoading } = useGetLearningProgress();
  const { data: mastery, isLoading: isMasteryLoading } = useGetMastery();
  const { data: streak, isLoading: isStreakLoading } = useGetStreak();

  // Generate 28-day grid for streak
  const today = new Date();
  const calendarDays = Array.from({ length: 28 }).map((_, i) => {
    const d = subDays(today, 27 - i);
    const active = streak?.streakCalendar?.some(sc => isSameDay(parseISO(sc.date), d) && sc.active);
    return { date: d, active };
  });

  if (isProgressLoading || isMasteryLoading) {
    return (
      <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
        <Skeleton className="h-12 w-64 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 w-full rounded-2xl mt-8" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Your Progress</h1>
        <p className="text-muted-foreground mt-2">Track your journey of knowledge.</p>
      </div>

      {/* Level Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-3xl p-8 relative overflow-hidden"
      >
        <div className="absolute right-0 top-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center md:items-start justify-between">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-sidebar-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 shrink-0">
              <Trophy className="w-10 h-10" />
            </div>
            <div>
              <div className="text-sm font-bold text-primary uppercase tracking-widest mb-1">Level {progress?.level || 1}</div>
              <h2 className="text-3xl font-bold text-foreground mb-1">{progress?.levelTitle || 'Seeker'}</h2>
              {progress?.levelTitleAr && (
                <p className="font-arabic text-xl text-muted-foreground" dir="rtl">{progress.levelTitleAr}</p>
              )}
            </div>
          </div>
          
          <div className="w-full md:w-1/2 flex flex-col justify-center">
            <div className="flex justify-between text-sm font-semibold mb-2">
              <span>{progress?.totalXp || 0} XP</span>
              <span className="text-muted-foreground">Next: {progress?.xpToNextLevel} XP</span>
            </div>
            <Progress value={((progress?.totalXp || 0) / ((progress?.totalXp || 0) + (progress?.xpToNextLevel || 1))) * 100} className="h-3 mb-2" />
            <p className="text-xs text-right text-muted-foreground">Keep learning to reach the next rank!</p>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: History, label: "Minutes Learned", value: progress?.minutesLearned || 0, color: "text-blue-500", bg: "bg-blue-500/10" },
          { icon: BookOpen, label: "Stories Read", value: progress?.storiesRead || 0, color: "text-amber-500", bg: "bg-amber-500/10" },
          { icon: Target, label: "Quizzes Done", value: progress?.quizzesCompleted || 0, color: "text-green-500", bg: "bg-green-500/10" },
          { icon: Brain, label: "Cards Reviewed", value: progress?.flashcardsReviewed || 0, color: "text-purple-500", bg: "bg-purple-500/10" }
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card border border-border rounded-2xl p-5 flex flex-col items-center text-center justify-center"
          >
            <div className={`w-12 h-12 rounded-full ${stat.bg} ${stat.color} flex items-center justify-center mb-3`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div className="text-2xl font-bold mb-1">{stat.value}</div>
            <div className="text-xs text-muted-foreground font-medium">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Streak Calendar */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-primary" /> Learning Streak
            </h3>
            <div className="flex items-center gap-2 bg-orange-500/10 px-3 py-1.5 rounded-full">
              <Flame className="w-4 h-4 text-orange-500" />
              <span className="font-bold text-orange-600 text-sm">{streak?.currentStreak || 0} Days</span>
            </div>
          </div>
          
          <div className="grid grid-cols-7 gap-2">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
              <div key={`head-${i}`} className="text-center text-xs font-bold text-muted-foreground pb-2">{day}</div>
            ))}
            {/* Pad start of grid based on first day of our 28-day window */}
            {Array.from({ length: calendarDays[0].date.getDay() }).map((_, i) => (
              <div key={`pad-${i}`} className="aspect-square rounded-md opacity-0" />
            ))}
            
            {calendarDays.map((day, i) => (
              <div 
                key={i} 
                className={`aspect-square rounded-md border flex items-center justify-center text-xs font-medium transition-colors ${
                  day.active 
                    ? 'bg-orange-500 border-orange-600 text-white shadow-sm' 
                    : isSameDay(day.date, today)
                      ? 'bg-card border-primary/50 text-foreground'
                      : 'bg-card border-border/50 text-muted-foreground'
                }`}
                title={format(day.date, 'MMM d, yyyy')}
              >
                {format(day.date, 'd')}
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-between text-sm">
            <span className="text-muted-foreground">Longest Streak</span>
            <span className="font-bold">{streak?.longestStreak || 0} Days</span>
          </div>
        </div>

        {/* Topic Mastery breakdown */}
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" /> Topic Mastery
          </h3>
          <div className="space-y-6 overflow-y-auto pr-2 max-h-[300px]">
            {mastery && mastery.length > 0 ? (
              mastery.map(topic => (
                <div key={topic.topicId} className="space-y-2">
                  <div className="flex justify-between items-end">
                    <div>
                      <div className="font-medium">{topic.topicTitle}</div>
                      <div className="text-xs font-arabic text-muted-foreground" dir="rtl">{topic.topicTitleAr}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-sm">{topic.masteryPercent}%</div>
                      <div className="text-xs text-muted-foreground">{topic.factsLearned} facts</div>
                    </div>
                  </div>
                  <Progress 
                    value={topic.masteryPercent} 
                    className="h-2" 
                    style={{ '--progress-background': topic.color || 'hsl(var(--primary))' } as React.CSSProperties} 
                  />
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">Complete quizzes and flashcards to build your mastery.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
