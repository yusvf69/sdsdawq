import React, { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useGetQuiz, useSubmitQuiz } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { X, CheckCircle, XCircle, Award, ArrowRight, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function LearnQuiz() {
  const [, params] = useRoute('/learn/quiz/:id');
  const id = params?.id || '';
  const [, setLocation] = useLocation();
  
  const { data: quiz, isLoading } = useGetQuiz(id, {
    query: { enabled: !!id, queryKey: ['getQuiz', id] }
  });
  
  const submitMutation = useSubmitQuiz();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isAnswered, setIsAnswered] = useState(false);
  const [quizResult, setQuizResult] = useState<any>(null);

  const questions = quiz?.questions || [];
  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: index
    }));
    setIsAnswered(true);
  };

  const handleNext = () => {
    if (isLastQuestion) {
      submitQuiz();
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setIsAnswered(false);
    }
  };

  const submitQuiz = () => {
    const answers = Object.entries(selectedAnswers).map(([questionId, selectedIndex]) => ({
      questionId,
      selectedIndex
    }));

    submitMutation.mutate(
      { id, data: { answers } },
      {
        onSuccess: (result) => {
          setQuizResult(result);
        },
        onError: () => {
          toast.error("Failed to submit quiz. Please try again.");
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center p-6">
        <div className="w-full max-w-2xl space-y-8">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!quiz || !questions.length) {
    return (
      <div className="flex h-screen flex-col items-center justify-center">
        <h2 className="text-xl font-bold mb-4">Quiz not found or has no questions</h2>
        <Button onClick={() => setLocation('/learn')}>Go Back</Button>
      </div>
    );
  }

  if (quizResult) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 bg-background">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-lg glass-card rounded-3xl p-8 text-center"
        >
          <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 ${quizResult.passed ? 'bg-green-500/20 text-green-500' : 'bg-destructive/20 text-destructive'}`}>
            {quizResult.passed ? <Award className="w-12 h-12" /> : <XCircle className="w-12 h-12" />}
          </div>
          
          <h2 className="text-3xl font-bold mb-2">{quizResult.passed ? 'Congratulations!' : 'Keep Trying!'}</h2>
          <p className="text-muted-foreground mb-8">{quizResult.feedback}</p>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-background/50 rounded-2xl p-4 border border-border">
              <div className="text-sm text-muted-foreground mb-1">Score</div>
              <div className="text-2xl font-bold">{quizResult.score}%</div>
            </div>
            <div className="bg-primary/10 rounded-2xl p-4 border border-primary/20 text-primary">
              <div className="text-sm mb-1 opacity-80">XP Earned</div>
              <div className="text-2xl font-bold">+{quizResult.xpEarned}</div>
            </div>
          </div>
          
          <div className="flex flex-col gap-3">
            <Button size="lg" className="w-full h-14" onClick={() => setLocation('/learn')}>
              Return to Hub
            </Button>
            {!quizResult.passed && (
              <Button size="lg" variant="outline" className="w-full h-14" onClick={() => {
                setQuizResult(null);
                setCurrentQuestionIndex(0);
                setSelectedAnswers({});
                setIsAnswered(false);
              }}>
                <RotateCcw className="w-4 h-4 mr-2" /> Try Again
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  const progress = ((currentQuestionIndex) / questions.length) * 100;
  const isCorrect = isAnswered && selectedAnswers[currentQuestion.id] === currentQuestion.correctIndex;

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between p-4 md:p-6 border-b border-border/50">
        <Button variant="ghost" size="icon" onClick={() => setLocation('/learn')}>
          <X className="w-6 h-6" />
        </Button>
        <div className="flex-1 max-w-xl mx-4">
          <Progress value={progress} className="h-2" />
        </div>
        <div className="font-medium text-sm text-muted-foreground">
          {currentQuestionIndex + 1} / {questions.length}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-w-3xl mx-auto w-full p-6 py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col"
          >
            <div className="mb-10 text-center">
              <h2 className="text-2xl md:text-3xl font-bold leading-tight mb-4">{currentQuestion.question}</h2>
              {currentQuestion.questionAr && (
                <h3 className="text-xl font-arabic text-muted-foreground leading-tight" dir="rtl">{currentQuestion.questionAr}</h3>
              )}
            </div>

            <div className="grid gap-4 mt-auto">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswers[currentQuestion.id] === index;
                const isCorrectOption = currentQuestion.correctIndex === index;
                
                let btnStyle = "border-border hover:border-primary/50 bg-card";
                if (isAnswered) {
                  if (isSelected && isCorrectOption) btnStyle = "border-green-500 bg-green-500/10 text-green-700 dark:text-green-400 ring-1 ring-green-500";
                  else if (isSelected && !isCorrectOption) btnStyle = "border-destructive bg-destructive/10 text-destructive ring-1 ring-destructive";
                  else if (!isSelected && isCorrectOption) btnStyle = "border-green-500 bg-green-500/10 text-green-700 dark:text-green-400";
                  else btnStyle = "opacity-50 border-border bg-card/50";
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleSelectOption(index)}
                    disabled={isAnswered}
                    className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between ${btnStyle}`}
                  >
                    <span className="text-lg font-medium">{option}</span>
                    {isAnswered && isSelected && isCorrectOption && <CheckCircle className="w-6 h-6 text-green-500" />}
                    {isAnswered && isSelected && !isCorrectOption && <XCircle className="w-6 h-6 text-destructive" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer / Action */}
      <div className={`p-6 border-t transition-colors duration-300 ${isAnswered ? (isCorrect ? 'bg-green-500/10 border-green-500/20' : 'bg-destructive/10 border-destructive/20') : 'bg-transparent border-transparent'}`}>
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex-1">
            {isAnswered && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <h4 className={`font-bold text-lg mb-1 ${isCorrect ? 'text-green-600 dark:text-green-400' : 'text-destructive'}`}>
                  {isCorrect ? 'Excellent!' : 'Not quite.'}
                </h4>
                {currentQuestion.explanation && (
                  <p className="text-sm text-foreground/80">{currentQuestion.explanation}</p>
                )}
              </motion.div>
            )}
          </div>
          
          <Button 
            size="lg" 
            className={`h-14 px-8 ${!isAnswered ? 'opacity-0 pointer-events-none' : ''}`}
            onClick={handleNext}
            disabled={submitMutation.isPending}
          >
            {submitMutation.isPending ? 'Submitting...' : isLastQuestion ? 'Finish Quiz' : 'Continue'} <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
