import { useEffect, useMemo, useState } from "react";
import { Mail, Phone, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  CustomerSummary,
  fetchCustomerSummaries,
  formatDateOnly,
  formatMoney,
} from "@/lib/restaurant-data";

const Customers = () => {
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    try {
      setLoading(true);
      setCustomers(await fetchCustomerSummaries());
    } catch (error) {
      console.error("Error loading customers:", error);
      toast({
        title: "Customers unavailable",
        description: "Could not load profiles and order totals from Supabase.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  const filteredCustomers = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) return customers;

    return customers.filter((customer) =>
      [customer.name, customer.email || "", customer.phone || ""]
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );
  }, [customers, query]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Customers</h2>
          <p className="text-sm text-muted-foreground">Live customer summaries from profiles and orders.</p>
        </div>
        <button
          onClick={loadCustomers}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Refresh
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          placeholder="Search customers..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full rounded-lg border border-border bg-card py-2 pl-10 pr-4 text-sm"
        />
      </div>

      {loading ? (
        <div className="rounded-xl border border-border bg-card py-12 text-center text-muted-foreground">
          Loading customers...
        </div>
      ) : filteredCustomers.length === 0 ? (
        <div className="rounded-xl border border-border bg-card py-12 text-center text-muted-foreground">
          No customers found yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredCustomers.map((customer) => (
            <div key={customer.userId} className="rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
                  {customer.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div>
                  <p className="font-semibold text-foreground">{customer.name}</p>
                  <p className="text-xs text-muted-foreground">Joined {formatDateOnly(customer.joinedAt)}</p>
                </div>
              </div>

              <div className="mb-4 space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-3.5 w-3.5" />
                  <span>{customer.email || "No email stored in profile"}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{customer.phone || "No phone stored"}</span>
                </div>
              </div>

              <div className="flex justify-between border-t border-border pt-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Orders: </span>
                  <span className="font-semibold text-foreground">{customer.orderCount}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Spent: </span>
                  <span className="font-semibold text-primary">{formatMoney(customer.totalSpent)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Customers;
