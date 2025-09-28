import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRoute, useLocation } from 'wouter';
import { 
  Calendar, MapPin, Users, ExternalLink, CheckCircle, X, 
  Eye, Edit, Trash2, MoreVertical, LogIn, Settings,
  Clock, AlertTriangle, Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import Layout from '@/components/Layout';
import { api, type Event } from '@/lib/api';
import { useAuth, authenticatedApiRequest } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

type LoginFormData = z.infer<typeof loginSchema>;

// Override the API methods to use authenticated requests
const adminApi = {
  async login(email: string, password: string) {
    const response = await authenticatedApiRequest('POST', '/api/auth/login', { email, password });
    return response.json();
  },
  
  async getPendingEvents() {
    const response = await authenticatedApiRequest('GET', '/api/admin/events/pending');
    return response.json();
  },
  
  async getAllEvents(filters: any = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, value?.toString() || '');
      }
    });
    const response = await authenticatedApiRequest('GET', `/api/admin/events?${params}`);
    return response.json();
  },
  
  async approveEvent(id: string) {
    const response = await authenticatedApiRequest('POST', `/api/admin/events/${id}/approve`);
    return response.json();
  },
  
  async rejectEvent(id: string, reason?: string) {
    const response = await authenticatedApiRequest('POST', `/api/admin/events/${id}/reject`, { reason });
    return response.json();
  },
  
  async verifyEvent(id: string) {
    const response = await authenticatedApiRequest('POST', `/api/admin/events/${id}/verify`);
    return response.json();
  },
  
  async bulkApprove(eventIds: string[]) {
    const response = await authenticatedApiRequest('POST', '/api/admin/events/bulk-approve', { eventIds });
    return response.json();
  },
  
  async bulkReject(eventIds: string[], reason?: string) {
    const response = await authenticatedApiRequest('POST', '/api/admin/events/bulk-reject', { eventIds, reason });
    return response.json();
  }
};

function LoginForm() {
  const { login } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const loginMutation = useMutation({
    mutationFn: (data: LoginFormData) => adminApi.login(data.email, data.password),
    onSuccess: (data) => {
      login(data.token, data.user);
      toast({
        title: "Login successful",
        description: "Welcome to the admin panel",
      });
      setLocation('/admin');
    },
    onError: (error: any) => {
      toast({
        title: "Login failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  return (
    <Layout>
      <div className="max-w-md mx-auto px-4 py-16">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold flex items-center justify-center">
              <Shield className="w-6 h-6 mr-2 text-primary" />
              Admin Login
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input 
                          type="email"
                          placeholder="admin@example.com"
                          {...field}
                          data-testid="input-admin-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input 
                          type="password"
                          placeholder="••••••••"
                          {...field}
                          data-testid="input-admin-password"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={loginMutation.isPending}
                  data-testid="button-admin-login"
                >
                  {loginMutation.isPending ? 'Signing in...' : 'Sign In'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

function EventRow({ event, isSelected, onSelect, onAction }: {
  event: Event;
  isSelected: boolean;
  onSelect: (checked: boolean) => void;
  onAction: (action: string, eventId: string) => void;
}) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status: string, verified: boolean) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'upcoming':
        return verified ? 
          <Badge className="bg-green-100 text-green-800">Verified</Badge> :
          <Badge className="bg-blue-100 text-blue-800">Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <TableRow className={isSelected ? 'bg-muted/50' : ''}>
      <TableCell>
        <Checkbox 
          checked={isSelected}
          onCheckedChange={onSelect}
          data-testid={`checkbox-event-${event.id}`}
        />
      </TableCell>
      <TableCell className="font-medium max-w-xs">
        <div className="truncate" title={event.title} data-testid={`text-event-title-${event.id}`}>
          {event.title}
        </div>
      </TableCell>
      <TableCell data-testid={`text-event-organizer-${event.id}`}>
        {event.organizerName}
      </TableCell>
      <TableCell data-testid={`text-event-date-${event.id}`}>
        {formatDate(event.startDatetime)}
      </TableCell>
      <TableCell data-testid={`text-event-city-${event.id}`}>
        {event.city}
      </TableCell>
      <TableCell>
        {getStatusBadge(event.status, event.verified)}
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" data-testid={`button-actions-${event.id}`}>
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onAction('view', event.id)}>
              <Eye className="w-4 h-4 mr-2" />
              View Details
            </DropdownMenuItem>
            {event.status === 'pending' && (
              <>
                <DropdownMenuItem onClick={() => onAction('approve', event.id)}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onAction('verify', event.id)}>
                  <Shield className="w-4 h-4 mr-2" />
                  Approve & Verify
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onAction('reject', event.id)}>
                  <X className="w-4 h-4 mr-2" />
                  Reject
                </DropdownMenuItem>
              </>
            )}
            {event.status === 'upcoming' && !event.verified && (
              <DropdownMenuItem onClick={() => onAction('verify', event.id)}>
                <Shield className="w-4 h-4 mr-2" />
                Verify Event
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}

function EventsTable({ events, title, isLoading }: {
  events: Event[];
  title: string;
  isLoading: boolean;
}) {
  const [selectedEvents, setSelectedEvents] = useState<Set<string>>(new Set());
  const [rejectReason, setRejectReason] = useState('');
  const [showBulkReject, setShowBulkReject] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const approveEventMutation = useMutation({
    mutationFn: adminApi.approveEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/events'] });
      toast({
        title: "Event approved",
        description: "The event has been approved and is now live.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Approval failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const rejectEventMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => adminApi.rejectEvent(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/events'] });
      toast({
        title: "Event rejected",
        description: "The event has been rejected.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Rejection failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const verifyEventMutation = useMutation({
    mutationFn: adminApi.verifyEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/events'] });
      toast({
        title: "Event verified",
        description: "The event has been verified and approved.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Verification failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const bulkApproveMutation = useMutation({
    mutationFn: adminApi.bulkApprove,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/events'] });
      setSelectedEvents(new Set());
      toast({
        title: "Bulk approval completed",
        description: `${data.approved} events approved successfully.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Bulk approval failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const bulkRejectMutation = useMutation({
    mutationFn: ({ eventIds, reason }: { eventIds: string[]; reason?: string }) => 
      adminApi.bulkReject(eventIds, reason),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/events'] });
      setSelectedEvents(new Set());
      setShowBulkReject(false);
      setRejectReason('');
      toast({
        title: "Bulk rejection completed",
        description: `${data.rejected} events rejected successfully.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Bulk rejection failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedEvents(new Set(events.map(e => e.id)));
    } else {
      setSelectedEvents(new Set());
    }
  };

  const handleSelectEvent = (eventId: string, checked: boolean) => {
    const newSelected = new Set(selectedEvents);
    if (checked) {
      newSelected.add(eventId);
    } else {
      newSelected.delete(eventId);
    }
    setSelectedEvents(newSelected);
  };

  const handleAction = (action: string, eventId: string) => {
    switch (action) {
      case 'approve':
        approveEventMutation.mutate(eventId);
        break;
      case 'reject':
        rejectEventMutation.mutate({ id: eventId });
        break;
      case 'verify':
        verifyEventMutation.mutate(eventId);
        break;
      case 'view':
        window.open(`/events/${eventId}`, '_blank');
        break;
    }
  };

  const handleBulkApprove = () => {
    bulkApproveMutation.mutate(Array.from(selectedEvents));
  };

  const handleBulkReject = () => {
    bulkRejectMutation.mutate({
      eventIds: Array.from(selectedEvents),
      reason: rejectReason
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{title}</CardTitle>
          {selectedEvents.size > 0 && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">
                {selectedEvents.size} selected
              </span>
              <Button 
                size="sm" 
                onClick={handleBulkApprove}
                disabled={bulkApproveMutation.isPending}
                data-testid="button-bulk-approve"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve Selected
              </Button>
              <Dialog open={showBulkReject} onOpenChange={setShowBulkReject}>
                <DialogTrigger asChild>
                  <Button 
                    size="sm" 
                    variant="destructive"
                    data-testid="button-bulk-reject"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Reject Selected
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Reject Events</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <p>Are you sure you want to reject {selectedEvents.size} events?</p>
                    <Textarea
                      placeholder="Reason for rejection (optional)"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      data-testid="textarea-reject-reason"
                    />
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setShowBulkReject(false)}>
                        Cancel
                      </Button>
                      <Button 
                        variant="destructive" 
                        onClick={handleBulkReject}
                        disabled={bulkRejectMutation.isPending}
                        data-testid="button-confirm-bulk-reject"
                      >
                        {bulkRejectMutation.isPending ? 'Rejecting...' : 'Reject Events'}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-4 w-4" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No events found
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox 
                    checked={selectedEvents.size === events.length && events.length > 0}
                    onCheckedChange={handleSelectAll}
                    data-testid="checkbox-select-all"
                  />
                </TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Organizer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((event) => (
                <EventRow
                  key={event.id}
                  event={event}
                  isSelected={selectedEvents.has(event.id)}
                  onSelect={(checked) => handleSelectEvent(event.id, checked)}
                  onAction={handleAction}
                />
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminPanel() {
  const { isAuthenticated, user } = useAuth();
  const [match, params] = useRoute('/admin/:tab?');
  const activeTab = params?.tab || 'pending';

  const { data: pendingData, isLoading: pendingLoading } = useQuery({
    queryKey: ['/api/admin/events/pending'],
    queryFn: () => adminApi.getPendingEvents(),
    enabled: isAuthenticated,
  });

  const { data: allEventsData, isLoading: allEventsLoading } = useQuery({
    queryKey: ['/api/admin/events', { status: '' }],
    queryFn: () => adminApi.getAllEvents({ status: '' }),
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return <LoginForm />;
  }

  const pendingEvents = pendingData?.events || [];
  const allEvents = allEventsData?.events || [];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" data-testid="text-admin-title">Admin Panel</h1>
          <p className="text-muted-foreground" data-testid="text-admin-description">
            Welcome back, {user?.name || user?.email}. Manage event submissions and moderation.
          </p>
        </div>

        <Tabs value={activeTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pending" data-testid="tab-pending">
              Pending Events ({pendingEvents.length})
            </TabsTrigger>
            <TabsTrigger value="all" data-testid="tab-all">
              All Events ({allEvents.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <EventsTable
              events={pendingEvents}
              title="Pending Events"
              isLoading={pendingLoading}
            />
          </TabsContent>

          <TabsContent value="all">
            <EventsTable
              events={allEvents}
              title="All Events"
              isLoading={allEventsLoading}
            />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
