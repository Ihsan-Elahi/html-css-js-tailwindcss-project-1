<?php
declare(strict_types=1);

require_once __DIR__ . '/auth.php';
require_admin();

$pdo = db();
$allowedStatuses = ['pending', 'processing', 'shipped', 'delivered'];
$sortColumns = [
    'id' => 'o.id',
    'customer' => 'c.name',
    'date' => 'o.order_date',
    'total' => 'o.total_amount',
    'status' => 'o.status',
];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    if (($_POST['action'] ?? '') === 'update_status') {
        $orderId = filter_var($_POST['order_id'] ?? null, FILTER_VALIDATE_INT);
        $status = (string) ($_POST['status'] ?? '');
        if (!$orderId || !in_array($status, $allowedStatuses, true)) {
            set_flash('error', 'Choose a valid order and status.');
        } else {
            $update = $pdo->prepare('UPDATE orders SET status = :status WHERE id = :id');
            $update->execute(['status' => $status, 'id' => $orderId]);
            set_flash($update->rowCount() > 0 ? 'success' : 'error', $update->rowCount() > 0 ? 'Order status updated.' : 'Order was not changed or no longer exists.');
        }
    } elseif (($_POST['action'] ?? '') === 'update_delivery') {
        $orderId = filter_var($_POST['order_id'] ?? null, FILTER_VALIDATE_INT);
        $trackingNumber = trim((string) ($_POST['tracking_number'] ?? ''));
        $estimatedDelivery = trim((string) ($_POST['estimated_delivery'] ?? ''));
        $validDate = $estimatedDelivery === '' || (bool) preg_match('/^\d{4}-\d{2}-\d{2}$/', $estimatedDelivery);
        if (!$orderId || !$validDate) {
            set_flash('error', 'Choose a valid order and estimated delivery date.');
        } else {
            $update = $pdo->prepare(
                'UPDATE orders
                 SET tracking_number = :tracking_number,
                     estimated_delivery = :estimated_delivery
                 WHERE id = :id'
            );
            $update->execute([
                'tracking_number' => $trackingNumber !== '' ? $trackingNumber : null,
                'estimated_delivery' => $estimatedDelivery !== '' ? $estimatedDelivery : null,
                'id' => $orderId,
            ]);
            set_flash($update->rowCount() > 0 ? 'success' : 'error', $update->rowCount() > 0 ? 'Delivery details updated.' : 'Order was not changed or no longer exists.');
        }
    }

    $params = array_filter([
        'status' => $_GET['status'] ?? '',
        'sort' => $_GET['sort'] ?? 'date',
        'direction' => $_GET['direction'] ?? 'desc',
        'page' => $_GET['page'] ?? 1,
    ], static fn ($value) => $value !== '');
    redirect('orders.php?' . http_build_query($params));
}

$statusFilter = (string) ($_GET['status'] ?? '');
if ($statusFilter !== '' && !in_array($statusFilter, $allowedStatuses, true)) {
    $statusFilter = '';
}
$sortKey = (string) ($_GET['sort'] ?? 'date');
if (!isset($sortColumns[$sortKey])) {
    $sortKey = 'date';
}
$direction = strtolower((string) ($_GET['direction'] ?? 'desc'));
$direction = $direction === 'asc' ? 'ASC' : 'DESC';
$page = max(1, filter_var($_GET['page'] ?? 1, FILTER_VALIDATE_INT) ?: 1);
$perPage = 10;

$where = $statusFilter === '' ? '' : ' WHERE o.status = :status';
$countStatement = $pdo->prepare('SELECT COUNT(*) FROM orders o' . $where);
if ($statusFilter !== '') {
    $countStatement->bindValue(':status', $statusFilter);
}
$countStatement->execute();
$totalRows = (int) $countStatement->fetchColumn();
$totalPages = max(1, (int) ceil($totalRows / $perPage));
$page = min($page, $totalPages);
$offset = ($page - 1) * $perPage;

$listSql = 'SELECT o.id, o.order_number, o.order_date, o.status, o.total_amount,
                   o.tracking_number, o.estimated_delivery, c.name AS customer_name
            FROM orders o JOIN customers c ON c.id = o.customer_id' . $where .
    ' ORDER BY ' . $sortColumns[$sortKey] . ' ' . $direction . ', o.id DESC
      LIMIT :limit OFFSET :offset';
$listStatement = $pdo->prepare($listSql);
if ($statusFilter !== '') {
    $listStatement->bindValue(':status', $statusFilter);
}
$listStatement->bindValue(':limit', $perPage, PDO::PARAM_INT);
$listStatement->bindValue(':offset', $offset, PDO::PARAM_INT);
$listStatement->execute();
$orders = $listStatement->fetchAll();

$pageTitle = 'Order management';
require __DIR__ . '/header.php';
$queryParams = ['status' => $statusFilter, 'sort' => $sortKey, 'direction' => strtolower($direction)];
$sortLink = static function (string $key) use ($sortKey, $direction, $queryParams): string {
    $params = $queryParams;
    $params['sort'] = $key;
    $params['direction'] = $sortKey === $key && $direction === 'ASC' ? 'desc' : 'asc';
    return 'orders.php?' . http_build_query($params);
};
?>
<div class="admin-page-heading">
  <div><h2>Orders</h2><p>Review orders and update fulfillment status.</p></div>
</div>
<section class="admin-panel">
  <form method="get" class="admin-toolbar">
    <label class="sr-only" for="order-status-filter">Filter orders by status</label>
    <select id="order-status-filter" name="status" aria-label="Filter orders by status">
      <option value="">All statuses</option>
      <?php foreach ($allowedStatuses as $status): ?>
        <option value="<?= e($status) ?>"<?= $statusFilter === $status ? ' selected' : '' ?>><?= e(ucfirst($status)) ?></option>
      <?php endforeach; ?>
    </select>
    <input type="hidden" name="sort" value="<?= e($sortKey) ?>">
    <input type="hidden" name="direction" value="<?= e(strtolower($direction)) ?>">
    <button class="admin-button admin-button-secondary" type="submit">Apply filter</button>
  </form>
  <div class="admin-table-wrap">
    <table class="admin-table">
      <thead><tr>
        <th><a href="<?= e($sortLink('id')) ?>">Order ID ↕</a></th>
        <th><a href="<?= e($sortLink('customer')) ?>">Customer ↕</a></th>
        <th><a href="<?= e($sortLink('date')) ?>">Order date ↕</a></th>
        <th><a href="<?= e($sortLink('total')) ?>">Total amount ↕</a></th>
        <th><a href="<?= e($sortLink('status')) ?>">Status ↕</a></th>
        <th>Delivery</th>
        <th>Update</th>
      </tr></thead>
      <tbody>
      <?php if (!$orders): ?>
        <tr><td colspan="7"><div class="admin-empty">No orders match this filter.</div></td></tr>
      <?php else: foreach ($orders as $order): ?>
        <tr>
          <td><strong><?= e($order['order_number']) ?></strong></td>
          <td><?= e($order['customer_name']) ?></td>
          <td><?= e(date('M j, Y H:i', strtotime($order['order_date']))) ?></td>
          <td><strong>Rs <?= e(number_format((float) $order['total_amount'], 2)) ?></strong></td>
          <td><span class="admin-badge"><?= e(ucfirst($order['status'])) ?></span></td>
          <td>
            <form method="post" class="flex min-w-[260px] flex-wrap items-end gap-2">
              <?= csrf_field() ?>
              <input type="hidden" name="action" value="update_delivery">
              <input type="hidden" name="order_id" value="<?= e($order['id']) ?>">
              <label class="text-xs font-semibold text-menu-text">Tracking
                <input class="mt-1 block min-w-36 rounded-md border border-circle/30 px-2 py-2" name="tracking_number" value="<?= e($order['tracking_number'] ?? '') ?>" maxlength="100">
              </label>
              <label class="text-xs font-semibold text-menu-text">Estimated delivery
                <input class="mt-1 block rounded-md border border-circle/30 px-2 py-2" type="date" name="estimated_delivery" value="<?= e($order['estimated_delivery'] ?? '') ?>">
              </label>
              <button class="admin-button admin-button-secondary" type="submit">Save delivery</button>
            </form>
          </td>
          <td>
            <form method="post" class="flex flex-wrap items-center gap-2">
              <?= csrf_field() ?>
              <input type="hidden" name="action" value="update_status">
              <input type="hidden" name="order_id" value="<?= e($order['id']) ?>">
              <label class="sr-only" for="status-<?= e($order['id']) ?>">Update status for <?= e($order['order_number']) ?></label>
              <select id="status-<?= e($order['id']) ?>" name="status">
                <?php foreach ($allowedStatuses as $status): ?>
                  <option value="<?= e($status) ?>"<?= $order['status'] === $status ? ' selected' : '' ?>><?= e(ucfirst($status)) ?></option>
                <?php endforeach; ?>
              </select>
              <button class="admin-button admin-button-secondary" type="submit">Save</button>
            </form>
          </td>
        </tr>
      <?php endforeach; endif; ?>
      </tbody>
    </table>
  </div>
</section>
<nav class="mt-4 flex flex-wrap items-center gap-2" aria-label="Order pages">
  <?php for ($index = 1; $index <= $totalPages; $index++): $pageParams = $queryParams + ['page' => $index]; ?>
    <a class="admin-button <?= $index === $page ? 'admin-button-primary' : 'admin-button-secondary' ?>" href="orders.php?<?= e(http_build_query($pageParams)) ?>" aria-current="<?= $index === $page ? 'page' : 'false' ?>"><?= $index ?></a>
  <?php endfor; ?>
  <span class="text-sm text-circle"><?= $totalRows ?> orders</span>
</nav>
<?php require __DIR__ . '/footer.php'; ?>
