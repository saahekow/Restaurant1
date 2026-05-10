import { supabase } from "@/integrations/supabase/client";

const db = supabase as any;

export const MENU_IMAGES_BUCKET = "menu-images";

export interface ProfileRecord {
  id: string;
  user_id: string;
  full_name: string | null;
  phone: string | null;
  email?: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItemRecord {
  name: string;
  qty: number;
  price: number;
}

export type PaymentMethod = "cash" | "transfer";
export type ServiceMode = "dine_in" | "takeaway" | "delivery";

export interface CustomerOrderRecord {
  id: string;
  user_id: string;
  items: OrderItemRecord[];
  total: number;
  status: string;
  notes: string | null;
  payment_method: PaymentMethod | null;
  service_mode: ServiceMode | null;
  customer_name: string | null;
  customer_phone: string | null;
  table_number: string | null;
  transfer_reference: string | null;
  created_at: string;
}

export interface MenuItemRecord {
  id: number;
  name: string;
  category: string | null;
  price: number;
  description: string | null;
  image_url: string | null;
  available: boolean | null;
  rating: number | null;
  created_at: string;
  updated_at: string;
}

export interface InventoryItemRecord {
  id: string;
  name: string;
  category: string | null;
  stock: number;
  unit: string;
  reorder_level: number;
  created_at: string;
  updated_at: string;
}

export interface ReservationRecord {
  id: string;
  guest_name: string;
  guest_email: string | null;
  guest_phone: string | null;
  reserved_for: string;
  party_size: number;
  table_label: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface StaffMemberRecord {
  id: string;
  full_name: string;
  role: string;
  email: string | null;
  phone: string | null;
  status: string;
  shift: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewRecord {
  id: string;
  customer_name: string;
  rating: number;
  review_text: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface AppSettingsRecord {
  id: number;
  restaurant_name: string;
  currency_code: string;
  currency_symbol: string;
  timezone: string;
  language: string;
  notifications: Record<string, boolean>;
  created_at: string;
  updated_at: string;
}

export interface CustomerSummary {
  userId: string;
  name: string;
  email: string | null;
  phone: string | null;
  joinedAt: string;
  orderCount: number;
  totalSpent: number;
}

export interface OrderSummary {
  id: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  items: OrderItemRecord[];
  total: number;
  status: string;
  paymentMethod: PaymentMethod | null;
  serviceMode: ServiceMode | null;
  notes: string | null;
  tableNumber: string | null;
  transferReference: string | null;
  createdAt: string;
}

export interface DashboardSnapshot {
  orders: OrderSummary[];
  customers: CustomerSummary[];
  menuItems: MenuItemRecord[];
  reservations: ReservationRecord[];
  reviews: ReviewRecord[];
  inventoryItems: InventoryItemRecord[];
}

function normalizeOrderItems(value: unknown): OrderItemRecord[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      const record = item as Record<string, unknown>;

      return {
        name: String(record.name ?? "Item"),
        qty: Number(record.qty ?? 0),
        price: Number(record.price ?? 0),
      };
    })
    .filter((item) => item.qty > 0);
}

async function fetchTable<T>(tableName: string, options?: { orderBy?: string; ascending?: boolean }) {
  let query = db.from(tableName).select("*");

  if (options?.orderBy) {
    query = query.order(options.orderBy, { ascending: options.ascending ?? false });
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return (data ?? []) as T[];
}

export async function fetchProfiles() {
  return fetchTable<ProfileRecord>("profiles", { orderBy: "created_at" });
}

export async function fetchMenuItems() {
  return fetchTable<MenuItemRecord>("menu_items", { orderBy: "created_at" });
}

export async function fetchInventoryItems() {
  return fetchTable<InventoryItemRecord>("inventory_items", { orderBy: "created_at" });
}

export async function fetchReservations() {
  return fetchTable<ReservationRecord>("reservations", { orderBy: "reserved_for" });
}

export async function fetchStaffMembers() {
  return fetchTable<StaffMemberRecord>("staff_members", { orderBy: "created_at" });
}

export async function fetchReviews() {
  return fetchTable<ReviewRecord>("reviews", { orderBy: "created_at" });
}

export async function fetchCustomerOrders() {
  const rows = await fetchTable<Omit<CustomerOrderRecord, "items"> & { items: unknown }>("customer_orders", {
    orderBy: "created_at",
  });

  return rows.map((row) => ({
    ...row,
    total: Number(row.total ?? 0),
    items: normalizeOrderItems(row.items),
    payment_method: (row.payment_method ?? null) as PaymentMethod | null,
    service_mode: (row.service_mode ?? null) as ServiceMode | null,
  })) as CustomerOrderRecord[];
}

export async function fetchAppSettings() {
  const rows = await fetchTable<AppSettingsRecord>("app_settings", { orderBy: "id", ascending: true });
  return rows[0] ?? null;
}

export async function fetchCustomerSummaries() {
  const [profiles, orders] = await Promise.all([fetchProfiles(), fetchCustomerOrders()]);

  const orderMap = new Map<string, CustomerOrderRecord[]>();

  orders.forEach((order) => {
    const entries = orderMap.get(order.user_id) ?? [];
    entries.push(order);
    orderMap.set(order.user_id, entries);
  });

  return profiles.map((profile) => {
    const customerOrders = orderMap.get(profile.user_id) ?? [];

    return {
      userId: profile.user_id,
      name: profile.full_name || profile.email || "Customer",
      email: profile.email ?? null,
      phone: profile.phone ?? null,
      joinedAt: profile.created_at,
      orderCount: customerOrders.length,
      totalSpent: customerOrders.reduce((sum, order) => sum + Number(order.total || 0), 0),
    } satisfies CustomerSummary;
  });
}

export async function fetchOrderSummaries() {
  const [profiles, orders] = await Promise.all([fetchProfiles(), fetchCustomerOrders()]);
  const profileMap = new Map(profiles.map((profile) => [profile.user_id, profile]));

  return orders.map((order) => {
    const profile = profileMap.get(order.user_id);

    return {
      id: order.id,
      customerName: order.customer_name || profile?.full_name || profile?.email || "Customer",
      customerEmail: profile?.email ?? null,
      customerPhone: order.customer_phone || profile?.phone || null,
      items: order.items,
      total: Number(order.total || 0),
      status: order.status,
      paymentMethod: order.payment_method,
      serviceMode: order.service_mode,
      notes: order.notes,
      tableNumber: order.table_number,
      transferReference: order.transfer_reference,
      createdAt: order.created_at,
    } satisfies OrderSummary;
  });
}

export async function fetchCurrentProfile() {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user) return null;

  const { data, error } = await db
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return (data as ProfileRecord | null) ?? null;
}

export async function createCustomerOrder(payload: {
  items: OrderItemRecord[];
  total: number;
  notes?: string | null;
  paymentMethod: PaymentMethod;
  serviceMode: ServiceMode;
  customerName?: string | null;
  customerPhone?: string | null;
  tableNumber?: string | null;
  transferReference?: string | null;
}) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user) {
    throw new Error("No authenticated user found.");
  }

  const insertPayload = {
    user_id: user.id,
    items: payload.items,
    total: Number(payload.total.toFixed(2)),
    status: "pending",
    notes: payload.notes || null,
    payment_method: payload.paymentMethod,
    service_mode: payload.serviceMode,
    customer_name: payload.customerName || null,
    customer_phone: payload.customerPhone || null,
    table_number: payload.tableNumber || null,
    transfer_reference: payload.transferReference || null,
  };

  const { data, error } = await db.from("customer_orders").insert(insertPayload).select("*").maybeSingle();

  if (error) {
    throw error;
  }

  return data as CustomerOrderRecord;
}

export async function fetchDashboardSnapshot() {
  const [orders, customers, menuItems, reservations, reviews, inventoryItems] = await Promise.all([
    fetchOrderSummaries(),
    fetchCustomerSummaries(),
    fetchMenuItems(),
    fetchReservations(),
    fetchReviews(),
    fetchInventoryItems(),
  ]);

  return {
    orders,
    customers,
    menuItems,
    reservations,
    reviews,
    inventoryItems,
  } satisfies DashboardSnapshot;
}

export async function updateOrderStatus(id: string, status: string) {
  const { error } = await db.from("customer_orders").update({ status }).eq("id", id);

  if (error) {
    throw error;
  }
}

export async function createInventoryItem(payload: Omit<InventoryItemRecord, "id" | "created_at" | "updated_at">) {
  const { error } = await db.from("inventory_items").insert(payload);

  if (error) {
    throw error;
  }
}

export async function createReservation(
  payload: Omit<ReservationRecord, "id" | "created_at" | "updated_at">,
) {
  const { error } = await db.from("reservations").insert(payload);

  if (error) {
    throw error;
  }
}

export async function updateReservationStatus(id: string, status: string) {
  const { error } = await db.from("reservations").update({ status }).eq("id", id);

  if (error) {
    throw error;
  }
}

export async function createStaffMember(
  payload: Omit<StaffMemberRecord, "id" | "created_at" | "updated_at">,
) {
  const { error } = await db.from("staff_members").insert(payload);

  if (error) {
    throw error;
  }
}

export async function createReview(payload: Omit<ReviewRecord, "id" | "created_at" | "updated_at">) {
  const { error } = await db.from("reviews").insert(payload);

  if (error) {
    throw error;
  }
}

export async function saveAppSettings(
  payload: Omit<AppSettingsRecord, "created_at" | "updated_at">,
) {
  const { error } = await db.from("app_settings").upsert(payload);

  if (error) {
    throw error;
  }
}

export async function uploadMenuImage(file: File) {
  const extension = file.name.split(".").pop() || "jpg";
  const path = `menu-items/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

  const { error } = await supabase.storage.from(MENU_IMAGES_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage.from(MENU_IMAGES_BUCKET).getPublicUrl(path);

  return {
    path,
    publicUrl: data.publicUrl,
  };
}

export async function deleteMenuImageByUrl(imageUrl: string | null | undefined) {
  if (!imageUrl) return;

  const marker = `/storage/v1/object/public/${MENU_IMAGES_BUCKET}/`;
  const markerIndex = imageUrl.indexOf(marker);

  if (markerIndex === -1) {
    return;
  }

  const path = imageUrl.slice(markerIndex + marker.length);

  if (!path) {
    return;
  }

  await supabase.storage.from(MENU_IMAGES_BUCKET).remove([path]);
}

export function formatMoney(value: number) {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    maximumFractionDigits: 2,
  }).format(value || 0);
}

export function formatPaymentMethod(method: PaymentMethod | null | undefined) {
  if (method === "transfer") return "Bank Transfer";
  if (method === "cash") return "Cash";
  return "Not set";
}

export function formatServiceMode(mode: ServiceMode | null | undefined) {
  if (mode === "dine_in") return "Dine In";
  if (mode === "takeaway") return "Takeaway";
  if (mode === "delivery") return "Delivery";
  return "Not set";
}

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateOnly(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function statusTone(status: string) {
  switch (status.toLowerCase()) {
    case "completed":
    case "available":
    case "active":
    case "confirmed":
    case "approved":
    case "in stock":
      return "text-success bg-success/10";
    case "pending":
    case "preparing":
    case "low stock":
    case "on leave":
      return "text-warning bg-warning/10";
    case "cancelled":
    case "inactive":
    case "out of stock":
      return "text-destructive bg-destructive/10";
    default:
      return "text-info bg-info/10";
  }
}

export function inventoryStatus(item: InventoryItemRecord) {
  if (Number(item.stock) <= 0) return "Out of Stock";
  if (Number(item.stock) <= Number(item.reorder_level)) return "Low Stock";
  return "In Stock";
}
