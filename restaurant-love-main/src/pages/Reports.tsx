import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const revenueData = [
  { month: "Sep", revenue: 52000 }, { month: "Oct", revenue: 58000 }, { month: "Nov", revenue: 63000 },
  { month: "Dec", revenue: 71000 }, { month: "Jan", revenue: 78000 }, { month: "Feb", revenue: 84562 },
];

const ordersData = [
  { month: "Sep", orders: 1800 }, { month: "Oct", orders: 2100 }, { month: "Nov", orders: 2300 },
  { month: "Dec", orders: 2500 }, { month: "Jan", orders: 2700 }, { month: "Feb", orders: 2847 },
];

const Reports = () => {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Reports</h2>
        <p className="text-sm text-muted-foreground">Analytics and business insights</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-card rounded-xl border border-border p-4">
          <p className="text-sm text-muted-foreground">Monthly Revenue</p>
          <p className="text-2xl font-bold text-foreground">GH₵84,562</p>
          <p className="text-xs text-success mt-1">+8.2% vs last month</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <p className="text-sm text-muted-foreground">Monthly Orders</p>
          <p className="text-2xl font-bold text-foreground">2,847</p>
          <p className="text-xs text-success mt-1">+12.5% vs last month</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <p className="text-sm text-muted-foreground">Avg Order Value</p>
          <p className="text-2xl font-bold text-foreground">GH₵29.70</p>
          <p className="text-xs text-destructive mt-1">-2.1% vs last month</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4">
          <p className="text-sm text-muted-foreground">Customer Satisfaction</p>
          <p className="text-2xl font-bold text-foreground">4.5/5</p>
          <p className="text-xs text-success mt-1">+0.2 vs last month</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="font-semibold text-foreground mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="hsl(24 90% 50%)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="font-semibold text-foreground mb-4">Orders Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={ordersData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="orders" fill="hsl(24 90% 50%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Reports;
