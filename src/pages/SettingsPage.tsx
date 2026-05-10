import { useEffect, useState } from "react";
import { Bell, Globe, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { fetchAppSettings, saveAppSettings } from "@/lib/restaurant-data";

const defaultNotifications = {
  new_orders: true,
  low_stock_alerts: true,
  new_reservations: true,
  customer_reviews: true,
};

const SettingsPage = () => {
  const [loading, setLoading] = useState(true);
  const [restaurantName, setRestaurantName] = useState("RestaurantOS");
  const [currencyCode, setCurrencyCode] = useState("GHS");
  const [currencySymbol, setCurrencySymbol] = useState("GHs");
  const [timezone, setTimezone] = useState("Atlantic/Reykjavik");
  const [language, setLanguage] = useState("en");
  const [notifications, setNotifications] = useState(defaultNotifications);
  const { toast } = useToast();

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      setLoading(true);
      const settings = await fetchAppSettings();

      if (!settings) return;

      setRestaurantName(settings.restaurant_name);
      setCurrencyCode(settings.currency_code);
      setCurrencySymbol(settings.currency_symbol);
      setTimezone(settings.timezone);
      setLanguage(settings.language);
      setNotifications({
        ...defaultNotifications,
        ...(settings.notifications || {}),
      });
    } catch (error) {
      console.error("Error loading settings:", error);
      toast({
        title: "Settings unavailable",
        description: "Could not load app settings from Supabase.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    try {
      await saveAppSettings({
        id: 1,
        restaurant_name: restaurantName.trim() || "RestaurantOS",
        currency_code: currencyCode.trim() || "GHS",
        currency_symbol: currencySymbol.trim() || "GHs",
        timezone: timezone.trim() || "Atlantic/Reykjavik",
        language: language.trim() || "en",
        notifications,
      });

      toast({
        title: "Settings saved",
        description: "Your app settings are now stored in Supabase.",
      });
    } catch (error) {
      console.error("Error saving settings:", error);
      toast({
        title: "Save failed",
        description: "The settings could not be saved.",
        variant: "destructive",
      });
    }
  }

  function toggleNotification(key: keyof typeof defaultNotifications) {
    setNotifications((current) => ({
      ...current,
      [key]: !current[key],
    }));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Settings</h2>
          <p className="text-sm text-muted-foreground">Store restaurant preferences in the database.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={loading}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          Save Settings
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
              <Globe className="h-5 w-5 text-accent-foreground" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">General</h3>
              <p className="text-xs text-muted-foreground">Restaurant identity and locale</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-foreground">Restaurant Name</label>
              <input
                value={restaurantName}
                onChange={(event) => setRestaurantName(event.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-foreground">Currency Code</label>
                <input
                  value={currencyCode}
                  onChange={(event) => setCurrencyCode(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Currency Symbol</label>
                <input
                  value={currencySymbol}
                  onChange={(event) => setCurrencySymbol(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-foreground">Timezone</label>
                <input
                  value={timezone}
                  onChange={(event) => setTimezone(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Language</label>
                <input
                  value={language}
                  onChange={(event) => setLanguage(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
              <Bell className="h-5 w-5 text-accent-foreground" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Notifications</h3>
              <p className="text-xs text-muted-foreground">Choose what the admin sees</p>
            </div>
          </div>

          <div className="space-y-3">
            {[
              ["new_orders", "New orders"],
              ["low_stock_alerts", "Low stock alerts"],
              ["new_reservations", "New reservations"],
              ["customer_reviews", "Customer reviews"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center justify-between">
                <span className="text-sm text-foreground">{label}</span>
                <button
                  type="button"
                  onClick={() => toggleNotification(key as keyof typeof defaultNotifications)}
                  className={`relative h-6 w-10 rounded-full transition-colors ${notifications[key as keyof typeof defaultNotifications] ? "bg-primary" : "bg-muted"}`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-primary-foreground transition-all ${notifications[key as keyof typeof defaultNotifications] ? "right-1" : "left-1"}`}
                  />
                </button>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
              <Shield className="h-5 w-5 text-accent-foreground" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Security</h3>
              <p className="text-xs text-muted-foreground">Managed through Supabase Auth</p>
            </div>
          </div>

          <div className="rounded-lg bg-accent p-3 text-sm text-muted-foreground">
            Password resets, authentication rules, and user access are controlled in Supabase Authentication.
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
