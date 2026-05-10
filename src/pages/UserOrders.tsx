import { useEffect, useState } from "react";
import { Clock3, CreditCard, MapPin, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  fetchCustomerOrders,
  formatDateTime,
  formatMoney,
  formatPaymentMethod,
  formatServiceMode,
  statusTone,
  CustomerOrderRecord,
} from "@/lib/restaurant-data";
import { cn } from "@/lib/utils";

const UserOrders = () => {
  const [orders, setOrders] = useState<CustomerOrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      setLoading(true);
      setOrders(await fetchCustomerOrders());
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast({
        title: "Orders unavailable",
        description: "We could not load your order history.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-border bg-card px-6 py-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Order Timeline
            </p>
            <h2 className="mt-2 text-3xl font-black text-foreground">My Orders</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Track every checkout, payment mode, and dine-in request you have sent to the restaurant.
            </p>
          </div>

          <button
            onClick={loadOrders}
            className="rounded-2xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            Refresh Orders
          </button>
        </div>
      </section>

      {loading ? (
        <div className="rounded-[24px] border border-border bg-card py-16 text-center text-muted-foreground">
          Loading your orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-border bg-card py-16 text-center">
          <Package className="mx-auto h-12 w-12 text-muted-foreground" />
          <p className="mt-4 text-muted-foreground">No orders yet. Start ordering from the menu.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="rounded-[24px] border border-border bg-card p-5 shadow-sm">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-secondary-foreground">
                      #{order.id.slice(0, 8)}
                    </span>
                    <span className={cn("rounded-full px-3 py-1 text-xs font-semibold capitalize", statusTone(order.status))}>
                      {order.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      <Clock3 className="h-4 w-4" />
                      {formatDateTime(order.created_at)}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {formatServiceMode(order.service_mode)}
                      {order.table_number ? ` • Table ${order.table_number}` : ""}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      {formatPaymentMethod(order.payment_method)}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-secondary px-4 py-3 text-right">
                  <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Total</p>
                  <p className="mt-1 text-2xl font-black text-foreground">{formatMoney(Number(order.total || 0))}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
                <div className="space-y-3">
                  {order.items.map((item, index) => (
                    <div
                      key={`${order.id}-${index}`}
                      className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-foreground">{item.qty}x {item.name}</p>
                        <p className="text-muted-foreground">{formatMoney(Number(item.price || 0))} each</p>
                      </div>
                      <span className="font-semibold text-foreground">
                        {formatMoney(Number(item.price || 0) * Number(item.qty || 0))}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 rounded-2xl border border-border bg-background p-4 text-sm">
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Order for</p>
                    <p className="mt-1 font-semibold text-foreground">{order.customer_name || "Customer"}</p>
                    {order.customer_phone && (
                      <p className="text-muted-foreground">{order.customer_phone}</p>
                    )}
                  </div>

                  {order.transfer_reference && (
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Transfer Reference</p>
                      <p className="mt-1 font-medium text-foreground">{order.transfer_reference}</p>
                    </div>
                  )}

                  {order.notes && (
                    <div>
                      <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Notes</p>
                      <p className="mt-1 leading-6 text-foreground">{order.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserOrders;
