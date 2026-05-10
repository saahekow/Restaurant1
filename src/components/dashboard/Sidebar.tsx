import { 
  LayoutDashboard, ShoppingBag, Users, UtensilsCrossed, 
  Package, CalendarClock, UserCog, Star, BarChart3, Settings 
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NavLink } from "react-router-dom";
import { useLocation } from "react-router-dom";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/admin" },
  { icon: ShoppingBag, label: "Orders", path: "/admin/orders" },
  { icon: Users, label: "Customers", path: "/admin/customers" },
  { icon: UtensilsCrossed, label: "Menu Management", path: "/admin/menu" },
  { icon: Package, label: "Inventory", path: "/admin/inventory" },
  { icon: CalendarClock, label: "Reservations", path: "/admin/reservations" },
  { icon: UserCog, label: "Staff", path: "/admin/staff" },
  { icon: Star, label: "Reviews", path: "/admin/reviews" },
  { icon: BarChart3, label: "Reports", path: "/admin/reports" },
  { icon: Settings, label: "Settings", path: "/admin/settings" },
];

const Sidebar = () => {
  const location = useLocation();

  return (
    <aside className="w-56 bg-card border-r border-border flex flex-col h-screen sticky top-0 flex-shrink-0">
      <div className="p-5 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
          <UtensilsCrossed className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-bold text-sm text-foreground">RestaurantOS</h1>
          <p className="text-xs text-muted-foreground">Admin Panel</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.label}
              to={item.path}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="w-4.5 h-4.5" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 m-3 mb-5 rounded-lg bg-accent">
        <p className="font-semibold text-sm text-foreground">Upgrade to Pro</p>
        <p className="text-xs text-muted-foreground mb-3">Get unlimited features</p>
        <button className="w-full py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold">
          Upgrade Now
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
