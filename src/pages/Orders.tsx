import { useEffect, useMemo, useState } from "react";
import { Filter, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  fetchOrderSummaries,
  formatDateTime,
  formatMoney,
  formatPaymentMethod,
  formatServiceMode,
  OrderSummary,
  statusTone,
  updateOrderStatus,
} from "@/lib/restaurant-data";
import { cn } from "@/lib/utils";

const Orders = () => {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      setLoading(true);
      setOrders(await fetchOrderSummaries());
    } catch (error) {
      console.error("Error loading orders:", error);
      toast({
        title: "Orders unavailable",
        description: "Could not load customer orders from Supabase.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(orderId: string, nextStatus: string) {
    try {
      await updateOrderStatus(orderId, nextStatus);
      toast({
        title: "Status updated",
        description: `Order status changed to ${nextStatus}.`,
      });
      await loadOrders();
    } catch (error) {
      console.error("Error updating order status:", error);
      toast({
        title: "Update failed",
        description: "The order status could not be changed.",
        variant: "destructive",
      });
    }
  }

  const filteredOrders = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesQuery =
        !normalizedQuery ||
        order.customerName.toLowerCase().includes(normalizedQuery) ||
        order.items.some((item) => item.name.toLowerCase().includes(normalizedQuery)) ||
        order.id.toLowerCase().includes(normalizedQuery);

      const matchesStatus = statusFilter === "all" || order.status === statusFilter;

      return matchesQuery && matchesStatus;
    });
  }, [orders, query, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Orders</h2>
          <p className="text-sm text-muted-foreground">Real orders coming from the `customer_orders` table.</p>
        </div>
        <button
          onClick={loadOrders}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Refresh
        </button>
      </div>

      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            placeholder="Search by customer, item, or order id..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full rounded-lg border border-border bg-card py-2 pl-10 pr-4 text-sm"
          />
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="bg-transparent py-2 text-sm text-foreground outline-none"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="preparing">Preparing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {loading ? (
          <p className="py-12 text-center text-sm text-muted-foreground">Loading orders...</p>
        ) : filteredOrders.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">No matching orders found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="p-4 text-left font-medium text-muted-foreground">Order ID</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Customer</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Service</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Payment</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Items</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Amount</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Created</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Status</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                    <td className="p-4 font-semibold text-foreground">#{order.id.slice(0, 8)}</td>
                    <td className="p-4">
                      <p className="font-medium text-foreground">{order.customerName}</p>
                      <p className="text-xs text-muted-foreground">{order.customerEmail || "No email saved"}</p>
                      {order.customerPhone && (
                        <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
                      )}
                    </td>
                    <td className="p-4 text-muted-foreground">
                      <p>{formatServiceMode(order.serviceMode)}</p>
                      {order.tableNumber && (
                        <p className="text-xs">Table {order.tableNumber}</p>
                      )}
                    </td>
                    <td className="p-4 text-muted-foreground">
                      <p>{formatPaymentMethod(order.paymentMethod)}</p>
                      {order.transferReference && (
                        <p className="text-xs">Ref: {order.transferReference}</p>
                      )}
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {order.items.map((item) => `${item.qty}x ${item.name}`).join(", ")}
                      {order.notes && (
                        <p className="mt-1 text-xs text-foreground/80">Note: {order.notes}</p>
                      )}
                    </td>
                    <td className="p-4 font-medium text-foreground">{formatMoney(order.total)}</td>
                    <td className="p-4 text-muted-foreground">{formatDateTime(order.createdAt)}</td>
                    <td className="p-4">
                      <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium capitalize", statusTone(order.status))}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <select
                        value={order.status}
                        onChange={(event) => handleStatusChange(order.id, event.target.value)}
                        className="rounded-lg border border-border bg-background px-2 py-1 text-sm"
                      >
                        <option value="pending">Pending</option>
                        <option value="preparing">Preparing</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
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

export default Orders;
