import React, { useState } from 'react';
import { useGetGamificationProfile, useGetAchievements, useGetLeaderboard } from '@workspace/api-client-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trophy, Star, Shield, Medal, Award, Flame, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from 'react-day-picker';

export default function Achievements() {
  const { data: profile, isLoading: isProfileLoading } = useGetGamificationProfile();
  const { data: achievements, isLoading: isAchievementsLoading } = useGetAchievements();
  
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'all_time'>('weekly');
  const { data: leaderboard, isLoading: isLeaderboardLoading } = useGetLeaderboard({ query: { period } as any }); // Assuming params might be wrong typed in schema, fallback to any if needed, actually params are an object

  const renderIcon = (iconName: string, earned: boolean) => {
    const icons: Record<string, any> = { Trophy, Star, Shield, Medal, Award, Flame };
    const Icon = icons[iconName] || Trophy;
    return <Icon className={`w-8 h-8 ${earned ? 'text-amber-500 drop-shadow-md' : 'text-muted-foreground/40'}`} />;
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row gap-6 items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Achievements</h1>
          <p className="text-muted-foreground mt-2">Earn rewards as you grow in knowledge.</p>
        </div>
        
        {/* Mini profile summary */}
        {!isProfileLoading && profile && (
          <div className="flex items-center gap-4 bg-card border border-border rounded-full py-2 px-6 shadow-sm">
            <div className="flex flex-col items-end border-r border-border pr-4">
              <span className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Rank</span>
              <span className="font-bold text-lg text-primary">#{profile.rank}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">Total Score</span>
              <span className="font-bold text-lg text-amber-500">{profile.xp} XP</span>
            </div>
          </div>
        )}
      </div>

      <Tabs defaultValue="badges" className="w-full">
        <TabsList className="bg-card/50 backdrop-blur border border-border mb-6 w-full max-w-md mx-auto grid grid-cols-2 p-1">
          <TabsTrigger value="badges" className="font-semibold">My Badges</TabsTrigger>
          <TabsTrigger value="leaderboard" className="font-semibold">Leaderboard</TabsTrigger>
        </TabsList>

        <TabsContent value="badges" className="focus-visible:outline-none">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {!isAchievementsLoading && achievements?.map((achievement, i) => (
              <motion.div 
                key={achievement.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`relative overflow-hidden rounded-2xl p-6 border ${achievement.isEarned ? 'bg-card border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.1)]' : 'bg-card/50 border-border/50 grayscale-[0.5]'}`}
              >
                {/* Glow effect for earned */}
                {achievement.isEarned && (
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
                )}
                
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${achievement.isEarned ? 'bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900/40 dark:to-amber-800/40 border border-amber-300/50' : 'bg-muted border border-border/50'}`}>
                    {achievement.isEarned ? renderIcon(achievement.icon, true) : <Lock className="w-8 h-8 text-muted-foreground/30" />}
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${achievement.isEarned ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-500' : 'bg-muted text-muted-foreground'}`}>
                      +{achievement.xpReward} XP
                    </span>
                  </div>
                </div>
                
                <h3 className={`font-bold text-lg mb-1 ${achievement.isEarned ? 'text-foreground' : 'text-muted-foreground'}`}>{achievement.title}</h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{achievement.description}</p>
                
                {!achievement.isEarned && achievement.progressTarget && achievement.progress !== undefined && (
                  <div className="mt-auto">
                    <div className="flex justify-between text-xs mb-1 text-muted-foreground">
                      <span>Progress</span>
                      <span>{achievement.progress} / {achievement.progressTarget}</span>
                    </div>
                    <Progress value={(achievement.progress / achievement.progressTarget) * 100} className="h-1.5 bg-muted" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="leaderboard" className="focus-visible:outline-none max-w-3xl mx-auto">
          <div className="glass-card rounded-2xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-border bg-card/50 flex justify-center gap-2">
              {(['weekly', 'monthly', 'all_time'] as const).map(p => (
                <Button 
                  key={p} 
                  variant={period === p ? 'default' : 'ghost'} 
                  size="sm" 
                  onClick={() => setPeriod(p)}
                  className={period === p ? '' : 'text-muted-foreground'}
                >
                  {p.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </Button>
              ))}
            </div>
            
            <div className="p-0">
              {isLeaderboardLoading ? (
                <div className="p-8 text-center text-muted-foreground">Loading ranks...</div>
              ) : leaderboard && leaderboard.length > 0 ? (
                <div className="divide-y divide-border/50">
                  {leaderboard.map((entry, index) => (
                    <motion.div 
                      key={entry.userId}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`flex items-center p-4 transition-colors ${entry.isCurrentUser ? 'bg-primary/5 hover:bg-primary/10' : 'hover:bg-muted/50'}`}
                    >
                      <div className="w-10 text-center font-bold text-lg shrink-0">
                        {entry.rank === 1 ? <Trophy className="w-6 h-6 mx-auto text-yellow-500 fill-yellow-500" /> :
                         entry.rank === 2 ? <Trophy className="w-6 h-6 mx-auto text-slate-300 fill-slate-300" /> :
                         entry.rank === 3 ? <Trophy className="w-6 h-6 mx-auto text-amber-700 fill-amber-700" /> :
                         <span className="text-muted-foreground">#{entry.rank}</span>}
                      </div>
                      
                      <Avatar className="w-10 h-10 border border-border mx-4 shrink-0">
                        <AvatarImage src={entry.avatarUrl || ''} />
                        <AvatarFallback className="bg-primary/10 text-primary font-bold">{entry.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-foreground truncate flex items-center gap-2">
                          {entry.name} {entry.isCurrentUser && <span className="text-[10px] px-2 py-0.5 bg-primary/20 text-primary rounded-full uppercase tracking-wider">You</span>}
                        </div>
                        <div className="text-xs text-muted-foreground">Level {entry.level}</div>
                      </div>
                      
                      <div className="text-right shrink-0">
                        <div className="font-bold text-primary">{entry.xp.toLocaleString()}</div>
                        <div className="text-[10px] text-muted-foreground uppercase">XP</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center text-muted-foreground">No data available for this period.</div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
