import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import UserLayout from "@/components/dashboard/UserLayout";
import DashboardHome from "@/pages/DashboardHome";
import Orders from "@/pages/Orders";
import Customers from "@/pages/Customers";
import MenuManagement from "@/pages/MenuManagement";
import Inventory from "@/pages/Inventory";
import Reservations from "@/pages/Reservations";
import Staff from "@/pages/Staff";
import Reviews from "@/pages/Reviews";
import Reports from "@/pages/Reports";
import SettingsPage from "@/pages/SettingsPage";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import UserMenu from "@/pages/UserMenu";
import UserOrders from "@/pages/UserOrders";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<null | "loading" | "auth" | "none">("loading");

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session ? "auth" : "none");
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session ? "auth" : "none");
    });
    return () => subscription.unsubscribe();
  }, []);

  if (session === "loading") return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (session === "none") return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<"loading" | "admin" | "denied" | "unauth">("loading");

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session) {
        setState("unauth");
        return;
      }
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "admin")
        .maybeSingle();
      setState(data ? "admin" : "denied");
    });
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        setState("unauth");
        return;
      }
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "admin")
        .maybeSingle();
      setState(data ? "admin" : "denied");
    });
    return () => subscription.unsubscribe();
  }, []);

  if (state === "loading") return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading...</div>;
  if (state === "unauth") return <Navigate to="/login" replace />;
  if (state === "denied") return <Navigate to="/user/menu" replace />;
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Auth pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Customer dashboard */}
          <Route path="/user" element={<ProtectedRoute><UserLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/user/menu" replace />} />
            <Route path="menu" element={<UserMenu />} />
            <Route path="orders" element={<UserOrders />} />
          </Route>

          {/* Root redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Admin dashboard */}
          <Route element={<AdminRoute><DashboardLayout /></AdminRoute>}>
            <Route path="/admin" element={<DashboardHome />} />
            <Route path="/admin/orders" element={<Orders />} />
            <Route path="/admin/customers" element={<Customers />} />
            <Route path="/admin/menu" element={<MenuManagement />} />
            <Route path="/admin/inventory" element={<Inventory />} />
            <Route path="/admin/reservations" element={<Reservations />} />
            <Route path="/admin/staff" element={<Staff />} />
            <Route path="/admin/reviews" element={<Reviews />} />
            <Route path="/admin/reports" element={<Reports />} />
            <Route path="/admin/settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
