<?php
declare(strict_types=1);

require_once __DIR__ . '/auth.php';

if (!empty($_SESSION['admin_id'])) {
    redirect('dashboard.php');
}

$error = '';
$identifier = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $identifier = trim((string) ($_POST['identifier'] ?? ''));
    $password = (string) ($_POST['password'] ?? '');

    if ($identifier === '' || $password === '') {
        $error = 'Enter your email, username or mobile number, and password.';
    } else {
        $statement = db()->prepare(
            'SELECT id, username, name, email, phone, password_hash
             FROM admins
             WHERE email = :email OR username = :username OR phone = :phone
             LIMIT 1',
        );
        $statement->execute([
            'email' => $identifier,
            'username' => $identifier,
            'phone' => $identifier,
        ]);
        $admin = $statement->fetch();

        if ($admin && password_verify($password, $admin['password_hash'])) {
            session_regenerate_id(true);
            $_SESSION['admin_id'] = (int) $admin['id'];
            $_SESSION['admin_name'] = $admin['name'];
            $_SESSION['admin_email'] = $admin['email'];
            unset($_SESSION['csrf_token']);
            set_flash('success', 'Welcome back, ' . $admin['name'] . '.');
            redirect('dashboard.php');
        }

        $error = 'The login details were not recognized.';
    }
}

?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#0e2207">
    <title>Admin Login | Mission Fertilizers</title>
    <link rel="icon" href="images/favicon.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="js/tailwind-config.js"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/admin.css">
  </head>
  <body class="font-body antialiased">
    <main class="admin-login-page">
      <section class="admin-login-card" aria-labelledby="admin-login-title">
        <a class="admin-login-brand" href="../frontend/index.html">
          <img src="images/mission-logo.png" alt="">
          <span>Mission Fertilizers</span>
        </a>
        <p class="admin-eyebrow">Administration</p>
        <h1 id="admin-login-title">Admin sign in</h1>
        <p class="admin-muted">Sign in to manage the store.</p>
        <?php if ($error !== ''): ?>
          <p class="admin-form-message is-error" role="alert"><?= e($error) ?></p>
        <?php endif; ?>
        <form method="post" action="login.php" class="admin-form-stack">
          <?= csrf_field() ?>
          <label class="admin-field">
            <span>Email, username or mobile</span>
            <input name="identifier" type="text" autocomplete="username" required value="<?= e($identifier) ?>">
          </label>
          <label class="admin-field">
            <span>Password</span>
            <input name="password" type="password" autocomplete="current-password" required>
          </label>
          <button class="admin-button admin-button-primary admin-button-wide" type="submit">
            <i data-lucide="log-in" aria-hidden="true"></i>
            Sign in to admin
          </button>
        </form>
        <a class="admin-back-link" href="../frontend/index.html">← Back to storefront</a>
      </section>
    </main>
    <script>window.lucide?.createIcons();</script>
  </body>
</html>
