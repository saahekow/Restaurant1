import { Search, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

const inventory = [
  { item: "Beef Patties", category: "Meat", stock: 150, unit: "pcs", reorder: 50, status: "In Stock" },
  { item: "Pizza Dough", category: "Bakery", stock: 80, unit: "pcs", reorder: 30, status: "In Stock" },
  { item: "Tomatoes", category: "Vegetables", stock: 12, unit: "kg", reorder: 20, status: "Low Stock" },
  { item: "Mozzarella", category: "Dairy", stock: 25, unit: "kg", reorder: 10, status: "In Stock" },
  { item: "Salmon Fillet", category: "Seafood", stock: 8, unit: "kg", reorder: 15, status: "Low Stock" },
  { item: "Lettuce", category: "Vegetables", stock: 30, unit: "kg", reorder: 10, status: "In Stock" },
  { item: "Olive Oil", category: "Condiments", stock: 5, unit: "L", reorder: 10, status: "Low Stock" },
  { item: "Chicken Breast", category: "Meat", stock: 45, unit: "kg", reorder: 20, status: "In Stock" },
];

const statusStyles: Record<string, string> = {
  "In Stock": "text-success bg-success/10",
  "Low Stock": "text-warning bg-warning/10",
  "Out of Stock": "text-destructive bg-destructive/10",
};

const Inventory = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Inventory</h2>
          <p className="text-sm text-muted-foreground">Track stock levels and manage supplies</p>
        </div>
        <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">+ Add Item</button>
      </div>

      <div className="flex gap-4">
        <div className="bg-card rounded-xl border border-border p-4 flex-1">
          <p className="text-sm text-muted-foreground">Total Items</p>
          <p className="text-2xl font-bold text-foreground">{inventory.length}</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 flex-1">
          <p className="text-sm text-muted-foreground">Low Stock Alerts</p>
          <p className="text-2xl font-bold text-warning">{inventory.filter(i => i.status === "Low Stock").length}</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 flex-1">
          <p className="text-sm text-muted-foreground">Categories</p>
          <p className="text-2xl font-bold text-foreground">{new Set(inventory.map(i => i.category)).size}</p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="text-left p-4 font-medium text-muted-foreground">Item</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Category</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Stock</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Reorder Level</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
              <th className="text-left p-4 font-medium text-muted-foreground">Action</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((i) => (
              <tr key={i.item} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                <td className="p-4 font-semibold text-foreground flex items-center gap-2">
                  {i.status === "Low Stock" && <AlertTriangle className="w-4 h-4 text-warning" />}
                  {i.item}
                </td>
                <td className="p-4 text-muted-foreground">{i.category}</td>
                <td className="p-4 text-foreground">{i.stock} {i.unit}</td>
                <td className="p-4 text-muted-foreground">{i.reorder} {i.unit}</td>
                <td className="p-4">
                  <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", statusStyles[i.status])}>{i.status}</span>
                </td>
                <td className="p-4">
                  <button className="text-primary font-medium hover:underline text-sm">Restock</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Inventory;
