import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { LogOut, Package, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { fetchAppSettings, fetchCurrentProfile } from "@/lib/restaurant-data";
import { cn } from "@/lib/utils";

const UserLayout = () => {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("Guest");
  const [restaurantName, setRestaurantName] = useState("RestaurantOS");

  useEffect(() => {
    let active = true;

    async function loadHeader() {
      try {
        const [profile, settings] = await Promise.all([
          fetchCurrentProfile().catch(() => null),
          fetchAppSettings().catch(() => null),
        ]);

        if (!active) return;

        if (profile?.full_name) {
          setDisplayName(profile.full_name);
        }

        if (settings?.restaurant_name) {
          setRestaurantName(settings.restaurant_name);
        }
      } catch (error) {
        console.error("Error loading user layout data:", error);
      }
    }

    loadHeader();

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,hsl(var(--background))_0%,hsl(33_57%_97%)_100%)]">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary shadow-sm">
              <UtensilsCrossed className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Guest Experience
              </p>
              <h1 className="text-lg font-black text-foreground">{restaurantName}</h1>
            </div>
          </div>

          <nav className="hidden items-center gap-2 md:flex">
            <NavLink
              to="/user/menu"
              className={({ isActive }) =>
                cn(
                  "rounded-2xl px-4 py-2 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )
              }
            >
              Menu
            </NavLink>
            <NavLink
              to="/user/orders"
              className={({ isActive }) =>
                cn(
                  "rounded-2xl px-4 py-2 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )
              }
            >
              My Orders
            </NavLink>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2 md:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
                {initials || "GU"}
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{displayName}</p>
                <p className="text-xs text-muted-foreground">Customer Portal</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-2xl border border-border bg-card p-3 text-muted-foreground transition hover:bg-secondary hover:text-foreground"
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl gap-2 px-6 pb-4 md:hidden">
          <NavLink
            to="/user/menu"
            className={({ isActive }) =>
              cn(
                "flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground",
              )
            }
          >
            <ShoppingBag className="h-4 w-4" />
            Menu
          </NavLink>
          <NavLink
            to="/user/orders"
            className={({ isActive }) =>
              cn(
                "flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground",
              )
            }
          >
            <Package className="h-4 w-4" />
            Orders
          </NavLink>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default UserLayout;
