import { Calendar, MapPin, Users, ExternalLink, CheckCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'wouter';
import type { Event } from '@/lib/api';

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDateRange = () => {
    const start = formatDate(event.startDatetime);
    if (event.endDatetime) {
      const end = formatDate(event.endDatetime);
      return start === end ? start : `${start} - ${end}`;
    }
    return start;
  };

  const getTags = () => {
    if (!event.tags) return [];
    return event.tags.split(',').map(tag => tag.trim()).filter(Boolean);
  };

  const handleRegister = () => {
    const url = event.registrationUrl || event.sourceUrl;
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const isPending = event.status === 'pending';

  return (
    <Card className={`event-card transition-all hover:shadow-md ${isPending ? 'opacity-75' : ''}`} data-testid={`card-event-${event.id}`}>
      <CardContent className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-3">
              <h3 className="text-lg font-semibold text-card-foreground" data-testid={`text-title-${event.id}`}>
                {event.title}
              </h3>
              <div className="flex items-center space-x-2">
                {event.verified && (
                  <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100" data-testid={`badge-verified-${event.id}`}>
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                )}
                {isPending && (
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800" data-testid={`badge-pending-${event.id}`}>
                    <Clock className="w-3 h-3 mr-1" />
                    Pending Details
                  </Badge>
                )}
                {getTags().slice(0, 2).map((tag, index) => (
                  <Badge key={index} variant="outline" data-testid={`badge-tag-${event.id}-${index}`}>
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-2" data-testid={`text-date-${event.id}`}>
                <Calendar className="w-4 h-4" />
                <span>{formatDateRange()}</span>
              </div>
              <div className="flex items-center space-x-2" data-testid={`text-city-${event.id}`}>
                <MapPin className="w-4 h-4" />
                <span>{event.city}</span>
              </div>
              <div className="flex items-center space-x-2" data-testid={`text-organizer-${event.id}`}>
                <Users className="w-4 h-4" />
                <span>{event.organizerName}</span>
              </div>
            </div>
            
            {event.description && (
              <p className="text-muted-foreground mb-4" data-testid={`text-description-${event.id}`}>
                {event.description.length > 120 
                  ? `${event.description.substring(0, 120)}...` 
                  : event.description
                }
              </p>
            )}
            
            <div className="flex items-center space-x-2 text-sm">
              {event.prize && (
                <>
                  <span className="text-muted-foreground">Prize Pool:</span>
                  <span className="font-medium text-green-600" data-testid={`text-prize-${event.id}`}>{event.prize}</span>
                  <span className="text-muted-foreground">•</span>
                </>
              )}
              {event.format && (
                <span className="text-muted-foreground capitalize" data-testid={`text-format-${event.id}`}>
                  {event.format}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row lg:flex-col space-y-2 sm:space-y-0 sm:space-x-3 lg:space-x-0 lg:space-y-2">
            {!isPending && (event.registrationUrl || event.sourceUrl) ? (
              <Button 
                onClick={handleRegister}
                className="w-full sm:w-auto"
                data-testid={`button-register-${event.id}`}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Register Now
              </Button>
            ) : (
              <Button 
                variant="secondary" 
                disabled
                className="w-full sm:w-auto"
                data-testid={`button-notify-${event.id}`}
              >
                <Clock className="w-4 h-4 mr-2" />
                Notify Me
              </Button>
            )}
            
            <Link href={`/events/${event.id}`}>
              <Button 
                variant="outline" 
                className="w-full sm:w-auto"
                data-testid={`button-details-${event.id}`}
              >
                View Details
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
