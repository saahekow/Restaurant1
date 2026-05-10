import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import UserLayout from "@/components/dashboard/UserLayout";
import { supabase } from "@/integrations/supabase/client";
import Customers from "@/pages/Customers";
import DashboardHome from "@/pages/DashboardHome";
import Inventory from "@/pages/Inventory";
import ForgotPassword from "@/pages/ForgotPassword";
import Login from "@/pages/Login";
import MenuManagement from "@/pages/MenuManagement";
import NotFound from "@/pages/NotFound";
import Orders from "@/pages/Orders";
import Reports from "@/pages/Reports";
import Reservations from "@/pages/Reservations";
import ResetPassword from "@/pages/ResetPassword";
import Reviews from "@/pages/Reviews";
import ResendVerification from "@/pages/ResendVerification";
import SettingsPage from "@/pages/SettingsPage";
import Signup from "@/pages/Signup";
import Staff from "@/pages/Staff";
import UserMenu from "@/pages/UserMenu";
import UserOrders from "@/pages/UserOrders";

const queryClient = new QueryClient();

const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center text-muted-foreground">
    Loading...
  </div>
);

const ErrorScreen = ({ title, message }) => (
  <div className="min-h-screen flex items-center justify-center p-6">
    <div className="max-w-md rounded-xl border border-border bg-card p-6 text-center">
      <h2 className="text-xl font-bold text-foreground">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
    </div>
  </div>
);

const withTimeout = (promise, label, timeoutMs = 20000) =>
  Promise.race([
    promise,
    new Promise((_, reject) => {
      window.setTimeout(() => {
        reject(new Error(`${label} timed out after ${timeoutMs}ms`));
      }, timeoutMs);
    }),
  ]);

const ProtectedRoute = ({ children }) => {
  const [session, setSession] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    const resolveSession = async (currentSession) => {
      if (!active) return;
      setSession(currentSession ? "auth" : "none");
      setErrorMessage("");
    };

    const failSession = (error) => {
      console.error("ProtectedRoute session check failed:", error);
      if (!active) return;
      setErrorMessage(error instanceof Error ? error.message : "Unknown auth error");
      setSession("error");
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      resolveSession(currentSession);
    });

    withTimeout(supabase.auth.getSession(), "Session lookup")
      .then(({ data: { session: currentSession } }) => {
        resolveSession(currentSession);
      })
      .catch(failSession);

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (session === "loading") return <LoadingScreen />;
  if (session === "error") {
    return (
      <ErrorScreen
        title="Authentication Check Failed"
        message={`The app could not verify your sign-in session. ${errorMessage || "Check Supabase connectivity and refresh the page."}`}
      />
    );
  }
  if (session === "none") return <Navigate to="/login" replace />;
  return children;
};

const AdminRoute = ({ children }) => {
  const [state, setState] = useState("loading");

  useEffect(() => {
    let active = true;

    const checkAdmin = async (session) => {
      if (!session) {
        if (!active) return;
        setState("unauth");
        return;
      }

      try {
        const { data, error } = await withTimeout(
          supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", session.user.id)
            .eq("role", "admin")
            .maybeSingle(),
          "Admin role check",
        );

        if (error) {
          throw error;
        }

        if (!active) return;
        setState(data ? "admin" : "denied");
      } catch (error) {
        console.error("AdminRoute role check failed:", error);
        if (!active) return;
        setState("denied");
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      await checkAdmin(session);
    });

    withTimeout(supabase.auth.getSession(), "Admin session lookup")
      .then(async ({ data: { session } }) => {
        await checkAdmin(session);
      })
      .catch((error) => {
        console.error("AdminRoute session lookup failed:", error);
        if (!active) return;
        setState("denied");
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (state === "loading") return <LoadingScreen />;
  if (state === "unauth") return <Navigate to="/login" replace />;
  if (state === "denied") return <Navigate to="/user/menu" replace />;
  return children;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/resend-verification" element={<ResendVerification />} />

          <Route
            path="/user"
            element={
              <ProtectedRoute>
                <UserLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/user/menu" replace />} />
            <Route path="menu" element={<UserMenu />} />
            <Route path="orders" element={<UserOrders />} />
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route
            element={
              <AdminRoute>
                <DashboardLayout />
              </AdminRoute>
            }
          >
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
