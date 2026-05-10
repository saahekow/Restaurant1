import { useEffect, useMemo, useState } from "react";
import { BarChart3, CalendarClock, DollarSign, ShoppingBag, Star, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useToast } from "@/hooks/use-toast";
import {
  fetchDashboardSnapshot,
  formatDateTime,
  formatMoney,
  statusTone,
} from "@/lib/restaurant-data";
import { cn } from "@/lib/utils";

const categoryColors = [
  "hsl(24 90% 50%)",
  "hsl(217 91% 60%)",
  "hsl(173 80% 40%)",
  "hsl(38 92% 50%)",
  "hsl(262 83% 58%)",
];

const DashboardHome = () => {
  const [snapshot, setSnapshot] = useState<Awaited<ReturnType<typeof fetchDashboardSnapshot>> | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      setSnapshot(await fetchDashboardSnapshot());
    } catch (error) {
      console.error("Error loading dashboard:", error);
      toast({
        title: "Dashboard unavailable",
        description: "The admin dashboard could not load from Supabase.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  const stats = useMemo(() => {
    const orders = snapshot?.orders ?? [];
    const customers = snapshot?.customers ?? [];
    const reservations = snapshot?.reservations ?? [];
    const reviews = snapshot?.reviews ?? [];

    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const averageRating =
      reviews.length > 0
        ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length
        : 0;

    return [
      {
        label: "Total Orders",
        value: orders.length.toLocaleString(),
        icon: ShoppingBag,
        helper: "Live from customer_orders",
      },
      {
        label: "Total Revenue",
        value: formatMoney(totalRevenue),
        icon: DollarSign,
        helper: "Based on completed and pending order totals",
      },
      {
        label: "Customers",
        value: customers.length.toLocaleString(),
        icon: Users,
        helper: "Profiles in your database",
      },
      {
        label: "Reservations",
        value: reservations.length.toLocaleString(),
        icon: CalendarClock,
        helper: "Rows in reservations",
      },
      {
        label: "Reviews",
        value: reviews.length.toLocaleString(),
        icon: Star,
        helper: "Rows in reviews",
      },
      {
        label: "Average Rating",
        value: averageRating ? averageRating.toFixed(1) : "0.0",
        icon: BarChart3,
        helper: "Computed from customer reviews",
      },
    ];
  }, [snapshot]);

  const dailyRevenue = useMemo(() => {
    const today = new Date();
    const points = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));

      return {
        key: date.toISOString().slice(0, 10),
        day: date.toLocaleDateString("en-GB", { weekday: "short" }),
        revenue: 0,
        orders: 0,
      };
    });

    const pointMap = new Map(points.map((point) => [point.key, point]));

    (snapshot?.orders ?? []).forEach((order) => {
      const key = new Date(order.createdAt).toISOString().slice(0, 10);
      const point = pointMap.get(key);

      if (!point) return;

      point.revenue += Number(order.total || 0);
      point.orders += 1;
    });

    return points;
  }, [snapshot]);

  const topCategories = useMemo(() => {
    const categoryMap = new Map<string, number>();

    (snapshot?.menuItems ?? []).forEach((item) => {
      const key = item.category || "Uncategorized";
      categoryMap.set(key, (categoryMap.get(key) ?? 0) + 1);
    });

    return Array.from(categoryMap.entries())
      .map(([name, value], index) => ({
        name,
        value,
        color: categoryColors[index % categoryColors.length],
      }))
      .sort((left, right) => right.value - left.value)
      .slice(0, 5);
  }, [snapshot]);

  const orderStatusData = useMemo(() => {
    const counts = new Map<string, number>();

    (snapshot?.orders ?? []).forEach((order) => {
      const key = order.status || "unknown";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });

    const total = Array.from(counts.values()).reduce((sum, value) => sum + value, 0) || 1;

    return Array.from(counts.entries()).map(([label, value]) => ({
      label,
      value,
      percent: Math.round((value / total) * 100),
    }));
  }, [snapshot]);

  const recentOrders = (snapshot?.orders ?? []).slice(0, 6);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
        <p className="text-sm text-muted-foreground">
          Real-time admin data pulled from your Supabase tables.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="mt-2 text-xs text-muted-foreground">{stat.helper}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4">
            <h3 className="font-semibold text-foreground">Revenue Overview</h3>
            <p className="text-xs text-muted-foreground">Last 7 days from customer orders</p>
          </div>

          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={dailyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(value) => `${Math.round(value / 1000)}k`} tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(value: number) => formatMoney(Number(value))} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="hsl(24 90% 50%)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4">
            <h3 className="font-semibold text-foreground">Orders This Week</h3>
            <p className="text-xs text-muted-foreground">Daily order volume from the database</p>
          </div>

          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={dailyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="orders" fill="hsl(24 90% 50%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 font-semibold text-foreground">Top Menu Categories</h3>

          {topCategories.length === 0 ? (
            <p className="text-sm text-muted-foreground">Add menu items to see category breakdown.</p>
          ) : (
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={topCategories}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={80}
                    label={({ percent }) => `${((percent || 0) * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {topCategories.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="space-y-2">
                {topCategories.map((item) => (
                  <div key={item.name} className="flex items-center gap-2 text-sm">
                    <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: item.color }} />
                    <span className="text-muted-foreground">{item.name}</span>
                    <span className="font-medium text-foreground">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 font-semibold text-foreground">Order Status Distribution</h3>

          {orderStatusData.length === 0 ? (
            <p className="text-sm text-muted-foreground">Orders will appear here once customers start ordering.</p>
          ) : (
            <div className="space-y-4">
              {orderStatusData.map((item) => (
                <div key={item.label}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="capitalize text-muted-foreground">{item.label}</span>
                    <span className="font-medium text-foreground">{item.percent}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-foreground">Recent Orders</h3>
            <p className="text-xs text-muted-foreground">Newest customer orders from Supabase</p>
          </div>
          <button
            onClick={loadDashboard}
            className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:bg-secondary"
          >
            Refresh
          </button>
        </div>

        {loading && !snapshot ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Loading dashboard data...</p>
        ) : recentOrders.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="pb-3 text-left font-medium">Order</th>
                  <th className="pb-3 text-left font-medium">Customer</th>
                  <th className="pb-3 text-left font-medium">Items</th>
                  <th className="pb-3 text-left font-medium">Amount</th>
                  <th className="pb-3 text-left font-medium">Created</th>
                  <th className="pb-3 text-left font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-border last:border-0">
                    <td className="py-3 font-semibold text-foreground">#{order.id.slice(0, 8)}</td>
                    <td className="py-3 text-foreground">{order.customerName}</td>
                    <td className="py-3 text-muted-foreground">
                      {order.items.map((item) => `${item.qty}x ${item.name}`).join(", ")}
                    </td>
                    <td className="py-3 font-medium text-foreground">{formatMoney(order.total)}</td>
                    <td className="py-3 text-muted-foreground">{formatDateTime(order.createdAt)}</td>
                    <td className="py-3">
                      <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium capitalize", statusTone(order.status))}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardHome;
