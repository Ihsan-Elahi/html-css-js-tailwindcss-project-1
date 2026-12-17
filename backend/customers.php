<?php
declare(strict_types=1);

require_once __DIR__ . '/auth.php';
require_admin();

$pdo = db();
$search = trim((string) ($_GET['q'] ?? ''));
$city = trim((string) ($_GET['city'] ?? ''));
$page = max(1, filter_var($_GET['page'] ?? 1, FILTER_VALIDATE_INT) ?: 1);
$perPage = 10;
$where = [];
$params = [];

if ($search !== '') {
    $where[] = '(name LIKE :name_search OR email LIKE :email_search OR phone LIKE :phone_search)';
    $params['name_search'] = '%' . $search . '%';
    $params['email_search'] = '%' . $search . '%';
    $params['phone_search'] = '%' . $search . '%';
}
if ($city !== '') {
    $where[] = 'city = :city';
    $params['city'] = $city;
}
$whereSql = $where ? ' WHERE ' . implode(' AND ', $where) : '';

$countStatement = $pdo->prepare('SELECT COUNT(*) FROM customers' . $whereSql);
$countStatement->execute($params);
$totalRows = (int) $countStatement->fetchColumn();
$perPage = 10;
$totalPages = max(1, (int) ceil($totalRows / $perPage));
$page = min($page, $totalPages);
$offset = ($page - 1) * $perPage;

$statement = $pdo->prepare(
    'SELECT id, name, city, email, phone FROM customers' . $whereSql .
    ' ORDER BY name ASC LIMIT :limit OFFSET :offset',
);
foreach ($params as $key => $value) {
    $statement->bindValue(':' . $key, $value, PDO::PARAM_STR);
}
$statement->bindValue(':limit', $perPage, PDO::PARAM_INT);
$statement->bindValue(':offset', $offset, PDO::PARAM_INT);
$statement->execute();
$customers = $statement->fetchAll();

$citiesStatement = $pdo->prepare('SELECT DISTINCT city FROM customers WHERE city <> :empty_city ORDER BY city');
$citiesStatement->execute(['empty_city' => '']);
$cities = $citiesStatement->fetchAll(PDO::FETCH_COLUMN);

$pageTitle = 'Customer management';
require __DIR__ . '/header.php';
?>
<div class="admin-page-heading">
  <div><h2>Customers</h2><p>Search and filter customer records.</p></div>
</div>
<section class="admin-panel">
  <form method="get" class="admin-toolbar">
    <label class="sr-only" for="customer-search">Search customers</label>
    <input id="customer-search" type="search" name="q" value="<?= e($search) ?>" placeholder="Search name, email or phone">
    <label class="sr-only" for="customer-city">Filter by city</label>
    <select id="customer-city" name="city">
      <option value="">All cities</option>
      <?php foreach ($cities as $cityOption): ?>
        <option value="<?= e($cityOption) ?>"<?= $city === $cityOption ? ' selected' : '' ?>><?= e($cityOption) ?></option>
      <?php endforeach; ?>
    </select>
    <button class="admin-button admin-button-secondary" type="submit">Search</button>
    <?php if ($search !== '' || $city !== ''): ?><a class="admin-button admin-button-secondary" href="customers.php">Clear</a><?php endif; ?>
  </form>
  <div class="admin-table-wrap">
    <table class="admin-table">
      <thead><tr><th>Name</th><th>City</th><th>Email</th><th>Phone</th></tr></thead>
      <tbody>
      <?php if (!$customers): ?>
        <tr><td colspan="4"><div class="admin-empty">No customers match your search.</div></td></tr>
      <?php else: foreach ($customers as $customer): ?>
        <tr>
          <td><strong><?= e($customer['name']) ?></strong></td>
          <td><?= e($customer['city']) ?></td>
          <td><?= e($customer['email']) ?></td>
          <td><?= e($customer['phone']) ?></td>
        </tr>
      <?php endforeach; endif; ?>
      </tbody>
    </table>
  </div>
</section>
<nav class="mt-4 flex flex-wrap items-center gap-2" aria-label="Customer pages">
  <?php for ($index = 1; $index <= $totalPages; $index++): ?>
    <?php $pageParams = array_filter(['q' => $search, 'city' => $city, 'page' => $index], static fn ($value) => $value !== ''); ?>
    <a class="admin-button <?= $index === $page ? 'admin-button-primary' : 'admin-button-secondary' ?>" href="customers.php?<?= e(http_build_query($pageParams)) ?>" aria-current="<?= $index === $page ? 'page' : 'false' ?>"><?= $index ?></a>
  <?php endfor; ?>
  <span class="text-sm text-circle"><?= $totalRows ?> customers</span>
</nav>
<?php require __DIR__ . '/footer.php'; ?>
