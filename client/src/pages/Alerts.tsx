import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Bell, Mail, CheckCircle, MapPin, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Layout from '@/components/Layout';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

const subscriptionSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  cityFilter: z.string().optional(),
  tagsFilter: z.string().optional()
});

type SubscriptionFormData = z.infer<typeof subscriptionSchema>;

const AVAILABLE_CITIES = [
  'Islamabad',
  'Lahore', 
  'Karachi',
  'Multan',
  'Peshawar',
  'Faisalabad',
  'Rawalpindi',
  'Gujranwala',
  'Sialkot',
  'Hyderabad'
];

const AVAILABLE_TAGS = [
  'AI/ML',
  'Fintech',
  'Web3',
  'Healthcare',
  'Education',
  'Gaming',
  'IoT',
  'Blockchain',
  'Civic Tech',
  'Sustainability',
  'Mobile Apps',
  'Data Science',
  'Cybersecurity',
  'DevOps'
];

export default function Alerts() {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const { toast } = useToast();

  const form = useForm<SubscriptionFormData>({
    resolver: zodResolver(subscriptionSchema),
    defaultValues: {
      email: '',
      cityFilter: '',
      tagsFilter: ''
    }
  });

  const subscribeMutation = useMutation({
    mutationFn: (data: SubscriptionFormData) => {
      const subscriptionData = {
        email: data.email,
        cityFilter: data.cityFilter || undefined,
        tagsFilter: selectedTags.length > 0 ? selectedTags.join(',') : undefined
      };
      return api.subscribe(subscriptionData);
    },
    onSuccess: (data) => {
      setIsSubscribed(true);
      toast({
        title: "Subscription successful!",
        description: "Please check your email to confirm your subscription.",
      });
    },
    onError: (error: any) => {
      if (error.message.includes('already subscribed')) {
        toast({
          title: "Already subscribed",
          description: "This email is already subscribed to our alerts.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Subscription failed",
          description: error.message || "There was an error subscribing. Please try again.",
          variant: "destructive",
        });
      }
    }
  });

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const onSubmit = (data: SubscriptionFormData) => {
    subscribeMutation.mutate(data);
  };

  if (isSubscribed) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Card>
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold mb-4 text-foreground" data-testid="text-success-title">
                Subscription Confirmed!
              </h1>
              <p className="text-muted-foreground mb-6" data-testid="text-success-description">
                Thanks for subscribing to HackDiscover alerts! We've sent you a confirmation email. 
                Please check your inbox and click the confirmation link to activate your subscription.
              </p>
              <div className="space-y-3 mb-8">
                <p className="text-sm text-muted-foreground">
                  📧 You'll receive weekly digests with the latest hackathons
                </p>
                <p className="text-sm text-muted-foreground">
                  🎯 Filtered by your preferences and location
                </p>
                <p className="text-sm text-muted-foreground">
                  ⚙️ You can unsubscribe anytime from our emails
                </p>
              </div>
              <div className="space-x-4">
                <Button onClick={() => setIsSubscribed(false)} data-testid="button-subscribe-again">
                  Subscribe Another Email
                </Button>
                <Button variant="outline" onClick={() => window.location.href = '/'} data-testid="button-browse-events">
                  Browse Events
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Hero Section */}
      <section className="gradient-hero text-white py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Bell className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-6" data-testid="text-hero-title">
            Never Miss a Hackathon
          </h1>
          <p className="text-xl sm:text-2xl text-white/90 max-w-3xl mx-auto" data-testid="text-hero-subtitle">
            Get personalized alerts about hackathons in your city and areas of interest. 
            Stay ahead of the competition and never miss an opportunity to build something amazing.
          </p>
        </div>
      </section>

      {/* Subscription Form */}
      <section className="py-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-center">
                Subscribe to Hackathon Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Email */}
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <Mail className="w-4 h-4 mr-2" />
                          Email Address *
                        </FormLabel>
                        <FormControl>
                          <Input 
                            type="email"
                            placeholder="your.email@example.com"
                            {...field}
                            data-testid="input-email"
                          />
                        </FormControl>
                        <FormDescription>
                          We'll send you a weekly digest and never spam you.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* City Filter */}
                  <FormField
                    control={form.control}
                    name="cityFilter"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <MapPin className="w-4 h-4 mr-2" />
                          City Preference (Optional)
                        </FormLabel>
                        <Select onValueChange={(value) => field.onChange(value === 'all' ? '' : value)} defaultValue={field.value || 'all'}>
                          <FormControl>
                            <SelectTrigger data-testid="select-city">
                              <SelectValue placeholder="All cities (no filter)" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="all">All cities (no filter)</SelectItem>
                            {AVAILABLE_CITIES.map((city) => (
                              <SelectItem key={city} value={city.toLowerCase()}>
                                {city}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Only receive alerts for hackathons in your preferred city.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Tags Filter */}
                  <div className="space-y-3">
                    <FormLabel className="flex items-center">
                      <Tag className="w-4 h-4 mr-2" />
                      Interest Areas (Optional)
                    </FormLabel>
                    <p className="text-sm text-muted-foreground">
                      Select topics you're interested in to get relevant hackathon alerts.
                    </p>
                    
                    <div className="flex flex-wrap gap-2">
                      {AVAILABLE_TAGS.map((tag) => {
                        const isSelected = selectedTags.includes(tag.toLowerCase());
                        return (
                          <Button
                            key={tag}
                            type="button"
                            variant={isSelected ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleTagToggle(tag.toLowerCase())}
                            className="h-8"
                            data-testid={`button-tag-${tag.toLowerCase().replace('/', '-')}`}
                          >
                            {tag}
                          </Button>
                        );
                      })}
                    </div>
                    
                    {selectedTags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className="text-sm text-muted-foreground">Selected:</span>
                        {selectedTags.map((tag) => (
                          <Badge key={tag} variant="secondary" data-testid={`badge-selected-${tag}`}>
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <Alert>
                    <AlertDescription>
                      <strong>What to expect:</strong> You'll receive a weekly email digest with hackathons 
                      matching your preferences. We respect your privacy and you can unsubscribe anytime.
                    </AlertDescription>
                  </Alert>

                  <Button 
                    type="submit" 
                    size="lg" 
                    className="w-full"
                    disabled={subscribeMutation.isPending}
                    data-testid="button-subscribe"
                  >
                    {subscribeMutation.isPending ? 'Subscribing...' : 'Subscribe to Alerts'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-muted py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4" data-testid="text-features-title">
              Why Subscribe to Our Alerts?
            </h2>
            <p className="text-muted-foreground" data-testid="text-features-description">
              Stay informed about the latest hackathons and never miss an opportunity to innovate.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Early Notifications</h3>
                <p className="text-sm text-muted-foreground">
                  Be the first to know about new hackathons before they fill up.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Location-Based</h3>
                <p className="text-sm text-muted-foreground">
                  Get alerts for hackathons in your city or region.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Tag className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Interest-Based</h3>
                <p className="text-sm text-muted-foreground">
                  Only receive alerts for hackathons matching your interests.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </Layout>
  );
}
