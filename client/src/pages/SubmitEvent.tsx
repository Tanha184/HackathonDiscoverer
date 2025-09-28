import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, MapPin, Users, Link as LinkIcon, Mail, Tag, Award, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Layout from '@/components/Layout';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

const eventSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200, 'Title too long'),
  organizerName: z.string().min(2, 'Organizer name must be at least 2 characters').max(200, 'Name too long'),
  organizerUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  registrationUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  sourceUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  description: z.string().max(2000, 'Description too long').optional(),
  startDatetime: z.string().min(1, 'Start date is required'),
  endDatetime: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  venue: z.string().optional(),
  format: z.enum(['online', 'offline', 'hybrid']).optional(),
  tags: z.string().optional(),
  prize: z.string().optional(),
  contactEmail: z.string().email('Invalid email').optional().or(z.literal(''))
});

type EventFormData = z.infer<typeof eventSchema>;

export default function SubmitEvent() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: '',
      organizerName: '',
      organizerUrl: '',
      registrationUrl: '',
      sourceUrl: '',
      description: '',
      startDatetime: '',
      endDatetime: '',
      city: '',
      venue: '',
      format: undefined,
      tags: '',
      prize: '',
      contactEmail: ''
    }
  });

  const submitEventMutation = useMutation({
    mutationFn: (data: EventFormData) => {
      // Convert string dates to ISO strings
      const eventData = {
        ...data,
        startDatetime: new Date(data.startDatetime).toISOString(),
        endDatetime: data.endDatetime ? new Date(data.endDatetime).toISOString() : undefined,
        // Clean up empty strings
        organizerUrl: data.organizerUrl || undefined,
        registrationUrl: data.registrationUrl || undefined,
        sourceUrl: data.sourceUrl || undefined,
        contactEmail: data.contactEmail || undefined,
        venue: data.venue || undefined,
        tags: data.tags || undefined,
        prize: data.prize || undefined,
        description: data.description || undefined
      };
      return api.submitEvent(eventData);
    },
    onSuccess: (data) => {
      setIsSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ['/api/events'] });
      toast({
        title: "Event submitted successfully!",
        description: "Your event is now pending review by our team.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Submission failed",
        description: error.message || "There was an error submitting your event. Please try again.",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: EventFormData) => {
    // Validate that start date is in the future
    const startDate = new Date(data.startDatetime);
    if (startDate <= new Date()) {
      form.setError('startDatetime', {
        message: 'Start date must be in the future'
      });
      return;
    }

    // Validate that end date is after start date
    if (data.endDatetime) {
      const endDate = new Date(data.endDatetime);
      if (endDate <= startDate) {
        form.setError('endDatetime', {
          message: 'End date must be after start date'
        });
        return;
      }
    }

    submitEventMutation.mutate(data);
  };

  if (isSubmitted) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Card>
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold mb-4 text-foreground" data-testid="text-success-title">
                Event Submitted Successfully!
              </h1>
              <p className="text-muted-foreground mb-6" data-testid="text-success-description">
                Thank you for submitting your event to HackDiscover. Our team will review it and it will be live on the platform within 1-2 business days.
              </p>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  📧 If you provided a contact email, you'll receive a confirmation shortly.
                </p>
                <p className="text-sm text-muted-foreground">
                  🔍 We'll also send you an update once your event is approved.
                </p>
              </div>
              <div className="mt-8 space-x-4">
                <Button onClick={() => setIsSubmitted(false)} data-testid="button-submit-another">
                  Submit Another Event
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
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4" data-testid="text-page-title">Submit Your Event</h1>
          <p className="text-muted-foreground" data-testid="text-page-description">
            Share your hackathon with the community. All submissions are reviewed by our team before being published.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Event Information</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Basic Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    Basic Information
                  </h3>

                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Event Title *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., AI Innovation Hackathon 2025"
                            {...field}
                            data-testid="input-title"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe your hackathon, its theme, goals, and what participants can expect..."
                            className="min-h-[100px]"
                            {...field}
                            data-testid="textarea-description"
                          />
                        </FormControl>
                        <FormDescription>
                          Maximum 2000 characters. This will be shown on the event listing.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Organizer Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center">
                    <Users className="w-5 h-5 mr-2" />
                    Organizer Information
                  </h3>

                  <FormField
                    control={form.control}
                    name="organizerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Organizer Name *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., University of Technology, Google Developer Groups"
                            {...field}
                            data-testid="input-organizer-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="organizerUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Organizer Website</FormLabel>
                        <FormControl>
                          <Input 
                            type="url"
                            placeholder="https://organizer-website.com"
                            {...field}
                            data-testid="input-organizer-url"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="contactEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Email</FormLabel>
                        <FormControl>
                          <Input 
                            type="email"
                            placeholder="contact@organizer.com"
                            {...field}
                            data-testid="input-contact-email"
                          />
                        </FormControl>
                        <FormDescription>
                          We'll send you updates about your submission status.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Date and Location */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center">
                    <Calendar className="w-5 h-5 mr-2" />
                    Date & Location
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="startDatetime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Date & Time *</FormLabel>
                          <FormControl>
                            <Input 
                              type="datetime-local"
                              {...field}
                              data-testid="input-start-datetime"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="endDatetime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>End Date & Time</FormLabel>
                          <FormControl>
                            <Input 
                              type="datetime-local"
                              {...field}
                              data-testid="input-end-datetime"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., Islamabad, Lahore, Karachi"
                            {...field}
                            data-testid="input-city"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="venue"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Venue</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., University Auditorium, Convention Center"
                            {...field}
                            data-testid="input-venue"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="format"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Event Format</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-format">
                              <SelectValue placeholder="Select event format" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="online">Online</SelectItem>
                            <SelectItem value="offline">In-Person</SelectItem>
                            <SelectItem value="hybrid">Hybrid (Online + In-Person)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Additional Details */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center">
                    <Tag className="w-5 h-5 mr-2" />
                    Additional Details
                  </h3>

                  <FormField
                    control={form.control}
                    name="tags"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tags</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., AI, Machine Learning, Web3, Fintech"
                            {...field}
                            data-testid="input-tags"
                          />
                        </FormControl>
                        <FormDescription>
                          Separate multiple tags with commas. This helps people find your event.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="prize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Prize Information</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., PKR 500,000 total prizes, $10,000 cash prize"
                            {...field}
                            data-testid="input-prize"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* URLs */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center">
                    <LinkIcon className="w-5 h-5 mr-2" />
                    Registration & Links
                  </h3>

                  <FormField
                    control={form.control}
                    name="registrationUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Registration URL</FormLabel>
                        <FormControl>
                          <Input 
                            type="url"
                            placeholder="https://example.com/register"
                            {...field}
                            data-testid="input-registration-url"
                          />
                        </FormControl>
                        <FormDescription>
                          Direct link where people can register for your event.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="sourceUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Source URL</FormLabel>
                        <FormControl>
                          <Input 
                            type="url"
                            placeholder="https://example.com/event-details"
                            {...field}
                            data-testid="input-source-url"
                          />
                        </FormControl>
                        <FormDescription>
                          Link to the original event announcement or detailed information.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Submit Button */}
                <div className="pt-6">
                  <Alert className="mb-6">
                    <AlertDescription>
                      By submitting this event, you confirm that all information is accurate and that you have permission to share this event publicly. 
                      Our team will review your submission within 1-2 business days.
                    </AlertDescription>
                  </Alert>

                  <Button 
                    type="submit" 
                    size="lg" 
                    className="w-full"
                    disabled={submitEventMutation.isPending}
                    data-testid="button-submit"
                  >
                    {submitEventMutation.isPending ? 'Submitting...' : 'Submit Event for Review'}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
