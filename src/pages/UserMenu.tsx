import { useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Banknote,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Store,
  Truck,
  X,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  createCustomerOrder,
  fetchCurrentProfile,
  fetchMenuItems,
  formatMoney,
  MenuItemRecord,
  PaymentMethod,
  ServiceMode,
} from "@/lib/restaurant-data";

interface CartItem extends MenuItemRecord {
  qty: number;
}

const CART_STORAGE_KEY = "restaurantos-user-cart";

const initialCheckout = {
  customerName: "",
  customerPhone: "",
  serviceMode: "dine_in" as ServiceMode,
  paymentMethod: "cash" as PaymentMethod,
  tableNumber: "",
  transferReference: "",
  notes: "",
};

const UserMenu = () => {
  const [menuItems, setMenuItems] = useState<MenuItemRecord[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [checkout, setCheckout] = useState(initialCheckout);
  const deferredQuery = useDeferredValue(searchQuery);
  const { toast } = useToast();

  useEffect(() => {
    loadMenu();
    loadProfileDefaults();

    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        setCart(JSON.parse(raw));
      }
    } catch (error) {
      console.error("Failed to restore cart:", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  async function loadMenu() {
    try {
      setLoading(true);
      const items = await fetchMenuItems();
      setMenuItems(items.filter((item) => item.available !== false));
    } catch (error) {
      console.error("Error fetching menu items:", error);
      toast({
        title: "Menu unavailable",
        description: "We could not load the menu right now.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function loadProfileDefaults() {
    try {
      const profile = await fetchCurrentProfile();
      if (!profile) return;

      setCheckout((current) => ({
        ...current,
        customerName: profile.full_name || current.customerName,
        customerPhone: profile.phone || current.customerPhone,
      }));
    } catch (error) {
      console.error("Error loading profile defaults:", error);
    }
  }

  const categories = useMemo(() => {
    const values = new Set(menuItems.map((item) => item.category || "Specials"));
    return ["All", ...Array.from(values)];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const query = deferredQuery.trim().toLowerCase();

    return menuItems.filter((item) => {
      const matchesCategory = activeCategory === "All" || (item.category || "Specials") === activeCategory;
      const matchesQuery =
        !query ||
        [item.name, item.category || "", item.description || ""]
          .join(" ")
          .toLowerCase()
          .includes(query);

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, deferredQuery, menuItems]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);

  function addToCart(item: MenuItemRecord) {
    setCart((current) => {
      const existing = current.find((entry) => entry.id === item.id);

      if (existing) {
        return current.map((entry) =>
          entry.id === item.id ? { ...entry, qty: entry.qty + 1 } : entry,
        );
      }

      return [...current, { ...item, qty: 1 }];
    });

    toast({
      title: "Added to cart",
      description: `${item.name} is ready for checkout.`,
    });
  }

  function updateQty(id: number, delta: number) {
    setCart((current) =>
      current
        .map((entry) => (entry.id === id ? { ...entry, qty: Math.max(0, entry.qty + delta) } : entry))
        .filter((entry) => entry.qty > 0),
    );
  }

  async function handleCheckout() {
    if (cart.length === 0) return;

    if (!checkout.customerName.trim()) {
      toast({
        title: "Name required",
        description: "Please tell us who this order is for.",
        variant: "destructive",
      });
      return;
    }

    if (checkout.paymentMethod === "transfer" && !checkout.transferReference.trim()) {
      toast({
        title: "Transfer reference required",
        description: "Add a transfer reference so the admin can verify payment.",
        variant: "destructive",
      });
      return;
    }

    setPlacingOrder(true);

    try {
      await createCustomerOrder({
        items: cart.map((item) => ({
          name: item.name,
          qty: item.qty,
          price: Number(item.price),
        })),
        total: subtotal,
        notes: checkout.notes.trim() || null,
        paymentMethod: checkout.paymentMethod,
        serviceMode: checkout.serviceMode,
        customerName: checkout.customerName.trim(),
        customerPhone: checkout.customerPhone.trim() || null,
        tableNumber:
          checkout.serviceMode === "dine_in" ? checkout.tableNumber.trim() || null : null,
        transferReference:
          checkout.paymentMethod === "transfer" ? checkout.transferReference.trim() || null : null,
      });

      toast({
        title: "Order placed",
        description: `Your ${checkout.serviceMode.replace("_", " ")} order has been sent to the restaurant.`,
      });

      setCart([]);
      setShowCheckout(false);
      setShowCart(false);
      setCheckout((current) => ({
        ...initialCheckout,
        customerName: current.customerName,
        customerPhone: current.customerPhone,
      }));
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch (error) {
      console.error("Error placing order:", error);
      toast({
        title: "Checkout failed",
        description: "We could not submit the order to the restaurant.",
        variant: "destructive",
      });
    } finally {
      setPlacingOrder(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-[28px] border border-border bg-card">
        <div className="grid gap-8 px-6 py-8 md:px-8 lg:grid-cols-[1.3fr_0.9fr] lg:items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-accent-foreground">
              <Sparkles className="h-3.5 w-3.5" />
              Fresh Kitchen Experience
            </div>
            <div className="space-y-3">
              <h2 className="max-w-xl text-4xl font-black leading-tight text-foreground md:text-5xl">
                Order like a premium guest, not a spreadsheet.
              </h2>
              <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
                Browse the live menu, build a polished checkout, choose dine-in, takeaway,
                or delivery, and pay by cash or transfer with everything flowing into the
                admin dashboard.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="rounded-2xl border border-border bg-background px-4 py-3">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Live Menu</p>
                <p className="mt-1 text-lg font-bold text-foreground">{menuItems.length} dishes</p>
              </div>
              <div className="rounded-2xl border border-border bg-background px-4 py-3">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Checkout</p>
                <p className="mt-1 text-lg font-bold text-foreground">Cash or Transfer</p>
              </div>
              <div className="rounded-2xl border border-border bg-background px-4 py-3">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Service</p>
                <p className="mt-1 text-lg font-bold text-foreground">Dine-In Ready</p>
              </div>
            </div>
          </div>

          <div className="rounded-[24px] bg-[radial-gradient(circle_at_top,_hsl(24_90%_95%),_transparent_55%),linear-gradient(135deg,hsl(24_90%_50%),hsl(14_80%_44%))] p-6 text-primary-foreground shadow-[0_32px_60px_-34px_rgba(0,0,0,0.5)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-primary-foreground/70">Current Cart</p>
                <p className="mt-2 text-3xl font-black">{formatMoney(subtotal)}</p>
              </div>
              <button
                onClick={() => setShowCart(true)}
                className="relative rounded-2xl bg-white/12 p-3 transition hover:bg-white/20"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-bold text-primary">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                <div className="flex items-center gap-3">
                  <Store className="h-4 w-4" />
                  <span className="text-sm">Dine In</span>
                </div>
                <span className="text-xs uppercase tracking-[0.18em] text-primary-foreground/70">Available</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                <div className="flex items-center gap-3">
                  <Banknote className="h-4 w-4" />
                  <span className="text-sm">Cash Checkout</span>
                </div>
                <span className="text-xs uppercase tracking-[0.18em] text-primary-foreground/70">Instant</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-4 w-4" />
                  <span className="text-sm">Transfer Checkout</span>
                </div>
                <span className="text-xs uppercase tracking-[0.18em] text-primary-foreground/70">Tracked</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-[24px] border border-border bg-card px-5 py-5 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-xl">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search dishes, categories, or chef notes..."
            className="w-full rounded-2xl border border-border bg-background py-3 pl-11 pr-4 text-sm outline-none transition focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                activeCategory === category
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <div className="rounded-[24px] border border-border bg-card py-20 text-center text-muted-foreground">
          Loading the live menu...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-[24px] border border-border bg-card py-20 text-center text-muted-foreground">
          No dishes match this filter yet.
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="group overflow-hidden rounded-[24px] border border-border bg-card transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-34px_rgba(0,0,0,0.45)]"
            >
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="h-52 w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-52 items-center justify-center bg-secondary text-sm text-muted-foreground">
                  Image coming soon
                </div>
              )}

              <div className="space-y-4 p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-secondary-foreground">
                    {item.category || "Specials"}
                  </span>
                  <div className="flex items-center gap-1 text-warning">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    <span className="text-xs font-semibold text-foreground">
                      {Number(item.rating || 0).toFixed(1)}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-foreground">{item.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {item.description || "Prepared fresh and served with the restaurant's signature style."}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-2xl font-black text-primary">
                    {formatMoney(Number(item.price || 0))}
                  </span>
                  <button
                    onClick={() => addToCart(item)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                  >
                    Add
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {showCart && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            className="absolute inset-0 bg-foreground/40"
            onClick={() => setShowCart(false)}
          />
          <aside className="relative flex h-full w-full max-w-xl flex-col border-l border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <div>
                <h3 className="text-2xl font-bold text-foreground">Your Cart</h3>
                <p className="text-sm text-muted-foreground">{cartCount} item(s) ready for checkout</p>
              </div>
              <button onClick={() => setShowCart(false)} className="rounded-full p-2 hover:bg-secondary">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-6">
              {cart.length === 0 ? (
                <div className="rounded-[24px] border border-dashed border-border px-6 py-16 text-center">
                  <ShoppingBag className="mx-auto h-10 w-10 text-muted-foreground" />
                  <p className="mt-4 text-sm text-muted-foreground">Your cart is empty. Add a few dishes to continue.</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex gap-4 rounded-[24px] border border-border bg-background p-4">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-20 w-20 rounded-2xl object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-secondary text-xs text-muted-foreground">
                        No image
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="truncate font-semibold text-foreground">{item.name}</h4>
                          <p className="mt-1 text-sm text-muted-foreground">{formatMoney(Number(item.price || 0))} each</p>
                        </div>
                        <span className="text-sm font-bold text-primary">
                          {formatMoney(Number(item.price || 0) * item.qty)}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        <button
                          onClick={() => updateQty(item.id, -1)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-card hover:bg-secondary"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-foreground">{item.qty}</span>
                        <button
                          onClick={() => updateQty(item.id, 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-4 border-t border-border px-6 py-5">
              <div className="rounded-[24px] bg-secondary px-4 py-4">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatMoney(subtotal)}</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-lg font-bold text-foreground">
                  <span>Total</span>
                  <span>{formatMoney(subtotal)}</span>
                </div>
              </div>

              <button
                onClick={() => setShowCheckout(true)}
                disabled={cart.length === 0}
                className="w-full rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Proceed to Checkout
              </button>
            </div>
          </aside>
        </div>
      )}

      {showCheckout && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/50 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-bold text-foreground">Professional Checkout</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Choose service style, payment method, and send clear details to the admin team.
                </p>
              </div>
              <button onClick={() => setShowCheckout(false)} className="rounded-full p-2 hover:bg-secondary">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.92fr]">
              <div className="space-y-5">
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-foreground">Who is ordering?</label>
                  <input
                    value={checkout.customerName}
                    onChange={(event) =>
                      setCheckout((current) => ({ ...current, customerName: event.target.value }))
                    }
                    placeholder="Customer name"
                    className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                  <input
                    value={checkout.customerPhone}
                    onChange={(event) =>
                      setCheckout((current) => ({ ...current, customerPhone: event.target.value }))
                    }
                    placeholder="Phone number"
                    className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-semibold text-foreground">Service type</label>
                  <div className="grid gap-3 md:grid-cols-3">
                    {[
                      { value: "dine_in" as ServiceMode, label: "Dine In", icon: Store },
                      { value: "takeaway" as ServiceMode, label: "Takeaway", icon: ShoppingBag },
                      { value: "delivery" as ServiceMode, label: "Delivery", icon: Truck },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() =>
                          setCheckout((current) => ({ ...current, serviceMode: option.value }))
                        }
                        className={`rounded-[22px] border px-4 py-4 text-left transition ${
                          checkout.serviceMode === option.value
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-foreground hover:bg-secondary"
                        }`}
                      >
                        <option.icon className="h-4 w-4" />
                        <p className="mt-3 text-sm font-semibold">{option.label}</p>
                      </button>
                    ))}
                  </div>

                  {checkout.serviceMode === "dine_in" && (
                    <div className="rounded-[22px] border border-border bg-background px-4 py-4">
                      <label className="mb-2 block text-sm font-semibold text-foreground">
                        Table number
                      </label>
                      <input
                        value={checkout.tableNumber}
                        onChange={(event) =>
                          setCheckout((current) => ({ ...current, tableNumber: event.target.value }))
                        }
                        placeholder="Example: T-04"
                        className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-semibold text-foreground">Payment method</label>
                  <div className="grid gap-3 md:grid-cols-2">
                    {[
                      { value: "cash" as PaymentMethod, label: "Cash", icon: Banknote },
                      { value: "transfer" as PaymentMethod, label: "Transfer", icon: CreditCard },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() =>
                          setCheckout((current) => ({ ...current, paymentMethod: option.value }))
                        }
                        className={`rounded-[22px] border px-4 py-4 text-left transition ${
                          checkout.paymentMethod === option.value
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-foreground hover:bg-secondary"
                        }`}
                      >
                        <option.icon className="h-4 w-4" />
                        <p className="mt-3 text-sm font-semibold">{option.label}</p>
                      </button>
                    ))}
                  </div>

                  {checkout.paymentMethod === "transfer" && (
                    <div className="rounded-[22px] border border-border bg-background px-4 py-4">
                      <label className="mb-2 block text-sm font-semibold text-foreground">
                        Transfer reference
                      </label>
                      <input
                        value={checkout.transferReference}
                        onChange={(event) =>
                          setCheckout((current) => ({
                            ...current,
                            transferReference: event.target.value,
                          }))
                        }
                        placeholder="Reference or sender name"
                        className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-foreground">
                    Special instructions
                  </label>
                  <textarea
                    rows={4}
                    value={checkout.notes}
                    onChange={(event) =>
                      setCheckout((current) => ({ ...current, notes: event.target.value }))
                    }
                    placeholder="Allergies, table preference, delivery note, or kitchen request"
                    className="w-full rounded-[22px] border border-border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-[24px] bg-secondary p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    Checkout Summary
                  </div>

                  <div className="mt-5 space-y-3">
                    {cart.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-4 text-sm">
                        <div>
                          <p className="font-semibold text-foreground">{item.qty}x {item.name}</p>
                          <p className="text-muted-foreground">{formatMoney(Number(item.price || 0))} each</p>
                        </div>
                        <span className="font-semibold text-foreground">
                          {formatMoney(Number(item.price || 0) * item.qty)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 border-t border-border pt-4">
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Service mode</span>
                      <span className="font-medium capitalize text-foreground">
                        {checkout.serviceMode.replace("_", " ")}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-sm text-muted-foreground">
                      <span>Payment</span>
                      <span className="font-medium capitalize text-foreground">
                        {checkout.paymentMethod}
                      </span>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-lg font-black text-foreground">
                      <span>Total</span>
                      <span>{formatMoney(subtotal)}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={placingOrder || cart.length === 0}
                  className="w-full rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {placingOrder ? "Submitting order..." : "Confirm Checkout"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
