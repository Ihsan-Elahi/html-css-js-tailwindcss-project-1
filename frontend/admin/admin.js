(() => {
  const SESSION_KEY = "mission-admin-session";
  const ORDERS_KEY = "daira-demo-orders";
  const CUSTOMERS_KEY = "mission-demo-customers";
  const PROFILE_KEY = "mission-admin-profile";
  const ORDER_STATUSES = ["Processing", "Confirmed", "Shipped", "Delivered", "Cancelled"];
  const sectionTitles = {
    dashboard: "Dashboard",
    orders: "Order management",
    products: "Product management",
    categories: "Category management",
    customers: "Customer management",
    analytics: "Analytics & reports",
    reviews: "Feedback & reviews",
    profile: "Admin profile",
  };

  const readJson = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      console.error(`Unable to read ${key}:`, error);
      return fallback;
    }
  };

  let session;
  try {
    session = JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch (error) {
    console.error("Unable to read the admin demo session:", error);
  }
  if (session?.authenticated !== true) {
    window.location.replace("login.php");
    return;
  }

  const content = document.querySelector("#admin-content");
  const title = document.querySelector("#admin-page-title");
  const userName = document.querySelector("#admin-user-name");
  const sidebar = document.querySelector("#admin-sidebar");
  const menuToggle = document.querySelector("#admin-menu-toggle");
  const toast = document.querySelector("#admin-toast");
  if (!content || !title || !userName || !sidebar || !menuToggle || !toast) return;

  let activeSection = "dashboard";
  let editingProductId = null;
  let editingCategory = null;
  let pendingDeleteProductId = null;
  let pendingDeleteCategory = null;
  let pendingDeleteReviewId = null;
  let toastTimer;

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

  const getOrders = () => {
    const orders = readJson(ORDERS_KEY, []);
    return Array.isArray(orders) ? orders : [];
  };

  const getProducts = () => window.DairaCatalog?.getProducts() || [];
  const getCategories = () => window.DairaCatalog?.getCategories() || [];
  const getReviews = () => window.DairaReviews?.getAll() || [];
  const getProfile = () => ({
    name: "Mission Admin",
    email: session.email || "admin@mission.local",
    organization: "Mission Fertilizers",
    ...readJson(PROFILE_KEY, {}),
  });

  const formatPrice = (amount) => `Rs ${Number(amount || 0).toLocaleString("en-PK")}`;
  const formatDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-PK", { year: "numeric", month: "short", day: "numeric" });
  };

  const notify = (message, isError = false) => {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.toggle("is-error", isError);
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
  };

  const writeJson = (key, value, message) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      if (message) notify(message);
      return true;
    } catch (error) {
      console.error(`Unable to save ${key}:`, error);
      notify("Could not save changes in this browser. Check its storage settings.", true);
      return false;
    }
  };

  const getCustomers = () => {
    const byEmail = new Map();
    const orderCounts = new Map();
    const addCustomer = (customer) => {
      const email = String(customer?.email || "").trim().toLowerCase();
      if (!email) return;
      const current = byEmail.get(email) || {};
      byEmail.set(email, {
        ...current,
        ...customer,
        id: customer.id || current.id || email,
        email,
        orderCount: customer.orderCount ?? current.orderCount ?? 0,
        status: customer.status || current.status || "Active",
      });
    };

    const registeredUser = readJson("daira-demo-user", null);
    if (registeredUser) addCustomer({
      id: registeredUser.email,
      email: registeredUser.email,
      name: registeredUser.fullName,
      phone: registeredUser.phone,
      address: registeredUser.address,
      joinedAt: "Registered account",
    });

    getOrders().forEach((order) => {
      const customer = order.customer || {};
      const email = String(customer.email || "").trim().toLowerCase();
      if (!email) return;
      orderCounts.set(email, (orderCounts.get(email) || 0) + 1);
      addCustomer({
        ...customer,
        id: email,
        name: customer.fullName || "Customer",
        orderCount: orderCounts.get(email),
        joinedAt: formatDate(order.date),
      });
    });

    const savedCustomers = readJson(CUSTOMERS_KEY, []);
    if (Array.isArray(savedCustomers)) savedCustomers.forEach(addCustomer);
    return [...byEmail.values()]
      .map((customer) => ({ ...customer, orderCount: orderCounts.get(customer.email) || 0 }))
      .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
  };

  const getRevenue = (orders = getOrders()) => orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((total, order) => total + Number(order.total || 0), 0);

  const renderEmpty = (icon, text) => `
    <div class="admin-empty">
      <i data-lucide="${icon}" aria-hidden="true"></i>
      ${escapeHtml(text)}
    </div>
  `;

  const renderOrderRows = (orders) => orders.length
    ? orders.map((order) => {
      const status = ORDER_STATUSES.includes(order.status) ? order.status : "Processing";
      return `
        <tr>
          <td><strong>${escapeHtml(order.id || "—")}</strong><br><small>${escapeHtml(formatDate(order.date))}</small></td>
          <td>${escapeHtml(order.customer?.fullName || "Customer")}<br><small>${escapeHtml(order.customer?.email || "")}</small></td>
          <td>${Array.isArray(order.items) ? order.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0) : 0}</td>
          <td><strong>${escapeHtml(formatPrice(order.total))}</strong></td>
          <td>
            <label class="sr-only" for="status-${escapeHtml(order.id)}">Update status for order ${escapeHtml(order.id)}</label>
            <select id="status-${escapeHtml(order.id)}" data-order-status data-order-id="${escapeHtml(order.id)}">
              ${ORDER_STATUSES.map((option) => `<option value="${option}" ${option === status ? "selected" : ""}>${option}</option>`).join("")}
            </select>
          </td>
          <td><details class="admin-order-details"><summary>View</summary><div>
            <strong>Items</strong><ul>${(Array.isArray(order.items) ? order.items : []).map((item) => `<li>${escapeHtml(item.name || "Product")} × ${Number(item.quantity || 0)} — ${escapeHtml(formatPrice(Number(item.price || 0) * Number(item.quantity || 0)))}</li>`).join("") || "<li>No item details</li>"}</ul>
            <p><strong>Payment:</strong> ${escapeHtml(order.payment || "—")}</p>
            <p><strong>Delivery:</strong> ${escapeHtml(order.customer?.address || "—")}</p>
          </div></details></td>
        </tr>
      `;
    }).join("")
    : `<tr><td colspan="6">${renderEmpty("package-open", "No orders yet. Orders placed through the storefront will appear here.")}</td></tr>`;

  const renderDashboard = () => {
    const orders = getOrders();
    const products = getProducts();
    const customers = getCustomers();
    const reviews = getReviews();
    const pending = reviews.filter((review) => review.status === "pending").length;
    const lowStock = products.filter((product) => Number(product.stock) > 0 && Number(product.stock) < 10).length;
    return `
      <div class="admin-page-heading">
        <div><h2>Welcome to your store overview</h2><p>Quick view of activity and operational items.</p></div>
        <button class="admin-button admin-button-secondary" data-action="export-orders" type="button"><i data-lucide="download"></i>Export orders</button>
      </div>
      <div class="admin-stats-grid">
        <article class="admin-stat-card"><span><i data-lucide="wallet"></i>Sales (not cancelled)</span><strong>${escapeHtml(formatPrice(getRevenue(orders)))}</strong><small>From ${orders.length} recorded orders</small></article>
        <article class="admin-stat-card"><span><i data-lucide="package-check"></i>Total orders</span><strong>${orders.length}</strong><small>${orders.filter((order) => order.status === "Processing").length} processing</small></article>
        <article class="admin-stat-card"><span><i data-lucide="boxes"></i>Catalog products</span><strong>${products.length}</strong><small>${lowStock} items with low stock</small></article>
        <article class="admin-stat-card"><span><i data-lucide="users"></i>Customers</span><strong>${customers.length}</strong><small>${pending} reviews awaiting moderation</small></article>
      </div>
      <div class="admin-dashboard-grid">
        <section class="admin-panel">
          <div class="admin-panel-heading"><h3>Recent orders</h3><button class="admin-button admin-button-secondary" type="button" data-section-link="orders">View all</button></div>
          <div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Details</th></tr></thead><tbody>${renderOrderRows(orders.slice(0, 5))}</tbody></table></div>
        </section>
        <section class="admin-panel">
          <div class="admin-panel-heading"><h3>Store health</h3><i data-lucide="activity" aria-hidden="true"></i></div>
          <div class="admin-health-list">
            <div><span>Products in stock</span><strong>${products.filter((product) => Number(product.stock) > 0).length} / ${products.length}</strong></div>
            <div><span>Out of stock</span><strong>${products.filter((product) => Number(product.stock) <= 0).length}</strong></div>
            <div><span>Unpublished reviews</span><strong>${reviews.filter((review) => review.status !== "approved").length}</strong></div>
            <div><span>Categories</span><strong>${getCategories().length}</strong></div>
          </div>
        </section>
      </div>
    `;
  };

  const renderOrders = () => `
    <div class="admin-page-heading">
      <div><h2>Orders</h2><p>Review customer orders and update their fulfillment status.</p></div>
      <button class="admin-button admin-button-secondary" type="button" data-action="export-orders"><i data-lucide="download"></i>Download CSV</button>
    </div>
    <section class="admin-panel">
      <div class="admin-toolbar">
        <input type="search" data-filter="orders" placeholder="Search order or customer" aria-label="Search orders" />
        <select data-filter-status aria-label="Filter orders by status">
          <option value="">All statuses</option>${ORDER_STATUSES.map((status) => `<option>${status}</option>`).join("")}
        </select>
      </div>
      <div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Order / date</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Details</th></tr></thead><tbody data-orders-table>${renderOrderRows(getOrders())}</tbody></table></div>
    </section>
  `;

  const productForm = (product = {}) => {
    const categoryOptions = getCategories().map((category) =>
      `<option value="${escapeHtml(category)}" ${category === product.category ? "selected" : ""}>${escapeHtml(category)}</option>`,
    ).join("");
    return `
      <section class="admin-panel admin-product-editor">
        <div class="admin-panel-heading"><h3>${product.id ? "Edit product" : "Add a product"}</h3></div>
        <form data-form="product" data-id="${escapeHtml(product.id || "")}">
          <div class="admin-form-grid">
            <label class="admin-field"><span>Product name</span><input name="name" required maxlength="100" value="${escapeHtml(product.name || "")}" /></label>
            <label class="admin-field"><span>Category</span><select name="category" required>${categoryOptions || '<option value="">Add a category first</option>'}</select></label>
            <label class="admin-field"><span>Price (Rs)</span><input name="price" type="number" min="0" step="1" required value="${escapeHtml(product.price ?? "")}" /></label>
            <label class="admin-field"><span>Previous price (optional)</span><input name="oldPrice" type="number" min="0" step="1" value="${escapeHtml(product.oldPrice ?? "")}" /></label>
            <label class="admin-field"><span>Stock quantity</span><input name="stock" type="number" min="0" step="1" required value="${escapeHtml(product.stock ?? 0)}" /></label>
            <label class="admin-field"><span>Rating (0–5)</span><input name="rating" type="number" min="0" max="5" step="0.1" value="${escapeHtml(product.rating ?? 5)}" /></label>
            <label class="admin-field admin-field-wide"><span>Image URL (https:// or local path)</span><input name="image" type="text" value="${escapeHtml(product.image || "")}" placeholder="https://example.com/product.jpg" /></label>
            <label class="admin-field admin-field-wide"><span>Description</span><textarea name="description" required maxlength="600">${escapeHtml(product.description || "")}</textarea></label>
            <label class="admin-check"><input name="featured" type="checkbox" ${product.featured ? "checked" : ""} /> Feature this product</label>
          </div>
          <div class="admin-form-actions">
            <button class="admin-button admin-button-primary" type="submit"><i data-lucide="save"></i>${product.id ? "Save product" : "Add product"}</button>
            <button class="admin-button admin-button-secondary" type="button" data-action="cancel-product">Cancel</button>
          </div>
        </form>
      </section>
    `;
  };

  const renderProducts = () => {
    const products = getProducts();
    const editor = editingProductId === "new"
      ? productForm()
      : products.find((product) => String(product.id) === String(editingProductId))
        ? productForm(products.find((product) => String(product.id) === String(editingProductId)))
        : "";
    return `
      <div class="admin-page-heading">
        <div><h2>Products</h2><p>Changes are stored in this browser and feed the customer catalog.</p></div>
        <div class="admin-form-actions">
          <button class="admin-button admin-button-secondary" type="button" data-action="export-products"><i data-lucide="download"></i>Export CSV</button>
          <button class="admin-button admin-button-primary" type="button" data-action="new-product"><i data-lucide="plus"></i>Add product</button>
        </div>
      </div>
      ${editor}
      <section class="admin-panel">
        <div class="admin-toolbar"><input type="search" data-filter="products" placeholder="Search products" aria-label="Search products" /></div>
        <div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr></thead>
          <tbody data-products-table>${products.length ? products.map((product) => `
            <tr data-product-row data-search="${escapeHtml(`${product.name} ${product.category}`.toLowerCase())}">
              <td><strong>${escapeHtml(product.name)}</strong><br><small>${product.featured ? "Featured" : "Standard listing"}</small></td>
              <td>${escapeHtml(product.category)}</td><td>${escapeHtml(formatPrice(product.price))}</td>
              <td><span class="admin-badge ${Number(product.stock) < 10 ? "is-warning" : ""}">${Number(product.stock) > 0 ? `${Number(product.stock)} in stock` : "Out of stock"}</span></td>
              <td>${Number(product.rating || 0).toFixed(1)} / 5</td>
              <td><div class="admin-form-actions">
                <button class="admin-button admin-button-secondary" type="button" data-action="edit-product" data-id="${escapeHtml(product.id)}">Edit</button>
                ${pendingDeleteProductId === String(product.id)
                  ? `<button class="admin-button admin-button-danger" type="button" data-action="delete-product" data-id="${escapeHtml(product.id)}">Confirm delete</button><button class="admin-button admin-button-secondary" type="button" data-action="cancel-delete-product">Cancel</button>`
                  : `<button class="admin-button admin-button-danger" type="button" data-action="delete-product" data-id="${escapeHtml(product.id)}">Delete</button>`}
              </div></td>
            </tr>`).join("") : `<tr><td colspan="6">${renderEmpty("package-search", "No products in the catalog.")}</td></tr>`}</tbody>
        </table></div>
      </section>
    `;
  };

  const renderCategories = () => {
    const categories = getCategories();
    const products = getProducts();
    return `
      <div class="admin-page-heading"><div><h2>Categories</h2><p>Organize storefront products. Categories in use cannot be removed.</p></div></div>
      <section class="admin-panel">
        <form class="admin-inline-form" data-form="category">
          <label class="admin-field"><span>New category name</span><input name="name" required maxlength="50" placeholder="e.g. Soil Care" /></label>
          <button class="admin-button admin-button-primary" type="submit"><i data-lucide="plus"></i>Add category</button>
        </form>
        <div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Category</th><th>Products</th><th>Actions</th></tr></thead><tbody>
          ${categories.length ? categories.map((category) => {
            const productCount = products.filter((product) => product.category === category).length;
            if (editingCategory === category) {
              return `<tr><td colspan="3"><form class="admin-inline-confirm" data-form="category-rename" data-category="${escapeHtml(category)}"><label class="admin-field"><span>Rename ${escapeHtml(category)}</span><input name="name" required maxlength="50" value="${escapeHtml(category)}" /></label><button class="admin-button admin-button-primary" type="submit">Save name</button><button class="admin-button admin-button-secondary" type="button" data-action="cancel-category-rename">Cancel</button></form></td></tr>`;
            }
            const confirmingDelete = pendingDeleteCategory === category;
            return `<tr><td><strong>${escapeHtml(category)}</strong></td><td>${productCount}</td><td><div class="admin-form-actions"><button class="admin-button admin-button-secondary" type="button" data-action="rename-category" data-category="${escapeHtml(category)}">Rename</button>${confirmingDelete ? `<button class="admin-button admin-button-danger" type="button" data-action="delete-category" data-category="${escapeHtml(category)}">Confirm remove</button><button class="admin-button admin-button-secondary" type="button" data-action="cancel-delete-category">Cancel</button>` : `<button class="admin-button admin-button-danger" type="button" data-action="delete-category" data-category="${escapeHtml(category)}" ${productCount ? "disabled" : ""}>Remove</button>`}</div></td></tr>`;
          }).join("") : `<tr><td colspan="3">${renderEmpty("tags", "No categories yet.")}</td></tr>`}
        </tbody></table></div>
      </section>
    `;
  };

  const renderCustomers = () => {
    const customers = getCustomers();
    return `
      <div class="admin-page-heading"><div><h2>Customers</h2><p>Registered demo accounts and customers from checkouts. Active/inactive is a demo record flag only; it does not block sign-in.</p></div><button class="admin-button admin-button-secondary" type="button" data-action="export-customers"><i data-lucide="download"></i>Download CSV</button></div>
      <section class="admin-panel">
        <form class="admin-inline-form" data-form="customer">
          <label class="admin-field"><span>Customer name</span><input name="name" required maxlength="100" placeholder="Full name" /></label>
          <label class="admin-field"><span>Email</span><input name="email" type="email" required placeholder="name@example.com" /></label>
          <label class="admin-field"><span>Phone (optional)</span><input name="phone" type="tel" maxlength="30" placeholder="Phone number" /></label>
          <button class="admin-button admin-button-primary" type="submit"><i data-lucide="user-plus"></i>Add customer</button>
        </form>
        <div class="admin-toolbar"><input type="search" data-filter="customers" placeholder="Search customers" aria-label="Search customers" /></div>
        <div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Joined / seen</th><th>Status</th></tr></thead><tbody>
          ${customers.length ? customers.map((customer) => `
            <tr data-customer-row data-search="${escapeHtml(`${customer.name || customer.fullName || ""} ${customer.email} ${customer.phone || ""}`.toLowerCase())}">
              <td><strong>${escapeHtml(customer.name || customer.fullName || "Customer")}</strong><br><small>${escapeHtml(customer.email)}</small></td>
              <td>${escapeHtml(customer.phone || "—")}</td><td>${Number(customer.orderCount || 0)}</td>
              <td>${escapeHtml(customer.joinedAt || "—")}</td>
              <td><select data-customer-status data-email="${escapeHtml(customer.email)}" aria-label="Status for ${escapeHtml(customer.name || customer.email)}"><option ${customer.status !== "Inactive" ? "selected" : ""}>Active</option><option ${customer.status === "Inactive" ? "selected" : ""}>Inactive</option></select></td>
            </tr>`).join("") : `<tr><td colspan="5">${renderEmpty("users", "No customer records yet. A customer will appear after signup or checkout.")}</td></tr>`}
        </tbody></table></div>
      </section>
    `;
  };

  const renderAnalytics = () => {
    const orders = getOrders();
    const products = getProducts();
    const customers = getCustomers();
    const validOrders = orders.filter((order) => order.status !== "Cancelled");
    const orderCount = validOrders.length;
    const average = orderCount ? getRevenue(orders) / orderCount : 0;
    const soldByProduct = new Map();
    validOrders.forEach((order) => (order.items || []).forEach((item) => {
      const name = item.name || "Product";
      soldByProduct.set(name, (soldByProduct.get(name) || 0) + Number(item.quantity || 0));
    }));
    const bestSeller = [...soldByProduct.entries()].sort((a, b) => b[1] - a[1])[0];
    const monthly = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - index));
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const monthOrders = validOrders.filter((order) => String(order.date || "").slice(0, 7) === monthKey);
      return {
        label: date.toLocaleDateString("en", { month: "short" }),
        revenue: monthOrders.reduce((sum, order) => sum + Number(order.total || 0), 0),
      };
    });
    const maxRevenue = Math.max(...monthly.map((item) => item.revenue), 1);
    const statusSummary = ORDER_STATUSES.map((status) => ({
      status,
      count: orders.filter((order) => (order.status || "Processing") === status).length,
    }));

    return `
      <div class="admin-page-heading"><div><h2>Analytics &amp; reports</h2><p>Figures are calculated from the orders and catalog stored in this browser.</p></div>
        <div class="admin-form-actions"><button class="admin-button admin-button-secondary" type="button" data-action="export-orders"><i data-lucide="download"></i>Orders CSV</button><button class="admin-button admin-button-secondary" type="button" data-action="export-products"><i data-lucide="download"></i>Products CSV</button><button class="admin-button admin-button-secondary" type="button" data-action="export-customers"><i data-lucide="download"></i>Customers CSV</button></div>
      </div>
      <div class="admin-stats-grid">
        <article class="admin-stat-card"><span><i data-lucide="banknote"></i>Net sales</span><strong>${escapeHtml(formatPrice(getRevenue(orders)))}</strong><small>Cancelled orders excluded</small></article>
        <article class="admin-stat-card"><span><i data-lucide="receipt"></i>Completed / active orders</span><strong>${orderCount}</strong><small>${orders.length} total, including cancelled</small></article>
        <article class="admin-stat-card"><span><i data-lucide="chart-no-axes-column-increasing"></i>Average order</span><strong>${escapeHtml(formatPrice(average))}</strong><small>Net sales divided by non-cancelled orders</small></article>
        <article class="admin-stat-card"><span><i data-lucide="users"></i>Customer records</span><strong>${customers.length}</strong><small>${products.length} products in catalog</small></article>
      </div>
      <div class="admin-dashboard-grid">
        <section class="admin-panel"><div class="admin-panel-heading"><h3>Monthly sales (last six months)</h3></div><div class="admin-chart">
          ${monthly.map((item) => `<div class="admin-chart-column"><strong>${escapeHtml(item.revenue ? formatPrice(item.revenue) : "—")}</strong><div class="admin-chart-bar-wrap"><span class="admin-chart-bar" style="height:${item.revenue ? Math.max(5, Math.round(item.revenue / maxRevenue * 100)) : 3}%"></span></div><small>${escapeHtml(item.label)}</small></div>`).join("")}
        </div></section>
        <section class="admin-panel"><div class="admin-panel-heading"><h3>Order status</h3></div><div class="admin-health-list">
          ${statusSummary.map((item) => `<div><span>${escapeHtml(item.status)}</span><strong>${item.count}</strong></div>`).join("")}
          <div><span>Best seller</span><strong>${bestSeller ? `${escapeHtml(bestSeller[0])} (${bestSeller[1]})` : "—"}</strong></div>
        </div></section>
      </div>
      <p class="admin-report-note">Reports are demo exports generated locally. They are not tax, accounting, or audited financial reports.</p>
    `;
  };

  const renderReviews = () => {
    const reviews = getReviews().slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    return `
      <div class="admin-page-heading"><div><h2>Feedback &amp; reviews</h2><p>Approve or hide testimonials displayed on the customer home page.</p></div></div>
      <section class="admin-panel">
        <div class="admin-panel-heading"><h3>Add feedback</h3></div>
        <form data-form="review">
          <div class="admin-form-grid">
            <label class="admin-field"><span>Customer name</span><input name="name" required maxlength="80" /></label>
            <label class="admin-field"><span>Location / role</span><input name="location" maxlength="80" placeholder="Grower, Punjab" /></label>
            <label class="admin-field"><span>Product or topic</span><input name="product" maxlength="80" /></label>
            <label class="admin-field"><span>Rating</span><select name="rating"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select></label>
            <label class="admin-field admin-field-wide"><span>Feedback</span><textarea name="text" required maxlength="500"></textarea></label>
          </div>
          <div class="admin-form-actions"><button class="admin-button admin-button-primary" type="submit"><i data-lucide="plus"></i>Add as pending</button></div>
        </form>
      </section>
      <section class="admin-panel" style="margin-top:1rem">
        <div class="admin-panel-heading"><h3>All reviews <span class="admin-badge">${reviews.length}</span></h3></div>
        <div class="admin-review-list">
          ${reviews.length ? reviews.map((review) => `
            <article class="admin-review-card">
              <div><div class="admin-panel-heading"><strong>${escapeHtml(review.name || "Customer")}</strong><span class="admin-badge ${review.status === "pending" ? "is-warning" : review.status === "hidden" ? "is-danger" : ""}">${escapeHtml(review.status || "pending")}</span></div>
                <div class="admin-stars" aria-label="${Number(review.rating || 0)} out of 5 stars">${"★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}${"☆".repeat(5 - Math.max(0, Math.min(5, Number(review.rating) || 0)))}</div>
                <p>${escapeHtml(review.text)}</p><small>${escapeHtml(review.location || "—")} · ${escapeHtml(review.product || "General")} · ${escapeHtml(formatDate(review.date))}</small>
              </div>
              <div class="admin-review-actions">
                <select data-review-status data-id="${escapeHtml(review.id)}" aria-label="Review status"><option value="pending" ${review.status === "pending" ? "selected" : ""}>Pending</option><option value="approved" ${review.status === "approved" ? "selected" : ""}>Approved</option><option value="hidden" ${review.status === "hidden" ? "selected" : ""}>Hidden</option></select>
                ${pendingDeleteReviewId === String(review.id)
                  ? `<button class="admin-button admin-button-danger" type="button" data-action="delete-review" data-id="${escapeHtml(review.id)}">Confirm delete</button><button class="admin-button admin-button-secondary" type="button" data-action="cancel-delete-review">Cancel</button>`
                  : `<button class="admin-button admin-button-danger" type="button" data-action="delete-review" data-id="${escapeHtml(review.id)}">Delete</button>`}
              </div>
            </article>`).join("") : renderEmpty("messages-square", "No feedback records yet.")}
        </div>
      </section>
    `;
  };

  const renderProfile = () => {
    const profile = getProfile();
    return `
      <div class="admin-page-heading"><div><h2>Admin profile</h2><p>Update the display information used in this admin workspace.</p></div></div>
      <section class="admin-panel">
        <form data-form="profile" class="admin-form-stack">
          <div class="admin-form-grid">
            <label class="admin-field"><span>Display name</span><input name="name" required maxlength="80" value="${escapeHtml(profile.name)}" /></label>
            <label class="admin-field"><span>Contact email</span><input name="email" type="email" required value="${escapeHtml(profile.email)}" /></label>
            <label class="admin-field admin-field-wide"><span>Organization</span><input name="organization" maxlength="100" value="${escapeHtml(profile.organization)}" /></label>
          </div>
          <div class="admin-form-actions"><button class="admin-button admin-button-primary" type="submit"><i data-lucide="save"></i>Save profile</button></div>
        </form>
        <div class="admin-demo-notice" style="margin-top:1rem"><strong>Authentication note</strong><span>These fields only change your local display profile. Admin access is a demo-only browser session; do not use it to protect real customer data.</span></div>
      </section>
    `;
  };

  const renderSection = () => {
    title.textContent = sectionTitles[activeSection] || "Admin";
    userName.textContent = getProfile().name;
    document.querySelectorAll("[data-section]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.section === activeSection);
    });
    const renderers = {
      dashboard: renderDashboard,
      orders: renderOrders,
      products: renderProducts,
      categories: renderCategories,
      customers: renderCustomers,
      analytics: renderAnalytics,
      reviews: renderReviews,
      profile: renderProfile,
    };
    content.innerHTML = (renderers[activeSection] || renderDashboard)();
    window.lucide?.createIcons();
  };

  const changeSection = (section) => {
    if (!sectionTitles[section]) return;
    activeSection = section;
    editingProductId = null;
    editingCategory = null;
    pendingDeleteProductId = null;
    pendingDeleteCategory = null;
    pendingDeleteReviewId = null;
    sidebar.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open admin navigation");
    renderSection();
    content.focus({ preventScroll: true });
  };

  const csvCell = (value) => {
    let text = String(value ?? "");
    if (/^[\t\r\n ]*[=+\-@]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const downloadCsv = (filename, rows) => {
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(`${filename} downloaded.`);
  };

  const exportOrders = () => {
    const orders = getOrders();
    downloadCsv("mission-orders.csv", [
      ["Order ID", "Date", "Customer", "Email", "Phone", "Items", "Subtotal", "Shipping", "Tax", "Total", "Status"],
      ...orders.map((order) => [
        order.id, order.date, order.customer?.fullName, order.customer?.email, order.customer?.phone,
        (order.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0),
        order.subtotal, order.shipping, order.tax, order.total, order.status,
      ]),
    ]);
  };

  const exportProducts = () => downloadCsv("mission-products.csv", [
    ["ID", "Name", "Category", "Price", "Previous price", "Stock", "Rating", "Featured"],
    ...getProducts().map((product) => [product.id, product.name, product.category, product.price, product.oldPrice, product.stock, product.rating, product.featured]),
  ]);

  const exportCustomers = () => downloadCsv("mission-customers.csv", [
    ["Name", "Email", "Phone", "Orders", "Status"],
    ...getCustomers().map((customer) => [customer.name || customer.fullName, customer.email, customer.phone, customer.orderCount, customer.status]),
  ]);

  const productImageIsValid = (value) => {
    if (!value) return true;
    if (/^(?:\.{1,2}\/|\/)[\w./-]+$/.test(value)) return true;
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  };

  content.addEventListener("click", (event) => {
    const sectionLink = event.target.closest("[data-section-link]");
    if (sectionLink) {
      changeSection(sectionLink.dataset.sectionLink);
      return;
    }
    const button = event.target.closest("[data-action]");
    if (!button) return;

    switch (button.dataset.action) {
      case "logout":
        localStorage.removeItem(SESSION_KEY);
        window.location.replace("login.php");
        break;
      case "new-product":
        editingProductId = "new";
        renderSection();
        content.querySelector(".admin-product-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
        break;
      case "cancel-product":
        editingProductId = null;
        renderSection();
        break;
      case "edit-product":
        editingProductId = button.dataset.id;
        renderSection();
        content.querySelector(".admin-product-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
        break;
      case "delete-product": {
        if (pendingDeleteProductId !== button.dataset.id) {
          pendingDeleteProductId = button.dataset.id;
          renderSection();
          return;
        }
        const product = getProducts().find((item) => String(item.id) === button.dataset.id);
        if (!product) return;
        try {
          window.DairaCatalog.saveProducts(getProducts().filter((item) => String(item.id) !== button.dataset.id));
          pendingDeleteProductId = null;
          notify("Product removed from the customer catalog.");
          renderSection();
        } catch (error) {
          console.error("Unable to remove product:", error);
          notify("Could not save the product change in this browser.", true);
        }
        break;
      }
      case "cancel-delete-product":
        pendingDeleteProductId = null;
        renderSection();
        break;
      case "delete-category": {
        const category = button.dataset.category;
        if (getProducts().some((product) => product.category === category)) {
          notify("Move or remove this category’s products before deleting it.", true);
          return;
        }
        if (pendingDeleteCategory !== category) {
          pendingDeleteCategory = category;
          renderSection();
          return;
        }
        try {
          window.DairaCatalog.saveCategories(getCategories().filter((item) => item !== category));
          pendingDeleteCategory = null;
          notify("Category removed.");
          renderSection();
        } catch (error) {
          console.error("Unable to remove category:", error);
          notify("Could not save the category change in this browser.", true);
        }
        break;
      }
      case "cancel-delete-category":
        pendingDeleteCategory = null;
        renderSection();
        break;
      case "rename-category": {
        editingCategory = button.dataset.category;
        pendingDeleteCategory = null;
        renderSection();
        content.querySelector('[data-form="category-rename"] input')?.focus();
        break;
      }
      case "cancel-category-rename":
        editingCategory = null;
        renderSection();
        break;
      case "delete-review": {
        if (pendingDeleteReviewId !== button.dataset.id) {
          pendingDeleteReviewId = button.dataset.id;
          renderSection();
          return;
        }
        const next = getReviews().filter((review) => String(review.id) !== button.dataset.id);
        if (window.DairaReviews?.saveAll(next)) {
          pendingDeleteReviewId = null;
          notify("Review deleted.");
          renderSection();
        } else notify("Could not save the review change in this browser.", true);
        break;
      }
      case "cancel-delete-review":
        pendingDeleteReviewId = null;
        renderSection();
        break;
      case "export-orders":
        exportOrders();
        break;
      case "export-products":
        exportProducts();
        break;
      case "export-customers":
        exportCustomers();
        break;
    }
  });

  document.querySelectorAll("[data-section]").forEach((button) => {
    button.addEventListener("click", () => changeSection(button.dataset.section));
  });

  document.querySelector("[data-action='logout']")?.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    window.location.replace("login.php");
  });

  menuToggle.addEventListener("click", () => {
    const open = !sidebar.classList.contains("is-open");
    sidebar.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close admin navigation" : "Open admin navigation");
  });

  content.addEventListener("input", (event) => {
    const input = event.target.closest("[data-filter]");
    if (!input) return;
    const query = input.value.trim().toLocaleLowerCase();
    const rowSelector = input.dataset.filter === "products" ? "[data-product-row]"
      : input.dataset.filter === "customers" ? "[data-customer-row]"
        : null;
    if (rowSelector) {
      content.querySelectorAll(rowSelector).forEach((row) => {
        row.hidden = !row.dataset.search.includes(query);
      });
      return;
    }
    if (input.dataset.filter === "orders") {
      const status = content.querySelector("[data-filter-status]")?.value || "";
      content.querySelectorAll("[data-orders-table] tr").forEach((row) => {
        const matchesQuery = row.textContent.toLocaleLowerCase().includes(query);
        const select = row.querySelector("[data-order-status]");
        const matchesStatus = !status || select?.value === status;
        row.hidden = !(matchesQuery && matchesStatus);
      });
    }
  });

  content.addEventListener("change", (event) => {
    const orderSelect = event.target.closest("[data-order-status]");
    if (orderSelect) {
      const orders = getOrders();
      const order = orders.find((item) => String(item.id) === orderSelect.dataset.orderId);
      if (!order) {
        notify("That order could not be found.", true);
        return;
      }
      order.status = orderSelect.value;
      if (writeJson(ORDERS_KEY, orders, "Order status updated.")) renderSection();
      return;
    }

    const filterStatus = event.target.closest("[data-filter-status]");
    if (filterStatus) {
      const query = content.querySelector("[data-filter='orders']")?.value.trim().toLocaleLowerCase() || "";
      content.querySelectorAll("[data-orders-table] tr").forEach((row) => {
        const matchesQuery = row.textContent.toLocaleLowerCase().includes(query);
        const select = row.querySelector("[data-order-status]");
        row.hidden = !(matchesQuery && (!filterStatus.value || select?.value === filterStatus.value));
      });
      return;
    }

    const customerSelect = event.target.closest("[data-customer-status]");
    if (customerSelect) {
      const customers = getCustomers();
      const customer = customers.find((item) => item.email === customerSelect.dataset.email);
      if (!customer) {
        notify("That customer could not be found.", true);
        return;
      }
      customer.status = customerSelect.value;
      if (writeJson(CUSTOMERS_KEY, customers, "Customer status updated.")) renderSection();
      return;
    }

    const reviewSelect = event.target.closest("[data-review-status]");
    if (reviewSelect) {
      const reviews = getReviews();
      const review = reviews.find((item) => String(item.id) === reviewSelect.dataset.id);
      if (!review) {
        notify("That review could not be found.", true);
        return;
      }
      review.status = reviewSelect.value;
      if (window.DairaReviews?.saveAll(reviews)) {
        notify("Review moderation status updated.");
        renderSection();
      } else notify("Could not save the review change in this browser.", true);
    }
  });

  content.addEventListener("submit", (event) => {
    const form = event.target.closest("[data-form]");
    if (!form) return;
    event.preventDefault();
    const data = new FormData(form);

    if (form.dataset.form === "product") {
      const name = String(data.get("name") || "").trim();
      const category = String(data.get("category") || "").trim();
      const price = Number(data.get("price"));
      const stock = Number(data.get("stock"));
      const rating = Number(data.get("rating") || 0);
      const image = String(data.get("image") || "").trim();
      const description = String(data.get("description") || "").trim();
      if (!name || !category || !description || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0 || !Number.isFinite(rating) || rating < 0 || rating > 5 || !productImageIsValid(image)) {
        notify("Check product details, price, stock, rating, and image URL.", true);
        return;
      }

      const products = getProducts();
      const id = form.dataset.id ? Number(form.dataset.id) : Math.max(0, ...products.map((product) => Number(product.id) || 0)) + 1;
      const slug = name.toLocaleLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const product = {
        id,
        name,
        slug,
        category,
        price,
        oldPrice: data.get("oldPrice") ? Number(data.get("oldPrice")) : null,
        rating,
        description,
        image: image || "./assets/images/mission-logo.png",
        stock,
        featured: data.get("featured") === "on",
      };
      const next = form.dataset.id
        ? products.map((item) => String(item.id) === form.dataset.id ? product : item)
        : [...products, product];
      try {
        window.DairaCatalog.saveProducts(next);
        editingProductId = null;
        renderSection();
        notify(form.dataset.id ? "Product saved to the customer catalog." : "Product added to the customer catalog.");
      } catch (error) {
        console.error("Unable to save product:", error);
        notify("Could not save the product in this browser.", true);
      }
      return;
    }

    if (form.dataset.form === "category") {
      const name = String(data.get("name") || "").trim();
      if (!name) return;
      const categories = getCategories();
      if (categories.some((category) => category.toLocaleLowerCase() === name.toLocaleLowerCase())) {
        notify("That category already exists.", true);
        return;
      }
      try {
        window.DairaCatalog.saveCategories([...categories, name]);
        renderSection();
        notify("Category added.");
      } catch (error) {
        console.error("Unable to save category:", error);
        notify("Could not save the category in this browser.", true);
      }
      return;
    }

    if (form.dataset.form === "category-rename") {
      const previousName = form.dataset.category;
      const nextName = String(data.get("name") || "").trim();
      if (!nextName) return;
      if (nextName.toLocaleLowerCase() !== previousName.toLocaleLowerCase()
        && getCategories().some((category) => category.toLocaleLowerCase() === nextName.toLocaleLowerCase())) {
        notify("That category already exists.", true);
        return;
      }
      try {
        const nextProducts = getProducts().map((product) => product.category === previousName
          ? { ...product, category: nextName }
          : product);
        const nextCategories = getCategories().map((category) => category === previousName ? nextName : category);
          const previousProducts = getProducts();
          try {
            window.DairaCatalog.saveProducts(nextProducts);
            window.DairaCatalog.saveCategories(nextCategories);
          } catch (error) {
            window.DairaCatalog.saveProducts(previousProducts);
            throw error;
          }
        editingCategory = null;
        notify("Category renamed and linked products updated.");
        renderSection();
      } catch (error) {
        console.error("Unable to rename category:", error);
        notify("Could not save the category change in this browser.", true);
      }
      return;
    }

    if (form.dataset.form === "customer") {
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim().toLowerCase();
      const phone = String(data.get("phone") || "").trim();
      const customers = getCustomers();
      if (customers.some((customer) => customer.email === email)) {
        notify("A customer with this email already exists.", true);
        return;
      }
      if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        notify("Enter a customer name and valid email address.", true);
        return;
      }
      customers.push({ id: email, name, email, phone, orderCount: 0, status: "Active", joinedAt: formatDate(new Date()) });
      if (writeJson(CUSTOMERS_KEY, customers, "Customer added.")) renderSection();
      return;
    }

    if (form.dataset.form === "review") {
      const name = String(data.get("name") || "").trim();
      const text = String(data.get("text") || "").trim();
      if (name.length < 2 || text.length < 5) {
        notify("Enter a customer name and feedback of at least 5 characters.", true);
        return;
      }
      const reviews = getReviews();
      reviews.unshift({
        id: `review-${Date.now()}`,
        name,
        location: String(data.get("location") || "").trim(),
        product: String(data.get("product") || "").trim(),
        rating: Number(data.get("rating") || 5),
        text,
        status: "pending",
        date: new Date().toISOString(),
      });
      if (window.DairaReviews?.saveAll(reviews)) {
        renderSection();
        notify("Feedback saved as pending. Approve it to publish on the home page.");
      } else notify("Could not save feedback in this browser.", true);
      return;
    }

    if (form.dataset.form === "profile") {
      const profile = {
        name: String(data.get("name") || "").trim(),
        email: String(data.get("email") || "").trim().toLowerCase(),
        organization: String(data.get("organization") || "").trim(),
      };
      if (profile.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
        notify("Enter a display name and valid email address.", true);
        return;
      }
      if (writeJson(PROFILE_KEY, profile, "Admin profile saved.")) renderSection();
    }
  });

  window.addEventListener("storage", (event) => {
    if ([ORDERS_KEY, CUSTOMERS_KEY, PROFILE_KEY, "daira-demo-products", "daira-demo-categories", "mission-demo-reviews", "daira-demo-user"].includes(event.key)) {
      renderSection();
    }
  });

  renderSection();
})();
