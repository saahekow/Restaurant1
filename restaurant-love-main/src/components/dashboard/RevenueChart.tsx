import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const data = [
  { day: "Mon", income: 12000, expenses: 9000 },
  { day: "Tue", income: 11000, expenses: 10000 },
  { day: "Wed", income: 14000, expenses: 10500 },
  { day: "Thu", income: 13500, expenses: 11000 },
  { day: "Fri", income: 18000, expenses: 12000 },
  { day: "Sat", income: 22000, expenses: 14000 },
  { day: "Sun", income: 19000, expenses: 13000 },
];

const RevenueChart = () => {
  return (
    <div className="bg-card rounded-xl p-5 border border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Revenue Overview</h3>
        <select className="text-xs border border-border rounded-lg px-3 py-1.5 bg-card text-muted-foreground">
          <option>Last 7 days</option>
        </select>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" />
          <XAxis dataKey="day" tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="income" stroke="hsl(24 90% 50%)" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="expenses" stroke="hsl(220 10% 70%)" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueChart;
