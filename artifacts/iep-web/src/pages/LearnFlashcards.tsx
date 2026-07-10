import React, { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useGetFlashcardDeck, useReviewFlashcard } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { X, Frown, Meh, Smile, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LearnFlashcards() {
  const [, params] = useRoute('/learn/flashcards/:id');
  const id = params?.id || '';
  const [, setLocation] = useLocation();
  
  const { data: deck, isLoading } = useGetFlashcardDeck(id, {
    query: { enabled: !!id, queryKey: ['getFlashcardDeck', id] }
  });
  
  const reviewMutation = useReviewFlashcard();

  const [cards, setCards] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);

  useEffect(() => {
    if (deck?.cards) {
      // Just take due cards, or all cards if none are due for testing
      const dueCards = deck.cards.filter(c => c.dueDate ? new Date(c.dueDate) <= new Date() : true);
      setCards(dueCards.length > 0 ? dueCards : deck.cards);
    }
  }, [deck]);

  const currentCard = cards[currentIndex];

  const handleFlip = () => {
    if (!isFlipped) setIsFlipped(true);
  };

  const handleRate = (rating: number) => {
    reviewMutation.mutate(
      { id, data: { cardId: currentCard.id, rating } },
      {
        onSuccess: () => {
          if (currentIndex < cards.length - 1) {
            setIsFlipped(false);
            setCurrentIndex(prev => prev + 1);
          } else {
            setSessionCompleted(true);
          }
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center p-6 bg-background">
        <Skeleton className="w-full max-w-xl h-[400px] rounded-3xl" />
      </div>
    );
  }

  if (!deck || cards.length === 0) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-background">
        <h2 className="text-xl font-bold mb-4">No cards due for review!</h2>
        <Button onClick={() => setLocation('/learn')}>Go Back to Hub</Button>
      </div>
    );
  }

  if (sessionCompleted) {
    return (
      <div className="flex h-screen items-center justify-center bg-background p-6">
        <div className="text-center max-w-md w-full glass-card rounded-3xl p-10">
          <div className="w-20 h-20 bg-primary/20 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <Star className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold mb-2">Session Complete!</h2>
          <p className="text-muted-foreground mb-8">You reviewed {cards.length} cards today. Good job maintaining your knowledge.</p>
          <Button size="lg" className="w-full" onClick={() => setLocation('/learn')}>Return to Hub</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center justify-between p-6">
        <Button variant="ghost" size="icon" onClick={() => setLocation('/learn')}>
          <X className="w-6 h-6" />
        </Button>
        <div className="font-semibold text-muted-foreground">
          {currentIndex + 1} / {cards.length}
        </div>
        <div className="w-10"></div> {/* Spacer */}
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 w-full max-w-2xl mx-auto perspective-1000">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full h-[400px] relative preserve-3d cursor-pointer"
            onClick={handleFlip}
          >
            <motion.div 
              className="w-full h-full absolute inset-0 backface-hidden"
              animate={{ rotateX: isFlipped ? 180 : 0 }}
              transition={{ duration: 0.6, type: 'spring', stiffness: 260, damping: 20 }}
            >
              <div className="w-full h-full bg-card border border-border shadow-xl rounded-3xl p-10 flex flex-col items-center justify-center text-center">
                <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-6">Front</span>
                <h2 className="text-3xl font-bold text-foreground mb-4">{currentCard.front}</h2>
                {currentCard.frontAr && (
                  <h3 className="text-2xl font-arabic text-muted-foreground" dir="rtl">{currentCard.frontAr}</h3>
                )}
                {!isFlipped && (
                  <div className="absolute bottom-6 text-sm text-muted-foreground animate-pulse">Tap to flip</div>
                )}
              </div>
            </motion.div>
            
            <motion.div 
              className="w-full h-full absolute inset-0 backface-hidden"
              initial={{ rotateX: 180 }}
              animate={{ rotateX: isFlipped ? 360 : 180 }}
              transition={{ duration: 0.6, type: 'spring', stiffness: 260, damping: 20 }}
            >
              <div className="w-full h-full bg-primary/5 border border-primary/20 shadow-xl rounded-3xl p-10 flex flex-col items-center justify-center text-center">
                <span className="text-sm font-bold text-primary uppercase tracking-widest mb-6">Back</span>
                <h2 className="text-3xl font-bold text-foreground mb-4">{currentCard.back}</h2>
                {currentCard.backAr && (
                  <h3 className="text-2xl font-arabic text-muted-foreground" dir="rtl">{currentCard.backAr}</h3>
                )}
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </main>

      <div className="p-6 h-32 flex items-center justify-center">
        {isFlipped ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="flex gap-4 w-full max-w-md"
          >
            <Button variant="outline" className="flex-1 h-14 border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive flex flex-col gap-1 py-2" onClick={(e) => { e.stopPropagation(); handleRate(1); }}>
              <Frown className="w-5 h-5" />
              <span className="text-xs">Again</span>
            </Button>
            <Button variant="outline" className="flex-1 h-14 border-orange-500 text-orange-500 hover:bg-orange-500/10 hover:text-orange-600 flex flex-col gap-1 py-2" onClick={(e) => { e.stopPropagation(); handleRate(3); }}>
              <Meh className="w-5 h-5" />
              <span className="text-xs">Good</span>
            </Button>
            <Button variant="outline" className="flex-1 h-14 border-green-500 text-green-500 hover:bg-green-500/10 hover:text-green-600 flex flex-col gap-1 py-2" onClick={(e) => { e.stopPropagation(); handleRate(5); }}>
              <Smile className="w-5 h-5" />
              <span className="text-xs">Easy</span>
            </Button>
          </motion.div>
        ) : (
          <Button size="lg" className="w-full max-w-md h-14 text-lg" onClick={handleFlip}>
            Show Answer
          </Button>
        )}
      </div>
      
      <style dangerouslySetInline>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
      `}</style>
    </div>
  );
}
