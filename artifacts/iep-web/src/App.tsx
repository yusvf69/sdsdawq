import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter, Redirect } from 'wouter';
import { AuthProvider } from '@/lib/auth';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Layout } from '@/components/Layout';
import { ThemeProvider } from 'next-themes';

// Pages
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';
import Dashboard from '@/pages/Dashboard';
import Learn from '@/pages/Learn';
import LearnStory from '@/pages/LearnStory';
import LearnQuiz from '@/pages/LearnQuiz';
import LearnFlashcards from '@/pages/LearnFlashcards';
import LearnPodcast from '@/pages/LearnPodcast';
import AITeacher from '@/pages/AITeacher';
import Progress from '@/pages/Progress';
import Achievements from '@/pages/Achievements';
import Search from '@/pages/Search';
import Settings from '@/pages/Settings';

const queryClient = new QueryClient();

function AppRoutes() {
  return (
    <Switch>
      <Route path="/" component={() => <Redirect to="/dashboard" />} />
      <Route path="/auth/login" component={Login} />
      <Route path="/auth/register" component={Register} />
      
      {/* Protected Routes wrapped in Shell */}
      <Route path="/dashboard" component={() => <ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
      <Route path="/learn" component={() => <ProtectedRoute><Layout><Learn /></Layout></ProtectedRoute>} />
      <Route path="/learn/story/:id" component={() => <ProtectedRoute><Layout><LearnStory /></Layout></ProtectedRoute>} />
      <Route path="/learn/quiz/:id" component={() => <ProtectedRoute><Layout><LearnQuiz /></Layout></ProtectedRoute>} />
      <Route path="/learn/flashcards/:id" component={() => <ProtectedRoute><Layout><LearnFlashcards /></Layout></ProtectedRoute>} />
      <Route path="/learn/podcast/:id" component={() => <ProtectedRoute><Layout><LearnPodcast /></Layout></ProtectedRoute>} />
      
      <Route path="/ai-teacher" component={() => <ProtectedRoute><Layout><AITeacher /></Layout></ProtectedRoute>} />
      <Route path="/progress" component={() => <ProtectedRoute><Layout><Progress /></Layout></ProtectedRoute>} />
      <Route path="/achievements" component={() => <ProtectedRoute><Layout><Achievements /></Layout></ProtectedRoute>} />
      <Route path="/search" component={() => <ProtectedRoute><Layout><Search /></Layout></ProtectedRoute>} />
      <Route path="/settings" component={() => <ProtectedRoute><Layout><Settings /></Layout></ProtectedRoute>} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
              <AppRoutes />
            </WouterRouter>
            <Toaster position="top-right" richColors />
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
