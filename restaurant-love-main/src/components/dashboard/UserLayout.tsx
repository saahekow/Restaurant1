import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { UtensilsCrossed, LogOut, UtensilsCrossed as MenuIcon, Package } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const UserLayout = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <UtensilsCrossed className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="font-bold text-foreground">RestaurantOS</h1>
          </div>

          <nav className="flex items-center gap-1">
            <NavLink
              to="/user/menu"
              className={({ isActive }) =>
                cn("px-4 py-2 rounded-lg text-sm font-medium transition-colors", isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary")
              }
            >
              Menu
            </NavLink>
            <NavLink
              to="/user/orders"
              className={({ isActive }) =>
                cn("px-4 py-2 rounded-lg text-sm font-medium transition-colors", isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary")
              }
            >
              My Orders
            </NavLink>
            <button onClick={handleLogout} className="ml-3 p-2 rounded-lg text-muted-foreground hover:bg-secondary transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-6">
        <Outlet />
      </main>
    </div>
  );
};

export default UserLayout;
