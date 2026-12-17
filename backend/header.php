<?php
declare(strict_types=1);

require_once __DIR__ . '/auth.php';
require_admin();

$pageTitle = $pageTitle ?? 'Admin workspace';
$activePage = basename($_SERVER['PHP_SELF'] ?? 'dashboard.php');
$flash = take_flash();
$adminName = $_SESSION['admin_name'] ?? 'Administrator';
$navigation = [
    'dashboard.php' => ['Dashboard', 'layout-dashboard'],
    'orders.php' => ['Orders', 'package-check'],
    'products.php' => ['Products', 'shopping-basket'],
    'categories.php' => ['Categories', 'tags'],
    'customers.php' => ['Customers', 'users'],
    'feedback.php' => ['Feedback & reviews', 'messages-square'],
    'profile.php' => ['Admin profile', 'user-round-cog'],
];
?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#0e2207">
    <title><?= e($pageTitle) ?> | Mission Fertilizers Admin</title>
    <link rel="icon" href="images/favicon.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Amatic+SC:wght@400;700&family=DM+Sans:wght@400;500;600;700&family=Great+Vibes&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="js/tailwind-config.js"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/admin.css">
  </head>
  <body class="font-body antialiased admin-body">
    <div class="admin-layout">
      <aside id="admin-sidebar" class="admin-sidebar">
        <a class="admin-sidebar-brand" href="dashboard.php" aria-label="Admin dashboard">
          <img src="images/mission-logo.png" alt="">
          <span><strong>Mission</strong><small>Admin workspace</small></span>
        </a>
        <nav class="admin-nav" aria-label="Admin navigation">
          <?php foreach ($navigation as $file => [$label, $icon]): ?>
            <a class="admin-nav-link<?= $activePage === $file ? ' is-active' : '' ?>" href="<?= e($file) ?>"<?= $activePage === $file ? ' aria-current="page"' : '' ?>>
              <i data-lucide="<?= e($icon) ?>" aria-hidden="true"></i><?= e($label) ?>
            </a>
          <?php endforeach; ?>
        </nav>
        <div class="admin-sidebar-bottom">
          <a href="../frontend/index.html"><i data-lucide="store" aria-hidden="true"></i>View storefront</a>
          <form method="post" action="logout.php">
            <?= csrf_field() ?>
            <button type="submit"><i data-lucide="log-out" aria-hidden="true"></i>Sign out</button>
          </form>
        </div>
      </aside>

      <div class="admin-workspace">
        <header class="admin-topbar">
          <button id="admin-menu-toggle" class="admin-icon-button admin-mobile-menu" type="button" aria-label="Open admin navigation" aria-expanded="false">
            <i data-lucide="menu" aria-hidden="true"></i>
          </button>
          <div>
            <p class="admin-eyebrow">Store management</p>
            <h1><?= e($pageTitle) ?></h1>
          </div>
          <div class="admin-topbar-user">
            <span class="admin-avatar" aria-hidden="true"><i data-lucide="user-round" aria-hidden="true"></i></span>
            <span><?= e($adminName) ?></span>
          </div>
        </header>
        <main class="admin-content" tabindex="-1">
          <?php if ($flash): ?>
            <div class="admin-toast is-visible<?= ($flash['type'] ?? '') === 'error' ? ' is-error' : '' ?>" role="status" aria-live="polite">
              <?= e($flash['message'] ?? '') ?>
            </div>
          <?php endif; ?>
