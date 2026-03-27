import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { setBaseUrl } from "@workspace/api-client-react";
import NotFound from "@/pages/not-found";

// Pages
import { Landing } from "./pages/public/Landing";
import { OrderForm } from "./pages/public/OrderForm";
import { AdminLogin } from "./pages/admin/Login";
import { Dashboard } from "./pages/admin/Dashboard";
import { OrderDetail } from "./pages/admin/OrderDetail";
import { Muhasebe } from "./pages/admin/Muhasebe";
import { Vitrin } from "./pages/admin/Vitrin";
import { Crm } from "./pages/admin/Crm";
import { Ayarlar } from "./pages/admin/Ayarlar";
import { AdminLayout } from "./components/layout/AdminLayout";

// Production'da Render.com API'sine yönlendir
if (import.meta.env.VITE_API_URL) {
  setBaseUrl(import.meta.env.VITE_API_URL);
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AdminRoutes() {
  return (
    <AdminLayout>
      <Switch>
        <Route path="/admin" component={Dashboard} />
        <Route path="/admin/siparis/:id" component={OrderDetail} />
        <Route path="/admin/muhasebe" component={Muhasebe} />
        <Route path="/admin/vitrin" component={Vitrin} />
        <Route path="/admin/crm" component={Crm} />
        <Route path="/admin/ayarlar" component={Ayarlar} />
        <Route component={NotFound} />
      </Switch>
    </AdminLayout>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Landing} />
      <Route path="/siparis" component={OrderForm} />
      
      {/* Admin Login Route (No Layout) */}
      <Route path="/admin/login" component={AdminLogin} />

      {/* Nested Admin Routes using nested path prefix */}
      <Route path="/admin/:rest*">
        {() => <AdminRoutes />}
      </Route>
      <Route path="/admin">
        {() => <AdminRoutes />}
      </Route>

      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
