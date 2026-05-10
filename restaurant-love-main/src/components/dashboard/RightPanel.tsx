import { Star, CheckCircle, CalendarClock, AlertTriangle, UserPlus } from "lucide-react";
import burgerImg from "@/assets/burger.jpg";
import pizzaImg from "@/assets/pizza.jpg";
import sushiImg from "@/assets/sushi.jpg";

const trendingItems = [
  { name: "Premium Burger", rating: 4.8, reviews: 124, price: "GH₵16.99", img: burgerImg },
  { name: "Italian Pizza", rating: 4.9, reviews: 98, price: "GH₵18.50", img: pizzaImg },
  { name: "Sushi Platter", rating: 4.7, reviews: 86, price: "GH₵24.99", img: sushiImg },
];

const activities = [
  { icon: CheckCircle, color: "text-success", bg: "bg-success/10", title: "Order #2847 completed", time: "2 minutes ago" },
  { icon: CalendarClock, color: "text-info", bg: "bg-info/10", title: "New reservation for 4 people", time: "15 minutes ago" },
  { icon: AlertTriangle, color: "text-warning", bg: "bg-warning/10", title: "Low stock alert: Tomatoes", time: "1 hour ago" },
  { icon: UserPlus, color: "text-primary", bg: "bg-primary/10", title: "New customer registered", time: "3 hours ago" },
];

const reviews = [
  { name: "Sarah Johnson", rating: 5, text: "Amazing food and great service! The burger was perfectly cooked." },
  { name: "Mike Anderson", rating: 4, text: "Great atmosphere and delicious pizza. Will definitely come back!" },
];

const RightPanel = () => {
  return (
    <aside className="w-72 border-l border-border bg-card p-5 h-screen sticky top-0 overflow-y-auto space-y-6">
      {/* Trending Menu Items */}
      <div>
        <h3 className="font-semibold text-foreground mb-3">Trending Menu Items</h3>
        <div className="space-y-3">
          {trendingItems.map((item) => (
            <div key={item.name} className="rounded-xl overflow-hidden border border-border">
              <img src={item.img} alt={item.name} className="w-full h-28 object-cover" />
              <div className="p-3">
                <p className="font-semibold text-sm text-foreground">{item.name}</p>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="w-3.5 h-3.5 fill-warning text-warning" />
                    <span className="font-medium text-foreground">{item.rating}</span>
                    <span>({item.reviews})</span>
                  </div>
                  <span className="font-bold text-primary text-sm">{item.price}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h3 className="font-semibold text-foreground mb-3">Recent Activity</h3>
        <div className="space-y-3">
          {activities.map((a, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className={`w-8 h-8 rounded-lg ${a.bg} flex items-center justify-center flex-shrink-0`}>
                <a.icon className={`w-4 h-4 ${a.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{a.title}</p>
                <p className="text-xs text-muted-foreground">{a.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Reviews */}
      <div>
        <h3 className="font-semibold text-foreground mb-3">Customer Reviews</h3>
        <div className="space-y-3">
          {reviews.map((r, i) => (
            <div key={i} className="p-3 rounded-xl bg-secondary">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                  {r.name.split(" ").map(n => n[0]).join("")}
                </div>
                <span className="text-sm font-medium text-foreground">{r.name}</span>
                <div className="flex ml-auto">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className={`w-3 h-3 ${j < r.rating ? "fill-warning text-warning" : "text-border"}`} />
                  ))}
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{r.text}</p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default RightPanel;
