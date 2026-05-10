import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { fetchAppSettings, fetchProfiles, ProfileRecord } from "@/lib/restaurant-data";

const Header = () => {
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [restaurantName, setRestaurantName] = useState("RestaurantOS");

  useEffect(() => {
    let cancelled = false;

    async function loadHeader() {
      const [{ data: authData }, profiles, settings] = await Promise.all([
        supabase.auth.getUser(),
        fetchProfiles().catch(() => []),
        fetchAppSettings().catch(() => null),
      ]);

      if (cancelled) return;

      const userId = authData.user?.id;
      const currentProfile = profiles.find((entry) => entry.user_id === userId) ?? null;

      setProfile(currentProfile);
      if (settings?.restaurant_name) {
        setRestaurantName(settings.restaurant_name);
      }
    }

    loadHeader();

    return () => {
      cancelled = true;
    };
  }, []);

  const displayName = profile?.full_name || profile?.email || "Admin";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex items-center justify-between px-6 py-4">
      <div>
        <h2 className="text-xl font-bold text-foreground">Admin Console</h2>
        <p className="text-sm text-muted-foreground">{restaurantName}</p>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative rounded-lg p-2 transition-colors hover:bg-secondary">
          <Bell className="h-5 w-5 text-muted-foreground" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
        </button>

        <div className="flex items-center gap-3 border-l border-border pl-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary">
            {initials || "AD"}
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{displayName}</p>
            <p className="text-xs text-muted-foreground">Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
