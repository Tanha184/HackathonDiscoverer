import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import EventDetail from "@/pages/EventDetail";
import SubmitEvent from "@/pages/SubmitEvent";
import AdminPanel from "@/pages/AdminPanel";
import Alerts from "@/pages/Alerts";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/events/:id" component={EventDetail} />
      <Route path="/submit" component={SubmitEvent} />
      <Route path="/admin" component={AdminPanel} />
      <Route path="/admin/:tab" component={AdminPanel} />
      <Route path="/alerts" component={Alerts} />
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
