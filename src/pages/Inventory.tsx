import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Plus, Search, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  createInventoryItem,
  fetchInventoryItems,
  inventoryStatus,
  InventoryItemRecord,
  statusTone,
} from "@/lib/restaurant-data";
import { cn } from "@/lib/utils";

const initialForm = {
  name: "",
  category: "",
  stock: "",
  unit: "",
  reorder_level: "",
};

const Inventory = () => {
  const [items, setItems] = useState<InventoryItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [query, setQuery] = useState("");
  const [formData, setFormData] = useState(initialForm);
  const { toast } = useToast();

  useEffect(() => {
    loadInventory();
  }, []);

  async function loadInventory() {
    try {
      setLoading(true);
      setItems(await fetchInventoryItems());
    } catch (error) {
      console.error("Error loading inventory:", error);
      toast({
        title: "Inventory unavailable",
        description: "Could not load inventory_items from Supabase.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateItem(event: React.FormEvent) {
    event.preventDefault();

    try {
      await createInventoryItem({
        name: formData.name.trim(),
        category: formData.category.trim() || null,
        stock: Number(formData.stock),
        unit: formData.unit.trim(),
        reorder_level: Number(formData.reorder_level),
      });

      toast({
        title: "Inventory item added",
        description: "The new stock record was saved.",
      });

      setFormData(initialForm);
      setShowAddModal(false);
      await loadInventory();
    } catch (error) {
      console.error("Error creating inventory item:", error);
      toast({
        title: "Save failed",
        description: "The inventory record could not be created.",
        variant: "destructive",
      });
    }
  }

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) return items;

    return items.filter((item) =>
      [item.name, item.category ?? "", item.unit]
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );
  }, [items, query]);

  const lowStockCount = items.filter((item) => inventoryStatus(item) === "Low Stock").length;
  const outOfStockCount = items.filter((item) => inventoryStatus(item) === "Out of Stock").length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Inventory</h2>
          <p className="text-sm text-muted-foreground">Track real stock records from the database.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Add Item
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Items</p>
          <p className="text-2xl font-bold text-foreground">{items.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Low Stock Alerts</p>
          <p className="text-2xl font-bold text-warning">{lowStockCount}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Out of Stock</p>
          <p className="text-2xl font-bold text-destructive">{outOfStockCount}</p>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          placeholder="Search inventory..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full rounded-lg border border-border bg-card py-2 pl-10 pr-4 text-sm"
        />
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-lg bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">Add Inventory Item</h3>
              <button onClick={() => setShowAddModal(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateItem} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <input
                  required
                  placeholder="Item name"
                  value={formData.name}
                  onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
                  className="rounded-lg border border-border bg-background px-3 py-2"
                />
                <input
                  placeholder="Category"
                  value={formData.category}
                  onChange={(event) => setFormData((current) => ({ ...current, category: event.target.value }))}
                  className="rounded-lg border border-border bg-background px-3 py-2"
                />
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="Current stock"
                  value={formData.stock}
                  onChange={(event) => setFormData((current) => ({ ...current, stock: event.target.value }))}
                  className="rounded-lg border border-border bg-background px-3 py-2"
                />
                <input
                  required
                  placeholder="Unit (kg, pcs, L)"
                  value={formData.unit}
                  onChange={(event) => setFormData((current) => ({ ...current, unit: event.target.value }))}
                  className="rounded-lg border border-border bg-background px-3 py-2"
                />
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="Reorder level"
                  value={formData.reorder_level}
                  onChange={(event) =>
                    setFormData((current) => ({ ...current, reorder_level: event.target.value }))
                  }
                  className="rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>

              <button className="w-full rounded-lg bg-primary py-2 font-medium text-primary-foreground">
                Save Inventory Item
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {loading ? (
          <p className="py-12 text-center text-muted-foreground">Loading inventory...</p>
        ) : filteredItems.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">No inventory records found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="p-4 text-left font-medium text-muted-foreground">Item</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Category</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Stock</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Reorder Level</th>
                  <th className="p-4 text-left font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const status = inventoryStatus(item);

                  return (
                    <tr key={item.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                      <td className="p-4 font-semibold text-foreground">
                        <span className="inline-flex items-center gap-2">
                          {status === "Low Stock" && <AlertTriangle className="h-4 w-4 text-warning" />}
                          {item.name}
                        </span>
                      </td>
                      <td className="p-4 text-muted-foreground">{item.category || "General"}</td>
                      <td className="p-4 text-foreground">
                        {item.stock} {item.unit}
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {item.reorder_level} {item.unit}
                      </td>
                      <td className="p-4">
                        <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", statusTone(status))}>
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Inventory;
