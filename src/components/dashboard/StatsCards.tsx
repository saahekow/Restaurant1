import { ShoppingBag, DollarSign, Users, CalendarClock } from "lucide-react";

const stats = [
  { icon: ShoppingBag, label: "Total Orders", value: "2,847", change: "+12.5%", color: "bg-accent text-accent-foreground" },
  { icon: DollarSign, label: "Total Revenue", value: "GH₵84,562", change: "+8.2%", color: "bg-accent text-accent-foreground" },
  { icon: Users, label: "Total Customers", value: "1,284", change: "+15.3%", color: "bg-accent text-accent-foreground" },
  { icon: CalendarClock, label: "Active Reservations", value: "142", change: "Live", color: "bg-accent text-accent-foreground", live: true },
];

const StatsCards = () => {
  return (
    <div className="grid grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div key={stat.label} className="bg-card rounded-xl p-5 border border-border">
          <div className="flex items-center justify-between mb-3">
            <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${stat.live ? "bg-success/10 text-success" : "text-success"}`}>
              {stat.change}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mb-1">{stat.label}</p>
          <p className="text-2xl font-bold text-foreground">{stat.value}</p>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
