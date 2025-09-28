import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronDown, List, Grid, X } from 'lucide-react';

interface FilterBarProps {
  city?: string;
  tags: string[];
  sortBy: string;
  totalEvents: number;
  onCityChange: (city: string) => void;
  onTagToggle: (tag: string) => void;
  onSortChange: (sort: string) => void;
  onClearFilters: () => void;
}

const AVAILABLE_CITIES = [
  'Islamabad',
  'Lahore', 
  'Karachi',
  'Multan',
  'Peshawar',
  'Faisalabad'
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
  'Sustainability'
];

export default function FilterBar({
  city,
  tags,
  sortBy,
  totalEvents,
  onCityChange,
  onTagToggle,
  onSortChange,
  onClearFilters
}: FilterBarProps) {
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const hasActiveFilters = city || tags.length > 0;

  return (
    <section className="bg-card border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          {/* Filter Controls */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
            {/* City Filter */}
            <Select value={city || 'all'} onValueChange={(value) => onCityChange(value === 'all' ? '' : value)}>
              <SelectTrigger className="w-[180px]" data-testid="select-city-filter">
                <SelectValue placeholder="All Cities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cities</SelectItem>
                {AVAILABLE_CITIES.map((cityOption) => (
                  <SelectItem key={cityOption} value={cityOption.toLowerCase()}>
                    {cityOption}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Tag Chips */}
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_TAGS.slice(0, 4).map((tag) => {
                const isActive = tags.includes(tag.toLowerCase());
                return (
                  <Button
                    key={tag}
                    variant={isActive ? "default" : "outline"}
                    size="sm"
                    onClick={() => onTagToggle(tag.toLowerCase())}
                    className="filter-chip"
                    data-testid={`button-tag-${tag.toLowerCase().replace('/', '-')}`}
                  >
                    {tag}
                    {isActive && <X className="w-3 h-3 ml-2" />}
                  </Button>
                );
              })}
              
              {/* More Tags Dropdown */}
              <Select onValueChange={(value) => onTagToggle(value)}>
                <SelectTrigger className="w-auto px-3" data-testid="select-more-tags">
                  <span className="text-sm">+ More</span>
                </SelectTrigger>
                <SelectContent>
                  {AVAILABLE_TAGS.slice(4).map((tag) => (
                    <SelectItem key={tag} value={tag.toLowerCase()}>
                      {tag}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Sort & View Options */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">Sort by:</span>
              <Select value={sortBy} onValueChange={onSortChange}>
                <SelectTrigger className="w-[140px]" data-testid="select-sort-by">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Date</SelectItem>
                  <SelectItem value="popularity">Popularity</SelectItem>
                  <SelectItem value="recently-added">Recently Added</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center border border-input rounded-md">
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                className="rounded-l-md rounded-r-none"
                onClick={() => setViewMode('list')}
                data-testid="button-view-list"
              >
                <List className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                className="rounded-r-md rounded-l-none"
                onClick={() => setViewMode('grid')}
                data-testid="button-view-grid"
              >
                <Grid className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Active Filters */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground" data-testid="text-events-count">
              Showing {totalEvents} events
            </span>
            {hasActiveFilters && (
              <>
                <span className="text-muted-foreground">•</span>
                <Button 
                  variant="link" 
                  size="sm" 
                  onClick={onClearFilters}
                  className="p-0 h-auto text-primary hover:underline"
                  data-testid="button-clear-filters"
                >
                  Clear all filters
                </Button>
              </>
            )}
          </div>
          
          {/* Active filter badges */}
          {hasActiveFilters && (
            <div className="flex items-center space-x-2">
              {city && (
                <Badge variant="secondary" className="text-xs" data-testid={`badge-active-city-${city}`}>
                  {city}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-0 h-auto ml-1"
                    onClick={() => onCityChange('')}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              )}
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs" data-testid={`badge-active-tag-${tag}`}>
                  {tag}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-0 h-auto ml-1"
                    onClick={() => onTagToggle(tag)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
