import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { Package } from "lucide-react";

interface Order {
  id: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  status: string;
  created_at: string;
}

const statusStyles: Record<string, string> = {
  pending: "text-warning bg-warning/10",
  preparing: "text-info bg-info/10",
  completed: "text-success bg-success/10",
  cancelled: "text-destructive bg-destructive/10",
};

const UserOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      const { data } = await supabase
        .from("customer_orders")
        .select("*")
        .order("created_at", { ascending: false });
      setOrders((data as unknown as Order[]) || []);
      setLoading(false);
    };
    fetchOrders();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">My Orders</h2>
        <p className="text-sm text-muted-foreground">Track your order history</p>
      </div>

      {loading ? (
        <p className="text-muted-foreground text-sm">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <Package className="w-12 h-12 text-muted-foreground mx-auto" />
          <p className="text-muted-foreground">No orders yet. Start ordering from the menu!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-card rounded-xl border border-border p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {new Date(order.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                </span>
                <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium capitalize", statusStyles[order.status] || "text-muted-foreground bg-secondary")}>
                  {order.status}
                </span>
              </div>
              <div className="space-y-1">
                {(order.items as { name: string; qty: number; price: number }[]).map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-foreground">{item.qty}x {item.name}</span>
                    <span className="text-muted-foreground">GH₵{(item.price * item.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border pt-2 flex justify-between font-bold text-foreground">
                <span>Total</span>
                <span>GH₵{Number(order.total).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserOrders;
