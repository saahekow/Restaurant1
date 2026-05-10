import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const { supabaseUrl, supabaseKey } = window.APP_CONFIG || {};
const app = document.getElementById("app");

if (!supabaseUrl || !supabaseKey) {
  app.innerHTML = `
    <div class="boot-screen">
      <div class="boot-card">
        <p class="eyebrow">Missing Config</p>
        <h1>Supabase settings were not found.</h1>
        <p>Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to <code>.env</code>.</p>
      </div>
    </div>
  `;
  throw new Error("Missing Supabase config");
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storage: window.localStorage,
  },
});

const state = {
  session: null,
  role: "user",
  profile: null,
  menuItems: [],
  orders: [],
  cart: loadCart(),
  loading: true,
  flash: null,
};

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("restaurant-cart") || "[]");
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem("restaurant-cart", JSON.stringify(state.cart));
}

function route() {
  return window.location.hash.replace(/^#/, "") || "/";
}

function setRoute(nextRoute) {
  if (route() === nextRoute) {
    render();
    return;
  }
  window.location.hash = nextRoute;
}

function setFlash(message, type = "info") {
  state.flash = { message, type };
  render();
  window.clearTimeout(setFlash.timer);
  setFlash.timer = window.setTimeout(() => {
    state.flash = null;
    render();
  }, 3500);
}

function formatMoney(value) {
  return `GHS ${Number(value || 0).toFixed(2)}`;
}

function initials(name) {
  return (name || "Restaurant User")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function statusClass(status) {
  return `status-${(status || "pending").toLowerCase()}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function render() {
  app.innerHTML = state.session?.user ? renderAppShell() : renderAuthShell();
}

function renderFlash() {
  if (!state.flash) return "";
  return `<div class="flash ${state.flash.type}">${state.flash.message}</div>`;
}

function renderAuthShell() {
  const isSignup = route() === "/signup";

  return `
    <div class="auth-shell">
      <div class="auth-card">
        <section class="auth-hero">
          <p class="eyebrow">WAMP Native</p>
          <h1>RestaurantOS runs directly in Apache now.</h1>
          <p>Sign in to browse the menu and place orders, or use an admin account to manage menu items from the same WAMP site.</p>
        </section>
        <section class="auth-form-wrap">
          <div class="section-head">
            <div>
              <h2 class="section-title">${isSignup ? "Create account" : "Welcome back"}</h2>
              <p class="section-subtitle">${isSignup ? "Start ordering in a browser-friendly PHP setup." : "Log in to your restaurant dashboard."}</p>
            </div>
            <div class="auth-tabs">
              <button class="${!isSignup ? "active" : ""}" data-route="/login">Login</button>
              <button class="${isSignup ? "active" : ""}" data-route="/signup">Sign up</button>
            </div>
          </div>
          ${renderFlash()}
          <form id="${isSignup ? "signup-form" : "login-form"}" class="form-grid">
            ${isSignup ? `
              <div class="field">
                <label for="full_name">Full Name</label>
                <input id="full_name" name="full_name" placeholder="John Doe" required />
              </div>
            ` : ""}
            <div class="field">
              <label for="email">Email</label>
              <input id="email" name="email" type="email" placeholder="you@example.com" required />
            </div>
            <div class="field">
              <label for="password">Password</label>
              <input id="password" name="password" type="password" placeholder="Minimum 6 characters" required minlength="6" />
            </div>
            <div class="button-row">
              <button class="btn full" type="submit">${isSignup ? "Create Account" : "Sign In"}</button>
            </div>
            <p class="help-text">${isSignup ? "Your profile and default user role will be created automatically." : "Admin users are redirected to the management view after login."}</p>
          </form>
        </section>
      </div>
    </div>
  `;
}

function renderAppShell() {
  const userName = state.profile?.full_name || state.session?.user?.email || "Restaurant User";
  const activeRoute = route();

  return `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <p class="eyebrow">RestaurantOS</p>
          <h1>${state.role === "admin" ? "Admin Console" : "Customer Portal"}</h1>
          <p>${userName}</p>
        </div>
        <nav class="nav">
          ${state.role === "admin" ? `
            <button data-route="/admin" class="${activeRoute === "/admin" ? "active" : ""}">
              <span>Dashboard</span>
              <small>Overview and quick stats</small>
            </button>
            <button data-route="/admin/menu" class="${activeRoute === "/admin/menu" ? "active" : ""}">
              <span>Menu Management</span>
              <small>Add, toggle, and remove items</small>
            </button>
          ` : `
            <button data-route="/menu" class="${activeRoute === "/menu" ? "active" : ""}">
              <span>Our Menu</span>
              <small>Browse dishes and build a cart</small>
            </button>
            <button data-route="/orders" class="${activeRoute === "/orders" ? "active" : ""}">
              <span>My Orders</span>
              <small>Track your order history</small>
            </button>
          `}
          <button data-action="logout">
            <span>Log Out</span>
            <small>End this session</small>
          </button>
        </nav>
      </aside>
      <main class="main">
        <div class="topbar">
          <div>
            <h2 class="topbar-title">${state.role === "admin" ? "Restaurant Management" : "Order Fresh Food"}</h2>
            <p>${state.role === "admin" ? "This view is WAMP-native and served directly by PHP." : "This customer experience now loads directly in WAMP without a build step."}</p>
          </div>
          <div class="badge">${initials(userName)} <span>${state.role}</span></div>
        </div>
        ${renderFlash()}
        ${renderCurrentView()}
      </main>
    </div>
  `;
}

function renderCurrentView() {
  if (state.role === "admin") {
    if (route() === "/admin/menu") return renderAdminMenu();
    return renderAdminDashboard();
  }

  if (route() === "/orders") return renderOrdersView();
  return renderMenuView();
}

function renderAdminDashboard() {
  const availableCount = state.menuItems.filter((item) => item.available).length;
  const categoryCount = new Set(state.menuItems.map((item) => item.category).filter(Boolean)).size;

  return `
    <div class="stack">
      <section class="stats-grid">
        <article class="stat-card"><p class="muted">Menu Items</p><p class="stat-value">${state.menuItems.length}</p></article>
        <article class="stat-card"><p class="muted">Available Now</p><p class="stat-value">${availableCount}</p></article>
        <article class="stat-card"><p class="muted">Categories</p><p class="stat-value">${categoryCount}</p></article>
        <article class="stat-card"><p class="muted">Your Role</p><p class="stat-value">${state.role}</p></article>
      </section>
      <section class="two-col">
        <article class="panel">
          <div class="section-head">
            <div>
              <h3 class="section-title">What works in WAMP now</h3>
              <p class="section-subtitle">This version skips the Vite build step and talks to Supabase from plain JavaScript.</p>
            </div>
          </div>
          <div class="stack">
            <div class="list-item">Admin login and role check through Supabase auth.</div>
            <div class="list-item">Live menu item loading from the <code>menu_items</code> table.</div>
            <div class="list-item">Basic create, availability toggle, and delete actions for menu items.</div>
          </div>
        </article>
        <article class="panel">
          <div class="section-head">
            <div>
              <h3 class="section-title">Quick Actions</h3>
              <p class="section-subtitle">Move into menu management to update dishes.</p>
            </div>
          </div>
          <div class="button-row">
            <button class="btn" data-route="/admin/menu">Open Menu Management</button>
            <button class="btn-ghost" data-route="/admin">Refresh Overview</button>
          </div>
        </article>
      </section>
    </div>
  `;
}

function renderAdminMenu() {
  return `
    <div class="stack">
      <section class="panel">
        <div class="section-head">
          <div>
            <h3 class="section-title">Add Menu Item</h3>
            <p class="section-subtitle">This writes directly to Supabase from a browser-friendly JS form.</p>
          </div>
        </div>
        <form id="add-item-form" class="form-grid">
          <div class="field">
            <label for="name">Item Name</label>
            <input id="name" name="name" placeholder="Classic Burger" required />
          </div>
          <div class="field">
            <label for="category">Category</label>
            <select id="category" name="category" required>
              <option value="">Choose one</option>
              <option>Burgers</option>
              <option>Pizza</option>
              <option>Sushi</option>
              <option>Salads</option>
              <option>Pasta</option>
              <option>Mains</option>
              <option>Desserts</option>
              <option>Beverages</option>
            </select>
          </div>
          <div class="field">
            <label for="price">Price</label>
            <input id="price" name="price" type="number" min="0" step="0.01" placeholder="18.50" required />
          </div>
          <div class="field">
            <label for="image_url">Image URL</label>
            <input id="image_url" name="image_url" type="url" placeholder="https://example.com/dish.jpg" />
          </div>
          <div class="field">
            <label for="description">Description</label>
            <textarea id="description" name="description" placeholder="Describe the dish"></textarea>
          </div>
          <div class="button-row">
            <button class="btn" type="submit">Add Item</button>
            <button class="btn-ghost" type="button" data-action="refresh-menu">Refresh List</button>
          </div>
        </form>
      </section>

      <section class="panel">
        <div class="section-head">
          <div>
            <h3 class="section-title">Menu Items</h3>
            <p class="section-subtitle">${state.menuItems.length} item(s) loaded</p>
          </div>
        </div>
        ${state.menuItems.length ? `
          <div class="menu-grid">
            ${state.menuItems.map((item) => `
              <article class="menu-card">
                ${item.image_url ? `<img class="menu-thumb" src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}" />` : ""}
                <div class="menu-body">
                  <div class="row">
                    <span class="pill">${escapeHtml(item.category || "Uncategorized")}</span>
                    <span class="status-badge ${item.available ? "status-completed" : "status-cancelled"}">${item.available ? "Available" : "Unavailable"}</span>
                  </div>
                  <div>
                    <h4 class="card-title">${escapeHtml(item.name)}</h4>
                    <p class="muted">${escapeHtml(item.description || "No description yet.")}</p>
                  </div>
                  <div class="row">
                    <strong class="price">${formatMoney(item.price)}</strong>
                    <span class="muted">Rating ${Number(item.rating || 0).toFixed(1)}</span>
                  </div>
                  <div class="button-row">
                    <button class="btn-ghost" data-action="toggle-availability" data-id="${item.id}" data-available="${item.available ? "1" : "0"}">${item.available ? "Disable" : "Enable"}</button>
                    <button class="btn-danger" data-action="delete-item" data-id="${item.id}">Delete</button>
                  </div>
                </div>
              </article>
            `).join("")}
          </div>
        ` : `
          <div class="empty-state">
            <h3>No menu items found</h3>
            <p>Add your first dish above and it will show up here.</p>
          </div>
        `}
      </section>
    </div>
  `;
}

function renderMenuView() {
  const cartTotal = state.cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
  const cartCount = state.cart.reduce((sum, item) => sum + item.qty, 0);

  return `
    <div class="two-col">
      <section class="panel">
        <div class="section-head">
          <div>
            <h3 class="section-title">Our Menu</h3>
            <p class="section-subtitle">Browse dishes and place your order directly from WAMP.</p>
          </div>
          <span class="badge">${state.menuItems.length} dishes</span>
        </div>
        ${state.menuItems.length ? `
          <div class="menu-grid">
            ${state.menuItems.filter((item) => item.available !== false).map((item) => `
              <article class="menu-card">
                ${item.image_url ? `<img class="menu-thumb" src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}" />` : ""}
                <div class="menu-body">
                  <div class="row">
                    <span class="pill">${escapeHtml(item.category || "Special")}</span>
                    <span class="muted">Rating ${Number(item.rating || 0).toFixed(1)}</span>
                  </div>
                  <div>
                    <h4 class="card-title">${escapeHtml(item.name)}</h4>
                    <p class="muted">${escapeHtml(item.description || "Chef's recommendation for today.")}</p>
                  </div>
                  <div class="row">
                    <strong class="price">${formatMoney(item.price)}</strong>
                    <button class="btn" data-action="add-to-cart" data-id="${item.id}">Add to Cart</button>
                  </div>
                </div>
              </article>
            `).join("")}
          </div>
        ` : `
          <div class="empty-state">
            <h3>No dishes available right now</h3>
            <p>Ask an admin to add menu items from the WAMP admin view.</p>
          </div>
        `}
      </section>

      <aside class="panel">
        <div class="section-head">
          <div>
            <h3 class="section-title">Your Cart</h3>
            <p class="section-subtitle">${cartCount} item(s)</p>
          </div>
          <span class="badge">${formatMoney(cartTotal)}</span>
        </div>
        ${state.cart.length ? `
          <div class="cart-list">
            ${state.cart.map((item) => `
              <div class="cart-item">
                <div class="cart-row">
                  <div>
                    <strong>${escapeHtml(item.name)}</strong>
                    <p class="muted">${formatMoney(item.price)} each</p>
                  </div>
                  ${item.image_url ? `<img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}" />` : ""}
                </div>
                <div class="split">
                  <div class="qty-controls">
                    <button data-action="adjust-cart" data-id="${item.id}" data-delta="-1">-</button>
                    <strong>${item.qty}</strong>
                    <button data-action="adjust-cart" data-id="${item.id}" data-delta="1">+</button>
                  </div>
                  <strong>${formatMoney(Number(item.price) * item.qty)}</strong>
                </div>
              </div>
            `).join("")}
          </div>
          <div class="button-row"><button class="btn full" data-action="place-order">Place Order</button></div>
        ` : `
          <div class="empty-state">
            <h3>Your cart is empty</h3>
            <p>Add a few menu items to place an order.</p>
          </div>
        `}
      </aside>
    </div>
  `;
}

function renderOrdersView() {
  return `
    <div class="stack">
      <section class="panel">
        <div class="section-head">
          <div>
            <h3 class="section-title">My Orders</h3>
            <p class="section-subtitle">Orders are loaded from your <code>customer_orders</code> rows.</p>
          </div>
          <button class="btn-ghost" data-action="refresh-orders">Refresh</button>
        </div>

        ${state.orders.length ? `
          <div class="orders-grid">
            ${state.orders.map((order) => `
              <article class="order-card">
                <div class="menu-body">
                  <div class="row">
                    <span class="muted">${new Date(order.created_at).toLocaleString()}</span>
                    <span class="status-badge ${statusClass(order.status)}">${escapeHtml(order.status)}</span>
                  </div>
                  <div class="order-list">
                    ${(Array.isArray(order.items) ? order.items : []).map((item) => `
                      <div class="order-item">
                        <div class="row">
                          <strong>${escapeHtml(item.name)}</strong>
                          <span>${item.qty}x</span>
                        </div>
                        <p class="muted">${formatMoney(Number(item.price) * Number(item.qty || 0))}</p>
                      </div>
                    `).join("")}
                  </div>
                  <div class="row">
                    <strong>Total</strong>
                    <strong class="price">${formatMoney(order.total)}</strong>
                  </div>
                </div>
              </article>
            `).join("")}
          </div>
        ` : `
          <div class="empty-state">
            <h3>No orders yet</h3>
            <p>Place your first order from the menu view.</p>
          </div>
        `}
      </section>
    </div>
  `;
}

async function hydrateUserState() {
  if (!state.session?.user) {
    state.loading = false;
    return;
  }

  const user = state.session.user;
  const [{ data: roleRows }, { data: profile }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", user.id),
    supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
  ]);

  state.role = roleRows?.some((row) => row.role === "admin") ? "admin" : "user";
  state.profile = profile || null;
}

async function fetchMenuItems() {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    setFlash(error.message, "error");
    return;
  }

  state.menuItems = data || [];
}

async function fetchOrders() {
  const { data, error } = await supabase
    .from("customer_orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    setFlash(error.message, "error");
    return;
  }

  state.orders = data || [];
}

async function handleRouteChange() {
  if (!state.session?.user) {
    if (!["/signup", "/login", "/"].includes(route())) {
      setRoute("/login");
      return;
    }
    render();
    return;
  }

  if (state.role === "admin" && !route().startsWith("/admin")) {
    setRoute("/admin");
    return;
  }

  if (state.role !== "admin" && route().startsWith("/admin")) {
    setRoute("/menu");
    return;
  }

  if (["/", "/login", "/signup"].includes(route())) {
    setRoute(state.role === "admin" ? "/admin" : "/menu");
    return;
  }

  if (route() === "/menu" || route() === "/admin/menu" || route() === "/admin") {
    await fetchMenuItems();
  }

  if (route() === "/orders") {
    await fetchOrders();
  }

  render();
}

async function handleSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;

  if (form.id === "login-form") {
    event.preventDefault();
    const formData = new FormData(form);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setFlash(error.message, "error");
      return;
    }

    setFlash("Signed in successfully.", "success");
    return;
  }

  if (form.id === "signup-form") {
    event.preventDefault();
    const formData = new FormData(form);
    const fullName = String(formData.get("full_name") || "");
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin + window.location.pathname,
      },
    });

    if (error) {
      setFlash(error.message, "error");
      return;
    }

    setFlash("Account created. Check your email if confirmation is enabled.", "success");
    setRoute("/login");
    return;
  }

  if (form.id === "add-item-form") {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") || "").trim(),
      category: String(formData.get("category") || "").trim(),
      price: Number(formData.get("price") || 0),
      description: String(formData.get("description") || "").trim() || null,
      image_url: String(formData.get("image_url") || "").trim() || null,
      available: true,
      rating: 4.5,
    };

    const { error } = await supabase.from("menu_items").insert(payload);

    if (error) {
      setFlash(error.message, "error");
      return;
    }

    form.reset();
    await fetchMenuItems();
    setFlash("Menu item added.", "success");
    render();
  }
}

async function handleClick(event) {
  const target = event.target.closest("[data-route], [data-action]");
  if (!target) return;

  const nextRoute = target.getAttribute("data-route");
  const action = target.getAttribute("data-action");

  if (nextRoute) {
    setRoute(nextRoute);
    return;
  }

  if (action === "logout") {
    await supabase.auth.signOut();
    state.role = "user";
    state.profile = null;
    state.orders = [];
    state.cart = [];
    saveCart();
    setRoute("/login");
    setFlash("You have been logged out.", "info");
    return;
  }

  if (action === "refresh-menu") {
    await fetchMenuItems();
    setFlash("Menu refreshed.", "success");
    render();
    return;
  }

  if (action === "refresh-orders") {
    await fetchOrders();
    setFlash("Orders refreshed.", "success");
    render();
    return;
  }

  if (action === "add-to-cart") {
    const id = Number(target.getAttribute("data-id"));
    const item = state.menuItems.find((entry) => entry.id === id);
    if (!item) return;

    const existing = state.cart.find((entry) => entry.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        id: item.id,
        name: item.name,
        price: Number(item.price),
        image_url: item.image_url || "",
        qty: 1,
      });
    }

    saveCart();
    setFlash(`${item.name} added to cart.`, "success");
    render();
    return;
  }

  if (action === "adjust-cart") {
    const id = Number(target.getAttribute("data-id"));
    const delta = Number(target.getAttribute("data-delta"));
    state.cart = state.cart
      .map((entry) => (entry.id === id ? { ...entry, qty: entry.qty + delta } : entry))
      .filter((entry) => entry.qty > 0);
    saveCart();
    render();
    return;
  }

  if (action === "place-order") {
    if (!state.session?.user || state.cart.length === 0) return;

    const total = state.cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
    const items = state.cart.map((item) => ({
      name: item.name,
      qty: item.qty,
      price: Number(item.price),
    }));

    const { error } = await supabase.from("customer_orders").insert({
      user_id: state.session.user.id,
      items,
      total: Number(total.toFixed(2)),
      status: "pending",
    });

    if (error) {
      setFlash(error.message, "error");
      return;
    }

    state.cart = [];
    saveCart();
    await fetchOrders();
    setFlash("Order placed successfully.", "success");
    setRoute("/orders");
    return;
  }

  if (action === "toggle-availability") {
    const id = Number(target.getAttribute("data-id"));
    const available = target.getAttribute("data-available") === "1";

    const { error } = await supabase
      .from("menu_items")
      .update({ available: !available })
      .eq("id", id);

    if (error) {
      setFlash(error.message, "error");
      return;
    }

    await fetchMenuItems();
    setFlash(`Item ${available ? "disabled" : "enabled"}.`, "success");
    render();
    return;
  }

  if (action === "delete-item") {
    const id = Number(target.getAttribute("data-id"));
    if (!window.confirm("Delete this menu item?")) return;

    const { error } = await supabase.from("menu_items").delete().eq("id", id);

    if (error) {
      setFlash(error.message, "error");
      return;
    }

    await fetchMenuItems();
    setFlash("Menu item deleted.", "success");
    render();
  }
}

async function bootstrap() {
  const { data } = await supabase.auth.getSession();
  state.session = data.session;
  await hydrateUserState();

  supabase.auth.onAuthStateChange(async (_event, session) => {
    state.session = session;
    if (!session) {
      state.role = "user";
      state.profile = null;
      state.orders = [];
      state.cart = [];
      saveCart();
    }
    await hydrateUserState();
    render();
  });

  window.addEventListener("hashchange", handleRouteChange);
  document.addEventListener("click", handleClick);
  document.addEventListener("submit", handleSubmit);

  await handleRouteChange();
  state.loading = false;
  render();
}

await bootstrap();
