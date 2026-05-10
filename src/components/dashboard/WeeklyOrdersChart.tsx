import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const data = [
  { day: "Mon", orders: 320 },
  { day: "Tue", orders: 280 },
  { day: "Wed", orders: 350 },
  { day: "Thu", orders: 410 },
  { day: "Fri", orders: 490 },
  { day: "Sat", orders: 520 },
  { day: "Sun", orders: 380 },
];

const WeeklyOrdersChart = () => {
  return (
    <div className="bg-card rounded-xl p-5 border border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Weekly Orders</h3>
        <select className="text-xs border border-border rounded-lg px-3 py-1.5 bg-card text-muted-foreground">
          <option>This Week</option>
        </select>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
          <Tooltip />
          <Bar dataKey="orders" fill="hsl(24 90% 50%)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default WeeklyOrdersChart;
