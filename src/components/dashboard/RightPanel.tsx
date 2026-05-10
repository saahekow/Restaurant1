import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CalendarClock, CheckCircle, Star, UserPlus } from "lucide-react";
import {
  fetchDashboardSnapshot,
  formatMoney,
  ReviewRecord,
} from "@/lib/restaurant-data";

const RightPanel = () => {
  const [snapshot, setSnapshot] = useState<Awaited<ReturnType<typeof fetchDashboardSnapshot>> | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPanel() {
      try {
        const data = await fetchDashboardSnapshot();
        if (!cancelled) {
          setSnapshot(data);
        }
      } catch (error) {
        console.error("Error loading right panel:", error);
      }
    }

    loadPanel();

    return () => {
      cancelled = true;
    };
  }, []);

  const trendingItems = (snapshot?.menuItems ?? [])
    .slice()
    .sort((left, right) => Number(right.rating || 0) - Number(left.rating || 0))
    .slice(0, 3);

  const latestReviews = (snapshot?.reviews ?? []).slice(0, 2);

  const activities = useMemo(() => {
    const items: Array<{ icon: typeof CheckCircle; color: string; bg: string; title: string; time: string }> = [];

    const latestOrder = snapshot?.orders[0];
    if (latestOrder) {
      items.push({
        icon: CheckCircle,
        color: "text-success",
        bg: "bg-success/10",
        title: `Newest order from ${latestOrder.customerName}`,
        time: new Date(latestOrder.createdAt).toLocaleString(),
      });
    }

    const latestReservation = snapshot?.reservations[0];
    if (latestReservation) {
      items.push({
        icon: CalendarClock,
        color: "text-info",
        bg: "bg-info/10",
        title: `Reservation for ${latestReservation.guest_name}`,
        time: new Date(latestReservation.reserved_for).toLocaleString(),
      });
    }

    const lowStock = (snapshot?.inventoryItems ?? []).find(
      (item) => Number(item.stock) <= Number(item.reorder_level),
    );
    if (lowStock) {
      items.push({
        icon: AlertTriangle,
        color: "text-warning",
        bg: "bg-warning/10",
        title: `Low stock: ${lowStock.name}`,
        time: `${lowStock.stock} ${lowStock.unit} remaining`,
      });
    }

    const newestCustomer = snapshot?.customers[0];
    if (newestCustomer) {
      items.push({
        icon: UserPlus,
        color: "text-primary",
        bg: "bg-primary/10",
        title: `Customer profile: ${newestCustomer.name}`,
        time: new Date(newestCustomer.joinedAt).toLocaleDateString(),
      });
    }

    return items;
  }, [snapshot]);

  return (
    <aside className="sticky top-0 h-screen w-72 space-y-6 overflow-y-auto border-l border-border bg-card p-5">
      <div>
        <h3 className="mb-3 font-semibold text-foreground">Top Menu Items</h3>
        <div className="space-y-3">
          {trendingItems.length === 0 ? (
            <div className="rounded-xl border border-border bg-secondary/40 p-4 text-sm text-muted-foreground">
              Add menu items to see live recommendations here.
            </div>
          ) : (
            trendingItems.map((item) => (
              <div key={item.id} className="overflow-hidden rounded-xl border border-border">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.name} className="h-28 w-full object-cover" />
                ) : (
                  <div className="flex h-28 items-center justify-center bg-secondary text-sm text-muted-foreground">
                    No image
                  </div>
                )}
                <div className="p-3">
                  <p className="text-sm font-semibold text-foreground">{item.name}</p>
                  <div className="mt-1 flex items-center justify-between">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                      <span className="font-medium text-foreground">{Number(item.rating || 0).toFixed(1)}</span>
                    </div>
                    <span className="text-sm font-bold text-primary">{formatMoney(Number(item.price || 0))}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-semibold text-foreground">Recent Activity</h3>
        <div className="space-y-3">
          {activities.length === 0 ? (
            <div className="rounded-xl border border-border bg-secondary/40 p-4 text-sm text-muted-foreground">
              Activity will appear once your tables have data.
            </div>
          ) : (
            activities.map((activity, index) => (
              <div key={`${activity.title}-${index}`} className="flex items-start gap-3">
                <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${activity.bg}`}>
                  <activity.icon className={`h-4 w-4 ${activity.color}`} />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{activity.title}</p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-semibold text-foreground">Customer Reviews</h3>
        <div className="space-y-3">
          {latestReviews.length === 0 ? (
            <div className="rounded-xl border border-border bg-secondary/40 p-4 text-sm text-muted-foreground">
              Reviews will show here when they exist in the `reviews` table.
            </div>
          ) : (
            latestReviews.map((review) => <ReviewCard key={review.id} review={review} />)
          )}
        </div>
      </div>
    </aside>
  );
};

function ReviewCard({ review }: { review: ReviewRecord }) {
  return (
    <div className="rounded-xl bg-secondary p-3">
      <div className="mb-2 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
          {review.customer_name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)}
        </div>
        <span className="text-sm font-medium text-foreground">{review.customer_name}</span>
        <div className="ml-auto flex">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className={`h-3 w-3 ${index < review.rating ? "fill-warning text-warning" : "text-border"}`}
            />
          ))}
        </div>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">{review.review_text}</p>
    </div>
  );
}

export default RightPanel;
