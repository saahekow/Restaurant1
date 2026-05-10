import { Bell, Shield, Globe, CreditCard } from "lucide-react";

const SettingsPage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Settings</h2>
        <p className="text-sm text-muted-foreground">Manage your restaurant preferences</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-card rounded-xl border border-border p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center"><Globe className="w-5 h-5 text-accent-foreground" /></div>
            <div>
              <h3 className="font-semibold text-foreground">General</h3>
              <p className="text-xs text-muted-foreground">Restaurant name, timezone, language</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-foreground">Restaurant Name</label>
              <input defaultValue="RestaurantOS" className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Currency</label>
              <input defaultValue="GH₵ (Ghana Cedis)" className="w-full mt-1 px-3 py-2 rounded-lg border border-border bg-background text-sm" />
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center"><Bell className="w-5 h-5 text-accent-foreground" /></div>
            <div>
              <h3 className="font-semibold text-foreground">Notifications</h3>
              <p className="text-xs text-muted-foreground">Configure alerts and notifications</p>
            </div>
          </div>
          <div className="space-y-3">
            {["New orders", "Low stock alerts", "New reservations", "Customer reviews"].map((n) => (
              <label key={n} className="flex items-center justify-between">
                <span className="text-sm text-foreground">{n}</span>
                <div className="w-10 h-6 bg-primary rounded-full relative cursor-pointer"><div className="w-4 h-4 bg-primary-foreground rounded-full absolute right-1 top-1" /></div>
              </label>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center"><Shield className="w-5 h-5 text-accent-foreground" /></div>
            <div>
              <h3 className="font-semibold text-foreground">Security</h3>
              <p className="text-xs text-muted-foreground">Password and access settings</p>
            </div>
          </div>
          <button className="px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-secondary transition-colors">Change Password</button>
          <button className="px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-secondary transition-colors ml-2">Enable 2FA</button>
        </div>

        <div className="bg-card rounded-xl border border-border p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center"><CreditCard className="w-5 h-5 text-accent-foreground" /></div>
            <div>
              <h3 className="font-semibold text-foreground">Billing</h3>
              <p className="text-xs text-muted-foreground">Plan and payment details</p>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-accent">
            <p className="text-sm font-medium text-foreground">Current Plan: <span className="text-primary">Free</span></p>
            <p className="text-xs text-muted-foreground mt-1">Upgrade to unlock all features</p>
          </div>
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">Upgrade Plan</button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
