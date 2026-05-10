import { useEffect, useMemo, useState } from "react";
import { ImagePlus, Plus, Search, Star, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  deleteMenuImageByUrl,
  fetchMenuItems,
  formatMoney,
  MenuItemRecord,
  statusTone,
  uploadMenuImage,
} from "@/lib/restaurant-data";

const initialForm = {
  name: "",
  category: "",
  price: "",
  description: "",
  available: true,
  rating: 4.5,
};

const MenuManagement = () => {
  const [menuItems, setMenuItems] = useState<MenuItemRecord[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [formData, setFormData] = useState(initialForm);
  const { toast } = useToast();

  useEffect(() => {
    loadMenuItems();
  }, []);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return menuItems;

    return menuItems.filter((item) => {
      const haystack = [
        item.name,
        item.category ?? "",
        item.description ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [menuItems, searchQuery]);

  async function loadMenuItems() {
    try {
      setLoading(true);
      setMenuItems(await fetchMenuItems());
    } catch (error) {
      console.error("Error fetching menu items:", error);
      toast({
        title: "Error",
        description: "Failed to load menu items from Supabase.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setFormData(initialForm);
    setImageFile(null);
    setPreviewUrl("");
  }

  async function handleAddItem(event: React.FormEvent) {
    event.preventDefault();

    if (!formData.name || !formData.category || !formData.price) {
      toast({
        title: "Missing fields",
        description: "Name, category, and price are required.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);

      let publicUrl: string | null = null;

      if (imageFile) {
        const upload = await uploadMenuImage(imageFile);
        publicUrl = upload.publicUrl;
      }

      const { error } = await (supabase as any).from("menu_items").insert({
        name: formData.name.trim(),
        category: formData.category.trim(),
        price: Number(formData.price),
        description: formData.description.trim() || null,
        image_url: publicUrl,
        available: formData.available,
        rating: Number(formData.rating),
      });

      if (error) throw error;

      toast({
        title: "Menu item added",
        description: "The item was saved to your database.",
      });

      resetForm();
      setShowAddModal(false);
      await loadMenuItems();
    } catch (error) {
      console.error("Error adding menu item:", error);
      toast({
        title: "Upload failed",
        description: "Check that the database tables and the menu-images storage bucket are set up in Supabase.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteItem(item: MenuItemRecord) {
    if (!window.confirm(`Delete "${item.name}"?`)) return;

    try {
      setLoading(true);
      const { error } = await (supabase as any).from("menu_items").delete().eq("id", item.id);

      if (error) throw error;

      await deleteMenuImageByUrl(item.image_url);

      toast({
        title: "Menu item deleted",
        description: "The item was removed from Supabase.",
      });

      await loadMenuItems();
    } catch (error) {
      console.error("Error deleting menu item:", error);
      toast({
        title: "Delete failed",
        description: "The menu item could not be deleted.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function toggleAvailability(item: MenuItemRecord) {
    try {
      const { error } = await (supabase as any)
        .from("menu_items")
        .update({ available: !item.available })
        .eq("id", item.id);

      if (error) throw error;

      toast({
        title: "Availability updated",
        description: `${item.name} is now ${item.available ? "unavailable" : "available"}.`,
      });

      await loadMenuItems();
    } catch (error) {
      console.error("Error updating item:", error);
      toast({
        title: "Update failed",
        description: "The item status could not be updated.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Menu Management</h2>
          <p className="text-sm text-muted-foreground">
            Live menu items from Supabase with device image upload.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" /> Add Item
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          placeholder="Search menu items..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          className="w-full rounded-lg border border-border bg-card py-2 pl-10 pr-4 text-sm"
        />
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">Add New Menu Item</h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">Item Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Category</label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(event) =>
                      setFormData((current) => ({ ...current, category: event.target.value }))
                    }
                    className="w-full rounded-lg border border-border bg-background px-3 py-2"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Price</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(event) => setFormData((current) => ({ ...current, price: event.target.value }))}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(event) =>
                    setFormData((current) => ({ ...current, description: event.target.value }))
                  }
                  className="w-full rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">Rating</label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={formData.rating}
                    onChange={(event) =>
                      setFormData((current) => ({ ...current, rating: Number(event.target.value || 0) }))
                    }
                    className="w-full rounded-lg border border-border bg-background px-3 py-2"
                  />
                </div>

                <label className="mt-7 flex items-center gap-2 text-sm font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={formData.available}
                    onChange={(event) =>
                      setFormData((current) => ({ ...current, available: event.target.checked }))
                    }
                  />
                  Available immediately
                </label>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-foreground">Image From Device</label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-background px-4 py-5 text-sm text-muted-foreground hover:bg-secondary/40">
                  <ImagePlus className="h-4 w-4" />
                  <span>{imageFile ? imageFile.name : "Choose an image file"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
                  />
                </label>

                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="Selected preview"
                    className="h-44 w-full rounded-lg object-cover"
                  />
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-lg bg-primary py-2 font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                >
                  {loading ? "Saving..." : "Save Item"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                  className="flex-1 rounded-lg bg-muted py-2 font-medium text-foreground hover:bg-muted/80"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading && filteredItems.length === 0 ? (
        <div className="rounded-xl border border-border bg-card py-12 text-center text-muted-foreground">
          Loading menu items...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-xl border border-border bg-card py-12 text-center text-muted-foreground">
          No menu items found yet. Add your first one to Supabase.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md"
            >
              {item.image_url ? (
                <img src={item.image_url} alt={item.name} className="h-44 w-full object-cover" />
              ) : (
                <div className="flex h-44 items-center justify-center bg-secondary text-sm text-muted-foreground">
                  No image uploaded
                </div>
              )}

              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">
                    {item.category || "Uncategorized"}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusTone(item.available ? "available" : "inactive")}`}>
                    {item.available ? "Available" : "Unavailable"}
                  </span>
                </div>

                <div>
                  <h3 className="font-semibold text-foreground">{item.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.description || "No description yet."}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-primary">{formatMoney(Number(item.price || 0))}</span>
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                    <span className="font-medium text-foreground">{Number(item.rating || 0).toFixed(1)}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => toggleAvailability(item)}
                    className="flex-1 rounded-lg border border-border py-2 text-xs font-medium hover:bg-secondary"
                  >
                    {item.available ? "Disable" : "Enable"}
                  </button>
                  <button
                    onClick={() => handleDeleteItem(item)}
                    className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-destructive/10 py-2 text-xs font-medium text-destructive hover:bg-destructive/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default MenuManagement;
