import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";

import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Analyze from "@/pages/analyze";
import Analyses from "@/pages/analyses";
import AnalysisDetail from "@/pages/analysis-detail";
import Palettes from "@/pages/palettes";
import PaletteDetail from "@/pages/palette-detail";
import Recommendations from "@/pages/recommendations";
import Profile from "@/pages/profile";
import AdminDashboard from "@/pages/admin";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

// Protected Route Component
function ProtectedRoute({ component: Component, adminOnly = false }: { component: React.ComponentType<any>, adminOnly?: boolean }) {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  if (adminOnly && !isAdmin) {
    return <Redirect to="/dashboard" />;
  }

  return <Component />;
}

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        
        <Route path="/dashboard">
          {() => <ProtectedRoute component={Dashboard} />}
        </Route>
        
        <Route path="/analyze">
          {() => <ProtectedRoute component={Analyze} />}
        </Route>
        
        <Route path="/analyses">
          {() => <ProtectedRoute component={Analyses} />}
        </Route>
        
        <Route path="/analyses/:id">
          {() => <ProtectedRoute component={AnalysisDetail} />}
        </Route>

        <Route path="/palettes">
          {() => <ProtectedRoute component={Palettes} />}
        </Route>
        
        <Route path="/palettes/:id">
          {() => <ProtectedRoute component={PaletteDetail} />}
        </Route>
        
        <Route path="/recommendations">
          {() => <ProtectedRoute component={Recommendations} />}
        </Route>
        
        <Route path="/profile">
          {() => <ProtectedRoute component={Profile} />}
        </Route>
        
        <Route path="/admin">
          {() => <ProtectedRoute adminOnly component={AdminDashboard} />}
        </Route>

        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
