import React from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/lib/auth';
import { useUpdateUser } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  bio: z.string().optional(),
  language: z.string().default("en"),
  dailyGoalMinutes: z.coerce.number().min(5).max(300).default(15)
});

export default function Settings() {
  const { user } = useAuth();
  const updateMutation = useUpdateUser();

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      bio: user?.bio || "",
      language: user?.language || "en",
      dailyGoalMinutes: 15 // Fallback since it might not be in user object initially
    }
  });

  const onSubmit = (values: z.infer<typeof profileSchema>) => {
    if (!user?.id) return;
    
    updateMutation.mutate(
      { id: user.id, data: values },
      {
        onSuccess: () => {
          toast.success("Profile updated successfully");
        },
        onError: () => {
          toast.error("Failed to update profile");
        }
      }
    );
  };

  return (
    <div className="p-6 md:p-10 max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your account preferences and profile.</p>
      </div>

      <div className="glass-card rounded-2xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Avatar Section */}
          <div className="flex flex-col items-center gap-4">
            <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
              <AvatarImage src={user?.avatarUrl || ''} />
              <AvatarFallback className="text-4xl bg-primary text-primary-foreground">
                {user?.name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <Button variant="outline" size="sm" className="w-full">Change Avatar</Button>
            <div className="text-center mt-4 border border-border rounded-xl p-4 w-full bg-background/50">
              <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold mb-1">Current Level</div>
              <div className="font-bold text-lg text-primary">{user?.level || 1}</div>
              <div className="text-xs font-medium text-foreground mt-1">{user?.xp || 0} XP</div>
            </div>
          </div>

          {/* Form Section */}
          <div className="flex-1">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <div className="space-y-4">
                  <h3 className="font-bold text-lg border-b border-border pb-2">Profile Information</h3>
                  
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-background" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="bio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bio</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Tell us a bit about yourself..." 
                            className="bg-background resize-none" 
                            rows={3}
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-4 pt-4">
                  <h3 className="font-bold text-lg border-b border-border pb-2">Preferences</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="language"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Preferred Language</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-background">
                                <SelectValue placeholder="Select language" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="en">English</SelectItem>
                              <SelectItem value="ar">العربية (Arabic)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dailyGoalMinutes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Daily Goal (Minutes)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} className="bg-background" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={updateMutation.isPending} className="px-8 h-12 text-md font-bold">
                    {updateMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                    Save Changes
                  </Button>
                </div>

              </form>
            </Form>
          </div>

        </div>
      </div>
    </div>
  );
}
