import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Layout from '@/components/Layout';
import FilterBar from '@/components/FilterBar';
import EventCard from '@/components/EventCard';
import { api } from '@/lib/api';

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentCity, setCurrentCity] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('date');
  const [page, setPage] = useState(1);

  const { data: eventsData, isLoading, error } = useQuery({
    queryKey: ['/api/events', { 
      page, 
      city: currentCity, 
      tag: selectedTags.join(','), 
      search: searchTerm,
      status: 'upcoming'
    }],
    queryFn: () => api.getEvents({ 
      page, 
      city: currentCity || undefined, 
      tag: selectedTags.length > 0 ? selectedTags.join(',') : undefined,
      search: searchTerm || undefined,
      status: 'upcoming'
    }),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1); // Reset to first page when searching
  };

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
    setPage(1);
  };

  const handleCityChange = (city: string) => {
    setCurrentCity(city);
    setPage(1);
  };

  const handleClearFilters = () => {
    setCurrentCity('');
    setSelectedTags([]);
    setSearchTerm('');
    setPage(1);
  };

  const events = eventsData?.events || [];
  const totalEvents = eventsData?.total || 0;

  return (
    <Layout>
      {/* Hero Section */}
      <section className="gradient-hero text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6" data-testid="text-hero-title">
            Discover Amazing <br className="hidden sm:block"/>Hackathons
          </h1>
          <p className="text-xl sm:text-2xl text-white/90 mb-8 max-w-3xl mx-auto" data-testid="text-hero-subtitle">
            Find and join the most exciting hackathons happening around you. Build, learn, and win with the best developers in the community.
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <form onSubmit={handleSearch} className="relative flex rounded-lg bg-white p-2 shadow-lg">
              <div className="flex-1 min-w-0">
                <Input
                  type="search"
                  placeholder="Search hackathons by name, location, or theme..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-3 text-gray-900 placeholder-gray-500 border-0 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  data-testid="input-search"
                />
              </div>
              <Button 
                type="submit"
                className="px-6 py-3 rounded-md font-medium"
                data-testid="button-search"
              >
                <Search className="w-5 h-5" />
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <FilterBar
        city={currentCity}
        tags={selectedTags}
        sortBy={sortBy}
        totalEvents={totalEvents}
        onCityChange={handleCityChange}
        onTagToggle={handleTagToggle}
        onSortChange={setSortBy}
        onClearFilters={handleClearFilters}
      />

      {/* Events List */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="text-center text-red-600" data-testid="text-error">
                Error loading events: {error.message}
              </div>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="space-y-6">
            {[...Array(5)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between space-y-4 lg:space-y-0">
                    <div className="flex-1 space-y-3">
                      <Skeleton className="h-6 w-3/4" />
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-32" />
                      </div>
                      <Skeleton className="h-16 w-full" />
                    </div>
                    <div className="flex flex-col space-y-2">
                      <Skeleton className="h-10 w-32" />
                      <Skeleton className="h-10 w-32" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : events.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <h3 className="text-2xl font-semibold mb-4" data-testid="text-no-events-title">No events found</h3>
              <p className="text-muted-foreground mb-6" data-testid="text-no-events-description">
                {searchTerm || currentCity || selectedTags.length > 0
                  ? "Try adjusting your filters to find more events."
                  : "No hackathons are currently scheduled. Check back soon!"}
              </p>
              {(searchTerm || currentCity || selectedTags.length > 0) && (
                <Button onClick={handleClearFilters} data-testid="button-clear-all-filters">
                  Clear all filters
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}

        {/* Load More / Pagination */}
        {!isLoading && events.length > 0 && events.length < totalEvents && (
          <div className="mt-12 flex justify-center">
            <Button 
              onClick={() => setPage(p => p + 1)}
              variant="outline"
              size="lg"
              data-testid="button-load-more"
            >
              Load More Events
            </Button>
          </div>
        )}
      </main>

      {/* Newsletter CTA */}
      <section className="bg-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4" data-testid="text-newsletter-title">
              Never Miss a Hackathon
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto" data-testid="text-newsletter-description">
              Get weekly updates about the latest hackathons in your area and based on your interests.
            </p>
            
            <div className="max-w-md mx-auto">
              <div className="flex rounded-lg bg-background border border-input p-1">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 bg-transparent border-0 text-foreground placeholder-muted-foreground focus:outline-none"
                  data-testid="input-newsletter-email"
                />
                <Button className="px-6 py-2 rounded-md font-medium" data-testid="button-newsletter-subscribe">
                  Subscribe
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Unsubscribe anytime. We respect your privacy.
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
