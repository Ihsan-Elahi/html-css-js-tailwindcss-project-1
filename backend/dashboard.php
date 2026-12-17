<?php
declare(strict_types=1);

require_once __DIR__ . '/auth.php';
require_admin();

$pdo = db();
$counts = [];
foreach ([
    'orders' => 'SELECT COUNT(*) FROM orders',
    'categories' => 'SELECT COUNT(*) FROM categories',
    'products' => 'SELECT COUNT(*) FROM products',
    'customers' => 'SELECT COUNT(*) FROM customers',
] as $key => $sql) {
    $statement = $pdo->prepare($sql);
    $statement->execute();
    $counts[$key] = (int) $statement->fetchColumn();
}

$salesStatement = $pdo->prepare("SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE status <> 'pending'");
$salesStatement->execute();
$totalSales = (float) $salesStatement->fetchColumn();

$statusStatement = $pdo->prepare(
    "SELECT status, COUNT(*) AS order_count
     FROM orders
     GROUP BY status
     ORDER BY FIELD(status, 'pending', 'processing', 'shipped', 'delivered')",
);
$statusStatement->execute();
$statusRows = $statusStatement->fetchAll();

$lowStockStatement = $pdo->prepare('SELECT COUNT(*) FROM products WHERE quantity < 5');
$lowStockStatement->execute();
$lowStockCount = (int) $lowStockStatement->fetchColumn();

$recentStatement = $pdo->prepare(
    'SELECT o.id, o.order_number, o.order_date, o.status, o.total_amount, c.name AS customer_name
     FROM orders o
     JOIN customers c ON c.id = o.customer_id
     ORDER BY o.order_date DESC, o.id DESC
     LIMIT 5',
);
$recentStatement->execute();
$recentOrders = $recentStatement->fetchAll();

$chartLabels = array_column($statusRows, 'status');
$chartValues = array_map('intval', array_column($statusRows, 'order_count'));

$pageTitle = 'Dashboard';
require __DIR__ . '/header.php';
?>
<div class="admin-page-heading">
  <div>
    <h2>Welcome to your store overview</h2>
    <p>Quick view of sales and store activity.</p>
  </div>
  <a class="admin-button admin-button-secondary" href="orders.php"><i data-lucide="package-check" aria-hidden="true"></i>Manage orders</a>
</div>

<?php if ($lowStockCount > 0): ?>
  <div class="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900" role="status">
    <?= $lowStockCount ?> product<?= $lowStockCount === 1 ? '' : 's' ?> have low stock (fewer than 5 units).
    <a class="underline" href="products.php?stock=low">Review products</a>
  </div>
<?php endif; ?>

<div class="admin-stats-grid">
  <a class="admin-stat-card" href="orders.php"><span><i data-lucide="wallet" aria-hidden="true"></i>Total sales</span><strong>Rs <?= e(number_format($totalSales, 2)) ?></strong><small>Order value excluding pending orders</small></a>
  <a class="admin-stat-card" href="orders.php"><span><i data-lucide="package-check" aria-hidden="true"></i>Total orders</span><strong><?= e($counts['orders']) ?></strong><small>All statuses</small></a>
  <a class="admin-stat-card" href="categories.php"><span><i data-lucide="tags" aria-hidden="true"></i>Categories</span><strong><?= e($counts['categories']) ?></strong><small>Product groups</small></a>
  <a class="admin-stat-card" href="products.php"><span><i data-lucide="shopping-basket" aria-hidden="true"></i>Products</span><strong><?= e($counts['products']) ?></strong><small><?= e($lowStockCount) ?> low stock</small></a>
  <a class="admin-stat-card" href="customers.php"><span><i data-lucide="users" aria-hidden="true"></i>Customers</span><strong><?= e($counts['customers']) ?></strong><small>Customer records</small></a>
</div>

<div class="admin-dashboard-grid">
  <section class="admin-panel">
    <div class="admin-panel-heading">
      <h3>Recent orders</h3>
      <a class="admin-button admin-button-secondary" href="orders.php">View all</a>
    </div>
    <div class="admin-table-wrap">
      <table class="admin-table">
        <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          <?php if (!$recentOrders): ?>
            <tr><td colspan="5"><div class="admin-empty">No orders yet.</div></td></tr>
          <?php else: foreach ($recentOrders as $order): ?>
            <tr>
              <td><strong><?= e($order['order_number']) ?></strong></td>
              <td><?= e($order['customer_name']) ?></td>
              <td><?= e(date('M j, Y', strtotime($order['order_date']))) ?></td>
              <td><strong>Rs <?= e(number_format((float) $order['total_amount'], 2)) ?></strong></td>
              <td><span class="admin-badge"><?= e(ucfirst($order['status'])) ?></span></td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </section>

  <section class="admin-panel">
    <div class="admin-panel-heading"><h3>Orders by status</h3></div>
    <?php if (!$statusRows): ?>
      <div class="admin-empty">No order data to chart yet.</div>
    <?php else: ?>
      <div class="h-64"><canvas id="orders-status-chart" aria-label="Orders grouped by status" role="img"></canvas></div>
    <?php endif; ?>
  </section>
</div>

<?php if ($statusRows): ?>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <script>
    const statusLabels = <?= json_encode($chartLabels, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;
    const statusValues = <?= json_encode($chartValues, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;
    new Chart(document.getElementById('orders-status-chart'), {
      type: 'doughnut',
      data: {
        labels: statusLabels,
        datasets: [{ data: statusValues, backgroundColor: ['#ffcd1e', '#1f6306', '#64a449', '#9dbe91'] }],
      },
      options: { maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } },
    });
  </script>
<?php endif; ?>
<?php require __DIR__ . '/footer.php'; ?>
