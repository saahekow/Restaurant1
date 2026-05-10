import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useToast } from "@/hooks/use-toast";
import { fetchDashboardSnapshot, formatMoney } from "@/lib/restaurant-data";

const Reports = () => {
  const [snapshot, setSnapshot] = useState<Awaited<ReturnType<typeof fetchDashboardSnapshot>> | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadReports();
  }, []);

  async function loadReports() {
    try {
      setLoading(true);
      setSnapshot(await fetchDashboardSnapshot());
    } catch (error) {
      console.error("Error loading reports:", error);
      toast({
        title: "Reports unavailable",
        description: "Could not load reporting data from Supabase.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  const monthlyData = useMemo(() => {
    const monthMap = new Map<string, { month: string; revenue: number; orders: number }>();

    (snapshot?.orders ?? []).forEach((order) => {
      const date = new Date(order.createdAt);
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const month = date.toLocaleDateString("en-GB", { month: "short" });
      const current = monthMap.get(key) ?? { month, revenue: 0, orders: 0 };
      current.revenue += Number(order.total || 0);
      current.orders += 1;
      monthMap.set(key, current);
    });

    return Array.from(monthMap.values()).slice(-6);
  }, [snapshot]);

  const totalRevenue = (snapshot?.orders ?? []).reduce((sum, order) => sum + order.total, 0);
  const totalOrders = snapshot?.orders.length ?? 0;
  const averageOrderValue = totalOrders ? totalRevenue / totalOrders : 0;
  const averageRating =
    snapshot && snapshot.reviews.length
      ? snapshot.reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / snapshot.reviews.length
      : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Reports</h2>
          <p className="text-sm text-muted-foreground">Live analytics based on your Supabase records.</p>
        </div>
        <button
          onClick={loadReports}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Revenue</p>
          <p className="text-2xl font-bold text-foreground">{formatMoney(totalRevenue)}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Orders</p>
          <p className="text-2xl font-bold text-foreground">{totalOrders.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Avg Order Value</p>
          <p className="text-2xl font-bold text-foreground">{formatMoney(averageOrderValue)}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Customer Satisfaction</p>
          <p className="text-2xl font-bold text-foreground">{averageRating.toFixed(1)}/5</p>
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-border bg-card py-12 text-center text-muted-foreground">
          Loading reports...
        </div>
      ) : monthlyData.length === 0 ? (
        <div className="rounded-xl border border-border bg-card py-12 text-center text-muted-foreground">
          Reports will appear once your tables have order data.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 font-semibold text-foreground">Revenue Trend</h3>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(value) => `${Math.round(value / 1000)}k`} tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(value: number) => formatMoney(Number(value))} />
                <Line type="monotone" dataKey="revenue" stroke="hsl(24 90% 50%)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 font-semibold text-foreground">Orders Trend</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="orders" fill="hsl(24 90% 50%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
