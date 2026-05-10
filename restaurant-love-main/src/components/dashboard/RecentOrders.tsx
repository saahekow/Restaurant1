import { cn } from "@/lib/utils";

const orders = [
  { id: "#ORD-2847", customer: "Sarah Johnson", item: "Classic Burger", qty: 2, amount: "GH₵24.50", status: "Completed" },
  { id: "#ORD-2846", customer: "Mike Anderson", item: "Margherita Pizza", qty: 1, amount: "GH₵18.00", status: "Pending" },
  { id: "#ORD-2845", customer: "Emily Davis", item: "Caesar Salad", qty: 3, amount: "GH₵36.00", status: "Completed" },
  { id: "#ORD-2844", customer: "David Wilson", item: "Spaghetti Carbonara", qty: 1, amount: "GH₵22.00", status: "Cancelled" },
  { id: "#ORD-2843", customer: "Lisa Brown", item: "Grilled Salmon", qty: 2, amount: "GH₵54.00", status: "Completed" },
];

const statusStyles: Record<string, string> = {
  Completed: "text-success",
  Pending: "text-warning",
  Cancelled: "text-destructive",
};

const RecentOrders = () => {
  return (
    <div className="bg-card rounded-xl p-5 border border-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Recent Orders</h3>
        <button className="text-sm text-primary font-medium hover:underline">View All</button>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-muted-foreground">
            <th className="text-left pb-3 font-medium">Order ID</th>
            <th className="text-left pb-3 font-medium">Customer</th>
            <th className="text-left pb-3 font-medium">Menu Item</th>
            <th className="text-left pb-3 font-medium">Quantity</th>
            <th className="text-left pb-3 font-medium">Amount</th>
            <th className="text-left pb-3 font-medium">Status</th>
            <th className="text-left pb-3 font-medium">Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-border last:border-0">
              <td className="py-3 font-semibold text-foreground">{order.id}</td>
              <td className="py-3 text-foreground">{order.customer}</td>
              <td className="py-3 text-muted-foreground">{order.item}</td>
              <td className="py-3 text-muted-foreground">{order.qty}</td>
              <td className="py-3 text-foreground font-medium">{order.amount}</td>
              <td className={cn("py-3 font-medium", statusStyles[order.status])}>{order.status}</td>
              <td className="py-3">
                <button className="text-primary font-medium hover:underline">
                  {order.status === "Pending" ? "Manage" : "View"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RecentOrders;
