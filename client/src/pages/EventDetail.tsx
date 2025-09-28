import { useQuery } from '@tanstack/react-query';
import { useRoute } from 'wouter';
import { Calendar, MapPin, Users, ExternalLink, Globe, Mail, CheckCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import Layout from '@/components/Layout';
import { api } from '@/lib/api';

export default function EventDetail() {
  const [match, params] = useRoute('/events/:id');
  const eventId = params?.id;

  const { data: event, isLoading, error } = useQuery({
    queryKey: ['/api/events', eventId],
    queryFn: () => api.getEvent(eventId!),
    enabled: !!eventId,
  });

  if (!match || !eventId) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Event not found</h1>
          <p className="text-muted-foreground">The requested event could not be found.</p>
        </div>
      </Layout>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTags = () => {
    if (!event?.tags) return [];
    return event.tags.split(',').map(tag => tag.trim()).filter(Boolean);
  };

  const handleRegister = () => {
    const url = event?.registrationUrl || event?.sourceUrl;
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleReport = () => {
    // TODO: Implement report functionality
    alert('Report functionality would be implemented here');
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="text-center text-red-600" data-testid="text-error">
                Error loading event: {error.message}
              </div>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <Card>
            <CardHeader>
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-32 w-full" />
            </CardContent>
          </Card>
        ) : event ? (
          <div className="space-y-8">
            {/* Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-2xl lg:text-3xl font-bold mb-4" data-testid="text-event-title">
                      {event.title}
                    </CardTitle>
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                      {event.verified && (
                        <Badge className="bg-green-100 text-green-800 hover:bg-green-100" data-testid="badge-verified">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Verified Event
                        </Badge>
                      )}
                      {event.status === 'pending' && (
                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800" data-testid="badge-pending">
                          <AlertTriangle className="w-4 h-4 mr-1" />
                          Pending Approval
                        </Badge>
                      )}
                      {getTags().map((tag, index) => (
                        <Badge key={index} variant="outline" data-testid={`badge-tag-${index}`}>
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3 ml-4">
                    {event.registrationUrl || event.sourceUrl ? (
                      <Button 
                        onClick={handleRegister}
                        size="lg"
                        data-testid="button-register"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Register Now
                      </Button>
                    ) : (
                      <Button variant="secondary" disabled size="lg" data-testid="button-register-disabled">
                        Registration TBD
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      onClick={handleReport}
                      size="lg"
                      data-testid="button-report"
                    >
                      Report Issue
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Description */}
                <Card>
                  <CardHeader>
                    <CardTitle>About This Event</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-gray max-w-none" data-testid="text-description">
                      {event.description ? (
                        <p className="text-muted-foreground leading-relaxed">
                          {event.description}
                        </p>
                      ) : (
                        <p className="text-muted-foreground italic">
                          No description provided for this event.
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Prize Information */}
                {event.prize && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Prize Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-lg font-semibold text-green-600" data-testid="text-prize">
                        {event.prize}
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Event Details */}
                <Card>
                  <CardHeader>
                    <CardTitle>Event Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="font-medium">Start Date</p>
                        <p className="text-sm text-muted-foreground" data-testid="text-start-date">
                          {formatDate(event.startDatetime)}
                        </p>
                        {event.endDatetime && (
                          <>
                            <p className="font-medium mt-2">End Date</p>
                            <p className="text-sm text-muted-foreground" data-testid="text-end-date">
                              {formatDate(event.endDatetime)}
                            </p>
                          </>
                        )}
                      </div>
                    </div>

                    <Separator />

                    <div className="flex items-start space-x-3">
                      <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="font-medium">Location</p>
                        <p className="text-sm text-muted-foreground" data-testid="text-location">
                          {event.city}
                          {event.venue && `, ${event.venue}`}
                        </p>
                        {event.format && (
                          <p className="text-sm text-muted-foreground mt-1 capitalize" data-testid="text-format">
                            Format: {event.format}
                          </p>
                        )}
                      </div>
                    </div>

                    <Separator />

                    <div className="flex items-start space-x-3">
                      <Users className="w-5 h-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="font-medium">Organizer</p>
                        {event.organizerUrl ? (
                          <a 
                            href={event.organizerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline"
                            data-testid="link-organizer"
                          >
                            {event.organizerName}
                          </a>
                        ) : (
                          <p className="text-sm text-muted-foreground" data-testid="text-organizer">
                            {event.organizerName}
                          </p>
                        )}
                      </div>
                    </div>

                    {event.contactEmail && (
                      <>
                        <Separator />
                        <div className="flex items-start space-x-3">
                          <Mail className="w-5 h-5 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="font-medium">Contact</p>
                            <a 
                              href={`mailto:${event.contactEmail}`}
                              className="text-sm text-primary hover:underline"
                              data-testid="link-contact-email"
                            >
                              {event.contactEmail}
                            </a>
                          </div>
                        </div>
                      </>
                    )}

                    {event.sourceUrl && (
                      <>
                        <Separator />
                        <div className="flex items-start space-x-3">
                          <Globe className="w-5 h-5 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="font-medium">Source</p>
                            <a 
                              href={event.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-primary hover:underline"
                              data-testid="link-source"
                            >
                              View Original Post
                            </a>
                          </div>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Registration CTA */}
                {(event.registrationUrl || event.sourceUrl) && (
                  <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="p-6 text-center">
                      <h3 className="font-semibold mb-2">Ready to Participate?</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Don't miss out on this amazing opportunity!
                      </p>
                      <Button 
                        onClick={handleRegister}
                        className="w-full"
                        data-testid="button-register-cta"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Register Now
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <h3 className="text-2xl font-semibold mb-4" data-testid="text-not-found-title">Event not found</h3>
              <p className="text-muted-foreground" data-testid="text-not-found-description">
                The requested event could not be found or may have been removed.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
