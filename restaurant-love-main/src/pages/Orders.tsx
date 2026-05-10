import { cn } from "@/lib/utils";
import { ShoppingBag, Search, Filter } from "lucide-react";

const orders = [
  { id: "#ORD-2847", customer: "Sarah Johnson", item: "Classic Burger", qty: 2, amount: "GH₵24.50", status: "Completed", date: "Feb 26, 2026" },
  { id: "#ORD-2846", customer: "Mike Anderson", item: "Margherita Pizza", qty: 1, amount: "GH₵18.00", status: "Pending", date: "Feb 26, 2026" },
  { id: "#ORD-2845", customer: "Emily Davis", item: "Caesar Salad", qty: 3, amount: "GH₵36.00", status: "Completed", date: "Feb 25, 2026" },
  { id: "#ORD-2844", customer: "David Wilson", item: "Spaghetti Carbonara", qty: 1, amount: "GH₵22.00", status: "Cancelled", date: "Feb 25, 2026" },
  { id: "#ORD-2843", customer: "Lisa Brown", item: "Grilled Salmon", qty: 2, amount: "GH₵54.00", status: "Completed", date: "Feb 24, 2026" },
  { id: "#ORD-2842", customer: "James Taylor", item: "Chicken Wings", qty: 4, amount: "GH₵32.00", status: "Completed", date: "Feb 24, 2026" },
  { id: "#ORD-2841", customer: "Anna White", item: "Fish & Chips", qty: 1, amount: "GH₵19.50", status: "Pending", date: "Feb 23, 2026" },
  { id: "#ORD-2840", customer: "Robert Kim", item: "Steak Dinner", qty: 2, amount: "GH₵78.00", status: "Completed", date: "Feb 23, 2026" },
];

const statusStyles: Record<string, string> = {
  Completed: "text-success bg-success/10",
  Pending: "text-warning bg-warning/10",
  Cancelled: "text-destructive bg-destructive/10",
};

const Orders = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Orders</h2>
          <p className="text-sm text-muted-foreground">Manage and track all customer orders</p>
        </div>
        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">+ New Order</button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input placeholder="Search orders..." className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-card text-sm" />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm text-muted-foreground bg-card">
          <Filter className="w-4 h-4" /> Filter
        </button>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="text-left p-4 font-medium text-muted-foreground">Order ID</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Customer</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Menu Item</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Qty</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Amount</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                <td className="p-4 font-semibold text-foreground">{o.id}</td>
                <td className="p-4 text-foreground">{o.customer}</td>
                <td className="p-4 text-muted-foreground">{o.item}</td>
                <td className="p-4 text-muted-foreground">{o.qty}</td>
                <td className="p-4 font-medium text-foreground">{o.amount}</td>
                <td className="p-4 text-muted-foreground">{o.date}</td>
                <td className="p-4">
                  <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", statusStyles[o.status])}>{o.status}</span>
                </td>
                <td className="p-4">
                  <button className="text-primary font-medium hover:underline text-sm">View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Orders;
