import React from 'react';
import { useAuth } from '@/lib/auth';
import { 
  useGetDashboardSummary, 
  useGetDailyGoal, 
  useGetContinueLearning,
  useGetMastery,
  useGetRecentActivity,
  useGetRecommendations
} from '@workspace/api-client-react';
import { Flame, PlayCircle, Star, Target, CheckCircle2, Award, Clock } from 'lucide-react';
import { Link } from 'wouter';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { user } = useAuth();
  
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: dailyGoal, isLoading: isLoadingGoal } = useGetDailyGoal();
  const { data: continueLearning, isLoading: isLoadingContinue } = useGetContinueLearning();
  const { data: mastery, isLoading: isLoadingMastery } = useGetMastery();
  const { data: activity, isLoading: isLoadingActivity } = useGetRecentActivity();
  const { data: recommendations, isLoading: isLoadingRecs } = useGetRecommendations();

  const greeting = user?.name ? `Assalamu Alaikum, ${user.name.split(' ')[0]}` : "Assalamu Alaikum";

  const renderContentIcon = (type: string) => {
    switch(type) {
      case 'story': return <BookOpen className="w-4 h-4" />;
      case 'quiz': return <HelpCircle className="w-4 h-4" />;
      case 'flashcard_deck': return <Layers className="w-4 h-4" />;
      case 'podcast': return <Headphones className="w-4 h-4" />;
      default: return <PlayCircle className="w-4 h-4" />;
    }
  };

  const getUrlForContent = (type: string, id: string) => {
    switch(type) {
      case 'story': return `/learn/story/${id}`;
      case 'quiz': return `/learn/quiz/${id}`;
      case 'flashcard_deck': return `/learn/flashcards/${id}`;
      case 'podcast': return `/learn/podcast/${id}`;
      default: return `/learn`;
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      
      {/* Header & Main Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Welcome Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 glass-card rounded-2xl p-8 relative overflow-hidden"
        >
          <div className="absolute right-0 top-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
          
          <h1 className="text-3xl font-bold text-foreground mb-2 relative z-10">{greeting}</h1>
          <p className="text-muted-foreground mb-6 relative z-10">Continue your journey of knowledge today.</p>
          
          {isLoadingSummary ? (
            <div className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : (
            <div className="bg-background/60 backdrop-blur rounded-xl p-4 border border-border/50 relative z-10">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Level {summary?.level}</div>
                  <div className="font-bold text-lg text-primary flex items-center gap-2">
                    {summary?.levelTitle} 
                    <span dir="rtl" className="font-arabic text-primary/80 font-normal">{summary?.levelTitleAr}</span>
                  </div>
                </div>
                <div className="text-sm font-semibold">{summary?.xp} XP</div>
              </div>
              <Progress value={((summary?.xp || 0) / ((summary?.xp || 0) + (summary?.xpToNextLevel || 1))) * 100} className="h-3" />
              <div className="text-xs text-muted-foreground text-right mt-2">{summary?.xpToNextLevel} XP to next level</div>
            </div>
          )}
        </motion.div>

        {/* Daily Goal & Streak */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-2xl p-6 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold flex items-center gap-2"><Target className="w-5 h-5 text-primary" /> Daily Goal</h3>
            {isLoadingSummary ? <Skeleton className="w-16 h-8 rounded-full" /> : (
              <div className="flex items-center gap-1.5 px-3 py-1 bg-orange-500/10 text-orange-600 rounded-full font-bold text-sm">
                <Flame className={`w-4 h-4 ${summary?.streakDays ? 'fill-orange-500 animate-pulse' : ''}`} />
                {summary?.streakDays} Day{summary?.streakDays !== 1 ? 's' : ''}
              </div>
            )}
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center">
            {isLoadingGoal ? (
              <Skeleton className="w-32 h-32 rounded-full" />
            ) : (
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" className="text-muted opacity-20" strokeWidth="10" />
                  <circle 
                    cx="50" cy="50" r="45" fill="none" stroke="currentColor" className="text-primary transition-all duration-1000 ease-out" strokeWidth="10" 
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={`${2 * Math.PI * 45 * (1 - (Math.min(dailyGoal?.progressPercent || 0, 100) / 100))}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center text-center">
                  <span className="text-3xl font-bold">{dailyGoal?.completedMinutes}</span>
                  <span className="text-xs text-muted-foreground">/ {dailyGoal?.goalMinutes} min</span>
                </div>
              </div>
            )}
            
            <p className="text-sm font-medium mt-4 text-center">
              {dailyGoal?.isGoalMet ? (
                <span className="text-primary flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Goal Achieved!</span>
              ) : (
                <span className="text-muted-foreground">{dailyGoal?.goalMinutes ? (dailyGoal.goalMinutes - dailyGoal.completedMinutes) : 0} mins remaining</span>
              )}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Continue Learning */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><PlayCircle className="w-5 h-5 text-primary" /> Continue Learning</h2>
        
        {isLoadingContinue ? (
          <div className="flex gap-4 overflow-hidden">
            {[1, 2, 3].map(i => <Skeleton key={i} className="min-w-[280px] h-32 rounded-xl" />)}
          </div>
        ) : continueLearning && continueLearning.length > 0 ? (
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar">
            {continueLearning.map((item, i) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * i }}
                className="min-w-[280px] md:min-w-[320px] bg-card border border-border hover:border-primary/50 transition-colors rounded-xl p-5 snap-start group cursor-pointer relative overflow-hidden"
              >
                <Link href={getUrlForContent(item.type, item.id)}>
                  <div className="absolute inset-0 z-0"></div>
                </Link>
                <div className="relative z-10 flex flex-col h-full justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-semibold px-2 py-1 rounded-md" style={{ backgroundColor: `${item.topicColor}20`, color: item.topicColor }}>
                        {item.topicTitle}
                      </span>
                      {renderContentIcon(item.type)}
                    </div>
                    <h3 className="font-bold text-base line-clamp-1">{item.title}</h3>
                    <p dir="rtl" className="font-arabic text-sm text-muted-foreground line-clamp-1 mt-1">{item.titleAr}</p>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{item.progress}%</span>
                    </div>
                    <Progress value={item.progress} className="h-1.5" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-card border border-border border-dashed rounded-xl p-8 text-center text-muted-foreground">
            No active lessons. Start learning from the recommendations below!
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Activity */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2"><TrendingUp className="w-5 h-5 text-primary" /> Weekly Activity</h2>
          <div className="glass-card rounded-xl p-6 h-[300px]">
            {isLoadingSummary ? (
              <div className="w-full h-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary/50" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary?.weeklyXpData || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                    contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }}
                  />
                  <Bar dataKey="xp" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Topic Mastery */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2"><Award className="w-5 h-5 text-primary" /> Mastery</h2>
          <div className="glass-card rounded-xl p-6 space-y-5">
            {isLoadingMastery ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between"><Skeleton className="w-20 h-4" /><Skeleton className="w-8 h-4" /></div>
                  <Skeleton className="w-full h-2" />
                </div>
              ))
            ) : mastery && mastery.length > 0 ? (
              mastery.slice(0, 4).map(topic => (
                <div key={topic.topicId} className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium">{topic.topicTitle}</span>
                    <span className="text-muted-foreground">{topic.masteryPercent}%</span>
                  </div>
                  <Progress value={topic.masteryPercent} className="h-2" style={{ 
                    '--progress-background': topic.color || 'hsl(var(--primary))' 
                  } as React.CSSProperties} />
                </div>
              ))
            ) : (
              <p className="text-center text-sm text-muted-foreground py-4">Complete topics to see mastery.</p>
            )}
            
            <Button variant="outline" className="w-full mt-2" asChild>
              <Link href="/progress">View Full Progress</Link>
            </Button>
          </div>
        </div>
      </div>

    </div>
  );
}

// Icons needed but not imported at top
import { BookOpen, HelpCircle, Layers, Headphones, TrendingUp as TrendingUpIcon } from 'lucide-react';
