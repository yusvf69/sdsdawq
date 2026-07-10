import React, { useState, useRef, useEffect } from 'react';
import { useGetAiConversations, useSendAiMessage } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Bot, User as UserIcon, Loader2, Sparkles, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AITeacher() {
  const { data: conversations, isLoading: isLoadingConversations } = useGetAiConversations();
  const sendMutation = useSendAiMessage();
  
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize with greeting if empty
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'greeting',
          role: 'assistant',
          content: 'Assalamu Alaikum! I am your AI Teacher. How can I help you learn today?',
          createdAt: new Date().toISOString()
        }
      ]);
    }
  }, [messages.length]);

  // Load history
  useEffect(() => {
    if (conversations && conversations.length > 0 && messages.length <= 1) {
       // Ideally we'd fetch a specific conversation, but API schema just returns AiMessage[] for history
       if (conversations.length > 0) {
         // Assuming API returns array of messages
         const formatted = conversations.map(msg => ({
           id: msg.id,
           role: msg.role,
           content: msg.content,
           sources: msg.sources,
           createdAt: msg.createdAt
         }));
         setMessages(formatted);
       }
    }
  }, [conversations]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sendMutation.isPending) return;

    const userMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      createdAt: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');

    sendMutation.mutate(
      { data: { message: userMsg.content } },
      {
        onSuccess: (response) => {
          setMessages(prev => [...prev, {
            id: response.id || Date.now().toString(),
            role: 'assistant',
            content: response.message || response.content, // Handle variant response shapes
            sources: response.sources,
            createdAt: new Date().toISOString()
          }]);
        },
        onError: () => {
          setMessages(prev => [...prev, {
            id: Date.now().toString(),
            role: 'assistant',
            content: "I'm sorry, I'm having trouble connecting right now. Please try again later.",
            createdAt: new Date().toISOString()
          }]);
        }
      }
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] md:h-[100dvh]">
      {/* Header */}
      <header className="flex-none h-16 border-b border-border bg-background/80 backdrop-blur-md flex items-center px-6 gap-3 z-10">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center relative">
          <Bot className="w-6 h-6 text-primary relative z-10" />
          <motion.div 
            className="absolute inset-0 bg-primary/20 rounded-full"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>
        <div>
          <h1 className="font-bold text-lg leading-tight">AI Teacher</h1>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" /> Always learning
          </p>
        </div>
      </header>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth"
      >
        <div className="max-w-3xl mx-auto w-full space-y-6">
          {messages.map((msg) => (
            <motion.div 
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {/* Avatar */}
              <div className={`flex-none w-8 h-8 rounded-full flex items-center justify-center mt-1 ${msg.role === 'user' ? 'bg-secondary text-secondary-foreground' : 'bg-primary text-primary-foreground'}`}>
                {msg.role === 'user' ? <UserIcon className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              
              {/* Bubble */}
              <div className={`max-w-[85%] md:max-w-[75%] flex flex-col gap-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`px-5 py-3.5 rounded-2xl text-[15px] leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                    : 'glass-card border border-border/60 rounded-tl-sm'
                }`}>
                  {msg.content}
                </div>
                
                {/* Sources */}
                {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-1">
                    {msg.sources.map((src: any, i: number) => (
                      <div key={i} className="flex items-center gap-1.5 text-xs px-2.5 py-1 bg-background border border-border rounded-md text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                        <BookOpen className="w-3 h-3" />
                        {src.title || src.reference}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          
          {sendMutation.isPending && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex gap-4"
            >
              <div className="flex-none w-8 h-8 rounded-full bg-primary flex items-center justify-center mt-1">
                <Bot className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="glass-card rounded-2xl rounded-tl-sm px-5 py-4 flex gap-1.5 items-center">
                <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="flex-none p-4 md:p-6 bg-background/80 backdrop-blur-md border-t border-border">
        <div className="max-w-3xl mx-auto relative">
          <form onSubmit={handleSend} className="relative flex items-center">
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about Islam..." 
              className="h-14 pl-5 pr-14 rounded-2xl bg-card border-border shadow-sm text-base focus-visible:ring-primary/30"
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={!input.trim() || sendMutation.isPending}
              className="absolute right-2 w-10 h-10 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all"
            >
              <Send className="w-4 h-4 ml-0.5" />
            </Button>
          </form>
          <div className="text-center mt-3 text-xs text-muted-foreground">
            AI responses may vary. Always verify rulings with qualified scholars.
          </div>
        </div>
      </div>
    </div>
  );
}
