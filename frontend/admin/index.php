<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#0e2207" />
    <title>Admin Panel | Mission Fertilizers</title>
    <link rel="icon" href="../assets/images/favicon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="../js/tailwind-config.js"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <link rel="stylesheet" href="../css/style.css?v=2" />
    <link rel="stylesheet" href="./admin.css" />
  </head>
  <body class="font-body antialiased admin-body">
    <div class="admin-layout">
      <aside id="admin-sidebar" class="admin-sidebar">
        <a class="admin-sidebar-brand" href="index.php" aria-label="Admin dashboard">
          <img src="../assets/images/mission-logo.png" alt="" />
          <span><strong>Mission</strong><small>Admin workspace</small></span>
        </a>
        <nav class="admin-nav" aria-label="Admin navigation">
          <button class="admin-nav-link is-active" type="button" data-section="dashboard">
            <i data-lucide="layout-dashboard" aria-hidden="true"></i>Dashboard
          </button>
          <button class="admin-nav-link" type="button" data-section="orders">
            <i data-lucide="package-check" aria-hidden="true"></i>Orders
          </button>
          <button class="admin-nav-link" type="button" data-section="products">
            <i data-lucide="shopping-basket" aria-hidden="true"></i>Products
          </button>
          <button class="admin-nav-link" type="button" data-section="categories">
            <i data-lucide="tags" aria-hidden="true"></i>Categories
          </button>
          <button class="admin-nav-link" type="button" data-section="customers">
            <i data-lucide="users" aria-hidden="true"></i>Customers
          </button>
          <button class="admin-nav-link" type="button" data-section="analytics">
            <i data-lucide="chart-no-axes-combined" aria-hidden="true"></i>Analytics &amp; reports
          </button>
          <button class="admin-nav-link" type="button" data-section="reviews">
            <i data-lucide="messages-square" aria-hidden="true"></i>Feedback &amp; reviews
          </button>
          <button class="admin-nav-link" type="button" data-section="profile">
            <i data-lucide="user-round-cog" aria-hidden="true"></i>Admin profile
          </button>
        </nav>
        <div class="admin-sidebar-bottom">
          <a href="../index.php"><i data-lucide="store" aria-hidden="true"></i>View storefront</a>
          <button type="button" data-action="logout"><i data-lucide="log-out" aria-hidden="true"></i>Sign out</button>
        </div>
      </aside>

      <div class="admin-workspace">
        <header class="admin-topbar">
          <button id="admin-menu-toggle" class="admin-icon-button admin-mobile-menu" type="button" aria-label="Open admin navigation" aria-expanded="false">
            <i data-lucide="menu" aria-hidden="true"></i>
          </button>
          <div>
            <p class="admin-eyebrow">Store management</p>
            <h1 id="admin-page-title">Dashboard</h1>
          </div>
          <div class="admin-topbar-user">
            <span class="admin-avatar" aria-hidden="true"><i data-lucide="user-round" aria-hidden="true"></i></span>
            <span id="admin-user-name">Administrator</span>
          </div>
        </header>
        <main id="admin-content" class="admin-content" tabindex="-1"></main>
      </div>
    </div>
    <div id="admin-toast" class="admin-toast" role="status" aria-live="polite"></div>
    <div class="admin-demo-footer">Demo only: data is saved in this browser and is not shared with a server.</div>
    <script src="../js/products.js" defer></script>
    <script src="../js/reviews.js" defer></script>
    <script src="./admin.js" defer></script>
  </body>
</html>
